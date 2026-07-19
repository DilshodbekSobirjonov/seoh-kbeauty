'use server';

import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { adminPasswordSchema } from '@/lib/admin-password';
import { requireAuth } from '@/lib/auth';
import { MAXIMUM_CONFIGURABLE_ORDER_AMOUNT } from '@/lib/order-limits';
import { consumeRateLimit } from '@/lib/rate-limit';
import { getRequestIp } from '@/lib/request';
import { persistAdminSession } from '@/lib/session';
import { socialLinksSchema } from '@/lib/social-links';
import { announcementSchema } from '@/lib/announcement';
import { decryptSettingSecret, encryptSettingSecret } from '@/lib/secret-encryption';
import { EmailDeliveryError, sendWithResend } from '@/lib/email';
import { resendApiKeySchema, resendFromEmailSchema } from '@/lib/email-settings';

const settingsSchema = z.object({
  loginEmail: z.string().trim().toLowerCase().email().max(254),
  recoveryEmail: z.string().trim().toLowerCase().email().max(254),
  currentPassword: z.string().min(1).max(128),
});

const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.').max(128),
  newPassword: adminPasswordSchema,
  confirmPassword: z.string().min(1, 'Confirm your new password.').max(128),
}).refine((input) => input.newPassword === input.confirmPassword, {
  path: ['confirmPassword'],
  message: 'New passwords do not match.',
});

const orderLimitsSchema = z.object({
  minimumOrderAmount: z.coerce.number().min(0.01).max(MAXIMUM_CONFIGURABLE_ORDER_AMOUNT),
  maximumOrderAmount: z.coerce.number().min(0.01).max(MAXIMUM_CONFIGURABLE_ORDER_AMOUNT),
}).refine((limits) => limits.maximumOrderAmount >= limits.minimumOrderAmount, {
  path: ['maximumOrderAmount'],
  message: 'Maximum order amount must be greater than or equal to the minimum.',
});

const emailDeliverySchema = z.object({
  apiKey: resendApiKeySchema,
  fromEmail: z.string().trim().toLowerCase().max(254),
  currentPassword: z.string().min(1, 'Enter your current password.').max(128),
  removeResend: z.boolean(),
}).superRefine((input, context) => {
  if (!input.removeResend) {
    const sender = resendFromEmailSchema.safeParse(input.fromEmail);
    if (!sender.success) {
      context.addIssue({
        code: 'custom',
        path: ['fromEmail'],
        message: sender.error.issues[0]?.message || 'Enter the verified sender email from Resend.',
      });
    }
  }
});

export async function updateEmailDeliverySettings(formData: FormData) {
  try {
    const admin = await requireAuth();
    const input = emailDeliverySchema.parse({
      apiKey: formData.get('apiKey') || '',
      fromEmail: formData.get('fromEmail') || '',
      currentPassword: formData.get('currentPassword'),
      removeResend: formData.get('removeResend') === 'on',
    });

    const ip = await getRequestIp();
    const limit = await consumeRateLimit('admin-email-delivery-settings', `${admin.id}:${ip}`, 5, 60 * 60);
    if (!limit.allowed) return { success: false, message: 'Too many email configuration attempts. Please wait one hour.' };

    if (!await bcrypt.compare(input.currentPassword, admin.passwordHash)) {
      return { success: false, message: 'Current password is incorrect.' };
    }

    const settings = await prisma.siteSettings.upsert({
      where: { id: 'default' },
      update: {},
      create: { id: 'default', adminRecoveryEmail: admin.email },
    });

    if (input.removeResend) {
      await prisma.siteSettings.update({
        where: { id: 'default' },
        data: { resendApiKeyEncrypted: null, resendFromEmail: null },
      });
      revalidatePath('/admin/settings');
      return {
        success: true,
        message: 'Saved Resend settings removed. Railway environment settings or SMTP will be used as fallback.',
      };
    }

    let apiKey = input.apiKey;
    if (!apiKey && settings.resendApiKeyEncrypted) {
      apiKey = decryptSettingSecret(settings.resendApiKeyEncrypted);
    }
    if (!apiKey) apiKey = process.env.RESEND_API_KEY?.trim() || '';
    if (!apiKey) {
      return { success: false, message: 'Enter a Resend API key. No saved or Railway API key is available.' };
    }

    await sendWithResend(
      { apiKey, fromEmail: input.fromEmail },
      {
        to: settings.adminRecoveryEmail,
        subject: 'SEOH email delivery is configured',
        text: 'Resend accepted this SEOH configuration test. Password recovery codes and contact notifications can now use this provider.',
        html: '<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:32px"><h1>SEOH email delivery is ready</h1><p>Resend accepted this configuration test. Password recovery codes and contact notifications can now use this provider.</p></div>',
        idempotencyKey: `settings-test-${crypto.randomUUID()}`,
      },
    );

    await prisma.siteSettings.update({
      where: { id: 'default' },
      data: {
        resendFromEmail: input.fromEmail,
        ...(input.apiKey ? { resendApiKeyEncrypted: encryptSettingSecret(input.apiKey) } : {}),
      },
    });
    revalidatePath('/admin/settings');
    return { success: true, message: `Resend accepted a test email for ${settings.adminRecoveryEmail}. The configuration is active.` };
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false, message: error.issues[0]?.message || 'Check the email settings.' };
    if (error instanceof EmailDeliveryError) return { success: false, message: `Resend did not accept the test email: ${error.message}` };
    if (error instanceof Error && error.name === 'TimeoutError') return { success: false, message: 'Resend timed out. Nothing was saved; try again.' };
    if (error instanceof TypeError) return { success: false, message: 'Unable to connect to Resend. Nothing was saved; check the network and try again.' };
    if (error instanceof Error && error.message === 'Unauthorized') return { success: false, message: 'Your session expired. Sign in again.' };
    console.error('Email delivery settings update failed:', error);
    if (error instanceof Error && error.message.includes('saved credential')) {
      return { success: false, message: error.message };
    }
    return { success: false, message: 'Unable to update email delivery settings.' };
  }
}

