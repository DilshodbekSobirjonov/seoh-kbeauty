import bcrypt from 'bcryptjs';

export const PUBLIC_RECOVERY_MESSAGE = 'If this address is configured for recovery, a code will arrive shortly. Check the inbox and spam folder.';

export function isRecoveryCodeUsable(record: {
  expiresAt: Date;
  attempts: number;
  maxAttempts: number;
  consumedAt: Date | null;
}, now = new Date()) {
  return record.consumedAt === null && record.expiresAt > now && record.attempts < record.maxAttempts;
}

export async function isExistingPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}
