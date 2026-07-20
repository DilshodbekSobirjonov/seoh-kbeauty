function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function requiredMinLength(name: string, min: number): string {
  const value = required(name);
  if (value.length < min) {
    throw new Error(`${name} must be at least ${min} characters.`);
  }
  return value;
}

export const env = {
  get DATABASE_URL() { return required('DATABASE_URL'); },
  get JWT_SECRET() { return requiredMinLength('JWT_SECRET', 32); },
  get RESET_CODE_SECRET() { return requiredMinLength('RESET_CODE_SECRET', 32); },
  get NEXT_PUBLIC_SITE_URL() { return process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'; },
} as const;