export async function updateSecuritySettings(formData: FormData) {
  try {
    const admin = await requireAuth();
    const input = settingsSchema.parse({
      loginEmail: formData.get('loginEmail'),
      recoveryEmail: formData.get('recoveryEmail'),
      currentPassword: formData.get('currentPassword'),
    });

    const ip = await getRequestIp();
    const limit = await consumeRateLimit('admin-security-settings', `${admin.id}:${ip}`, 10, 30 * 60);
    if (!limit.allowed) return { success: false, message: 'Too many security changes. Please wait 30 minutes.' };

    if (!await bcrypt.compare(input.currentPassword, admin.passwordHash)) {
      return { success: false, message: 'Current password is incorrect.' };
    }

    const currentSettings = await prisma.siteSettings.findUnique({ where: { id: 'default' } });
    const loginEmailChanged = input.loginEmail !== admin.email;
    const recoveryEmailChanged = input.recoveryEmail !== currentSettings?.adminRecoveryEmail.toLowerCase();

    const updatedAdmin = await prisma.$transaction(async (tx) => {
      const savedAdmin = await tx.admin.update({
        where: { id: admin.id },
        data: {
          email: input.loginEmail,
          ...(loginEmailChanged ? { sessionVersion: { increment: 1 } } : {}),
        },
      });
      await tx.siteSettings.upsert({
        where: { id: 'default' },
        update: { adminRecoveryEmail: input.recoveryEmail },
        create: { id: 'default', adminRecoveryEmail: input.recoveryEmail },
      });
      if (loginEmailChanged || recoveryEmailChanged) {
        await tx.adminRecoveryCode.updateMany({
          where: { adminId: admin.id, consumedAt: null },
          data: { consumedAt: new Date() },
        });
      }
      return savedAdmin;
    });

    if (loginEmailChanged) {
      await persistAdminSession({
        adminId: updatedAdmin.id,
        email: updatedAdmin.email,
        sessionVersion: updatedAdmin.sessionVersion,
      });
    }
    revalidatePath('/admin/settings');
    return {
      success: true,
      message: loginEmailChanged
        ? 'Account settings updated. Other signed-in sessions were revoked.'
        : 'Account settings updated.',
    };
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false, message: error.issues[0]?.message || 'Invalid settings.' };
    if (error instanceof Error && error.message === 'Unauthorized') return { success: false, message: 'Your session expired. Sign in again.' };
    console.error('Security settings update failed:', error);
    return { success: false, message: 'Unable to update settings. The email may already be in use.' };
  }
}

