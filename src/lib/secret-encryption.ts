import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

const VERSION = 'v1';
const ALGORITHM = 'aes-256-gcm';
const CONTEXT = Buffer.from('seoh:site-settings:resend-api-key:v1');

function encryptionKey() {
  const secret = process.env.SETTINGS_ENCRYPTION_KEY || process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('SETTINGS_ENCRYPTION_KEY or JWT_SECRET must contain at least 32 characters.');
  }
  return createHash('sha256').update(`seoh-settings:${secret}`).digest();
}

export function encryptSettingSecret(value: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, encryptionKey(), iv);
  cipher.setAAD(CONTEXT);
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [VERSION, iv.toString('base64url'), tag.toString('base64url'), encrypted.toString('base64url')].join('.');
}

export function decryptSettingSecret(value: string) {
  const [version, ivValue, tagValue, encryptedValue, ...extra] = value.split('.');
  if (version !== VERSION || !ivValue || !tagValue || !encryptedValue || extra.length) {
    throw new Error('The saved credential has an invalid format.');
  }

  try {
    const decipher = createDecipheriv(ALGORITHM, encryptionKey(), Buffer.from(ivValue, 'base64url'));
    decipher.setAAD(CONTEXT);
    decipher.setAuthTag(Buffer.from(tagValue, 'base64url'));
    return Buffer.concat([
      decipher.update(Buffer.from(encryptedValue, 'base64url')),
      decipher.final(),
    ]).toString('utf8');
  } catch {
    throw new Error('The saved credential cannot be decrypted. Re-enter the API key in Settings.');
  }
}
