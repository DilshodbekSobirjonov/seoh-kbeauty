import nodemailer from 'nodemailer';
import { prisma } from '@/lib/prisma';
import { decryptSettingSecret } from '@/lib/secret-encryption';

type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string | null;
  idempotencyKey?: string;
};

export type ResendConfiguration = {
  apiKey: string;
  fromEmail: string;
};

export class EmailDeliveryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EmailDeliveryError';
  }
}

export function recipientWasAccepted(accepted: unknown, rejected: unknown, recipient: string) {
  const normalizedRecipient = recipient.trim().toLowerCase();
  const normalize = (value: unknown) => {
    const raw = typeof value === 'object' && value && 'address' in value
      ? String((value as { address: unknown }).address)
      : String(value);
    const bracketed = raw.match(/<([^>]+)>/)?.[1] ?? raw;
    return bracketed.trim().toLowerCase();
  };
  const acceptedAddresses = Array.isArray(accepted) ? accepted.map(normalize) : [];
  const rejectedAddresses = Array.isArray(rejected) ? rejected.map(normalize) : [];
  return acceptedAddresses.includes(normalizedRecipient) && !rejectedAddresses.includes(normalizedRecipient);
}

export function resendResponseWasAccepted(status: number, body: unknown) {
  return status >= 200
    && status < 300
    && typeof body === 'object'
    && body !== null
    && 'id' in body
    && typeof body.id === 'string'
    && body.id.length > 0;
}

function providerErrorMessage(body: unknown) {
  if (typeof body === 'object' && body && 'message' in body && typeof body.message === 'string') {
    return body.message.slice(0, 300);
  }
  return 'Resend rejected the email request.';
}

export async function sendWithResend(configuration: ResendConfiguration, message: EmailMessage) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${configuration.apiKey}`,
      'Content-Type': 'application/json',
      ...(message.idempotencyKey ? { 'Idempotency-Key': message.idempotencyKey.slice(0, 256) } : {}),
    },
    body: JSON.stringify({
      from: `SEOH K-Beauty <${configuration.fromEmail}>`,
      to: [message.to],
      subject: message.subject,
      text: message.text,
      html: message.html,
      ...(message.replyTo ? { reply_to: message.replyTo } : {}),
    }),
    signal: AbortSignal.timeout(12_000),
  });

  const body = await response.json().catch(() => null);
  if (!resendResponseWasAccepted(response.status, body)) {
    throw new EmailDeliveryError(providerErrorMessage(body));
  }
  return { accepted: true as const, provider: 'resend' as const, id: body.id as string };
}

function getSmtpConfiguration() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_APP_PASSWORD;
  if (Boolean(user) !== Boolean(pass)) {
    throw new Error('SMTP_USER and SMTP_APP_PASSWORD must be configured together.');
  }

  const port = Number(process.env.SMTP_PORT || 465);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('SMTP_PORT must be a valid TCP port.');
  }

  const from = process.env.SMTP_FROM || (user ? `SEOH Security <${user}>` : undefined);
  if (!from) {
    throw new Error('Configure Resend in Admin Settings or provide SMTP_FROM.');
  }

  return {
    from,
    transport: nodemailer.createTransport({
      host,
      port,
      secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465,
      auth: user && pass ? { user, pass } : undefined,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    }),
  };
}

async function configuredResendProvider(): Promise<ResendConfiguration | null> {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: 'default' },
    select: { resendApiKeyEncrypted: true, resendFromEmail: true },
  });
  const apiKey = settings?.resendApiKeyEncrypted
    ? decryptSettingSecret(settings.resendApiKeyEncrypted)
    : process.env.RESEND_API_KEY?.trim();
  const fromEmail = settings?.resendFromEmail?.trim().toLowerCase()
    || process.env.RESEND_FROM_EMAIL?.trim().toLowerCase();

  if (!apiKey && !fromEmail) return null;
  if (!apiKey || !fromEmail) {
    throw new Error('Resend requires both an API key and a verified sender email.');
  }
  return { apiKey, fromEmail };
}

async function sendConfiguredEmail(message: EmailMessage) {
  const resend = await configuredResendProvider();
  if (resend) return sendWithResend(resend, message);

  const { from, transport } = getSmtpConfiguration();
  const result = await transport.sendMail({
    from,
    to: message.to,
    subject: message.subject,
    text: message.text,
    html: message.html,
    replyTo: message.replyTo || undefined,
  });
  if (!recipientWasAccepted(result.accepted, result.rejected, message.to)) {
    throw new EmailDeliveryError('The email was not accepted by the SMTP provider.');
  }
  return { accepted: true as const, provider: 'smtp' as const };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;',
  })[character] || character);
}

export async function sendAdminRecoveryCode(to: string, code: string, requestKey?: string) {
  return sendConfiguredEmail({
    to,
    subject: 'Your SEOH admin recovery code',
    text: `Your SEOH admin recovery code is ${code}. It expires in 10 minutes. If you did not request this, ignore this email.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:32px;color:#171717">
        <p style="font-size:12px;letter-spacing:2px;color:#9a7b2f;font-weight:700">SEOH ADMIN SECURITY</p>
        <h1 style="font-size:24px;margin:20px 0 8px">Password recovery</h1>
        <p style="color:#555;line-height:1.6">Enter this one-time code in the SEOH admin portal. It expires in 10 minutes.</p>
        <div style="font-size:34px;letter-spacing:10px;font-weight:700;background:#f5f2ea;border:1px solid #d8c078;padding:20px;text-align:center;margin:24px 0">${code}</div>
        <p style="font-size:12px;color:#777;line-height:1.6">If you did not request a password reset, you can safely ignore this email. Never share this code.</p>
      </div>
    `,
    idempotencyKey: requestKey ? `recovery-${requestKey}` : undefined,
  });
}

export async function sendContactNotification(input: {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
  message: string;
}) {
  const settings = await prisma.siteSettings.findUnique({
    where: { id: 'default' },
    select: { adminRecoveryEmail: true },
  });
  if (!settings?.adminRecoveryEmail) throw new Error('The notification recipient is not configured.');

  const customerName = `${input.firstName} ${input.lastName}`.trim();
  return sendConfiguredEmail({
    to: settings.adminRecoveryEmail,
    replyTo: input.email,
    subject: `New SEOH contact message from ${customerName}`,
    text: `Name: ${customerName}\nPhone: ${input.phone}\nEmail: ${input.email || 'Not provided'}\n\n${input.message}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;padding:32px;color:#171717">
        <p style="font-size:12px;letter-spacing:2px;color:#9a7b2f;font-weight:700">SEOH CONTACT FORM</p>
        <h1 style="font-size:24px;margin:20px 0">New customer message</h1>
        <p><strong>Name:</strong> ${escapeHtml(customerName)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(input.phone)}</p>
        <p><strong>Email:</strong> ${escapeHtml(input.email || 'Not provided')}</p>
        <div style="white-space:pre-wrap;line-height:1.6;background:#f5f2ea;border:1px solid #e5e1d8;padding:20px;margin-top:24px">${escapeHtml(input.message)}</div>
      </div>
    `,
    idempotencyKey: `contact-${input.id}`,
  });
}