export async function changeAdminPassword(formData: FormData) {
  try {
    const admin = await requireAuth();
    const input = passwordChangeSchema.parse({
      currentPassword: formData.get('currentPassword'),
      newPassword: formData.get('newPassword'),
      confirmPassword: formData.get('confirmPassword'),
    });

    const ip = await getRequestIp();
    const limit = await consumeRateLimit('admin-password-change', `${admin.id}:${ip}`, 5, 30 * 60);
    if (!limit.allowed) return { success: false, message: 'Too many password attempts. Please wait 30 minutes.' };

    if (!await bcrypt.compare(input.currentPassword, admin.passwordHash)) {
      return { success: false, message: 'Current password is incorrect. Use account recovery if you do not know it.' };
    }
    if (await bcrypt.compare(input.newPassword, admin.passwordHash)) {
      return { success: false, message: 'Choose a new password that is different from your current password.' };
    }

    const passwordHash = await bcrypt.hash(input.newPassword, 12);
    const updatedAdmin = await prisma.$transaction(async (tx) => {
      const savedAdmin = await tx.admin.update({
        where: { id: admin.id },
        data: { passwordHash, sessionVersion: { increment: 1 } },
      });
      await tx.adminRecoveryCode.updateMany({
        where: { adminId: admin.id, consumedAt: null },
        data: { consumedAt: new Date() },
      });
      return savedAdmin;
    });

    await persistAdminSession({
      adminId: updatedAdmin.id,
      email: updatedAdmin.email,
      sessionVersion: updatedAdmin.sessionVersion,
    });
    revalidatePath('/admin/settings');
    return { success: true, message: 'Password changed. Other signed-in sessions were revoked.' };
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false, message: error.issues[0]?.message || 'Check the password fields.' };
    if (error instanceof Error && error.message === 'Unauthorized') return { success: false, message: 'Your session expired. Sign in again.' };
    console.error('Admin password change failed:', error);
    return { success: false, message: 'Unable to change the password. Please try again.' };
  }
}

export async function updateOrderLimits(formData: FormData) {
  try {
    await requireAuth();
    const input = orderLimitsSchema.parse({
      minimumOrderAmount: formData.get('minimumOrderAmount'),
      maximumOrderAmount: formData.get('maximumOrderAmount'),
    });

    await prisma.siteSettings.upsert({
      where: { id: 'default' },
      update: input,
      create: { id: 'default', ...input },
    });
    revalidatePath('/admin/settings');
    revalidatePath('/fr', 'layout');
    revalidatePath('/en', 'layout');
    revalidatePath('/ar', 'layout');
    return { success: true, message: 'Order amount limits updated.' };
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false, message: error.issues[0]?.message || 'Invalid order limits.' };
    if (error instanceof Error && error.message === 'Unauthorized') return { success: false, message: 'Your session expired. Sign in again.' };
    console.error('Order limit update failed:', error);
    return { success: false, message: 'Unable to update order limits.' };
  }
}

export async function updateSocialLinks(formData: FormData) {
  try {
    const admin = await requireAuth();
    const input = socialLinksSchema.parse({
      instagramUrl: formData.get('instagramUrl'),
      facebookUrl: formData.get('facebookUrl'),
      tiktokUrl: formData.get('tiktokUrl'),
      youtubeUrl: formData.get('youtubeUrl'),
      whatsappUrl: formData.get('whatsappUrl'),
    });

    const ip = await getRequestIp();
    const limit = await consumeRateLimit('admin-social-links', `${admin.id}:${ip}`, 20, 30 * 60);
    if (!limit.allowed) return { success: false, message: 'Too many social link changes. Please wait 30 minutes.' };

    await prisma.siteSettings.upsert({
      where: { id: 'default' },
      update: input,
      create: { id: 'default', ...input },
    });
    revalidatePath('/admin/settings');
    revalidatePath('/admin/faqs');
    revalidatePath('/fr', 'layout');
    revalidatePath('/en', 'layout');
    revalidatePath('/ar', 'layout');
    return { success: true, message: 'Footer social links updated.' };
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false, message: error.issues[0]?.message || 'Check the social links.' };
    if (error instanceof Error && error.message === 'Unauthorized') return { success: false, message: 'Your session expired. Sign in again.' };
    console.error('Social link update failed:', error);
    return { success: false, message: 'Unable to update social links.' };
  }
}

export async function updateAnnouncement(formData: FormData) {
  try {
    const admin = await requireAuth();
    const input = announcementSchema.parse({
      announcementEn: formData.get('announcementEn'),
      announcementFr: formData.get('announcementFr'),
      announcementAr: formData.get('announcementAr'),
    });

    const ip = await getRequestIp();
    const limit = await consumeRateLimit('admin-announcement', `${admin.id}:${ip}`, 20, 30 * 60);
    if (!limit.allowed) return { success: false, message: 'Too many announcement changes. Please wait 30 minutes.' };

    await prisma.siteSettings.upsert({
      where: { id: 'default' },
      update: input,
      create: { id: 'default', ...input },
    });
    revalidatePath('/admin/settings');
    revalidatePath('/admin/faqs');
    revalidatePath('/fr', 'layout');
    revalidatePath('/en', 'layout');
    revalidatePath('/ar', 'layout');
    return { success: true, message: 'Storefront announcement updated.' };
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false, message: error.issues[0]?.message || 'Check the announcement text.' };
    if (error instanceof Error && error.message === 'Unauthorized') return { success: false, message: 'Your session expired. Sign in again.' };
    console.error('Announcement update failed:', error);
    return { success: false, message: 'Unable to update the announcement.' };
  }
}
