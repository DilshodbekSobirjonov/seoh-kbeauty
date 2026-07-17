'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function submitContactMessage(formData: FormData) {
  try {
    const firstName = formData.get('firstName') as string;
    const lastName = formData.get('lastName') as string;
    const phone = formData.get('phone') as string;
    const email = formData.get('email') as string | null;
    const message = formData.get('message') as string;

    if (!firstName || !lastName || !phone || !message) {
      return { success: false, error: 'Veuillez remplir tous les champs obligatoires.' };
    }

    // Basic phone validation (Moroccan format or generic international)
    // allowing +212, 06, 07, spaces, dashes
    const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/;
    if (!phoneRegex.test(phone) || phone.replace(/\D/g, '').length < 9) {
      return { success: false, error: 'Numéro de téléphone invalide.' };
    }

    await prisma.contactMessage.create({
      data: {
        firstName,
        lastName,
        phone,
        email: email || null,
        message,
      }
    });

    revalidatePath('/admin/contacts');

    return { success: true };
  } catch (error) {
    console.error('Failed to submit contact message:', error);
    return { success: false, error: 'Une erreur est survenue lors de l\'envoi de votre message.' };
  }
}
