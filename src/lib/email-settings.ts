import { z } from 'zod';

export const resendApiKeySchema = z.string().trim().max(500).refine(
  (value) => !value || (value.startsWith('re_') && value.length >= 20),
  'Enter a valid Resend API key beginning with re_.',
);

export const resendFromEmailSchema = z.string().trim().toLowerCase()
  .email('Enter the verified sender email from Resend.')
  .max(254);
