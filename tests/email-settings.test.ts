import assert from 'node:assert/strict';
import test from 'node:test';
import { resendResponseWasAccepted } from '../src/lib/email';
import { resendApiKeySchema, resendFromEmailSchema } from '../src/lib/email-settings';
import { decryptSettingSecret, encryptSettingSecret } from '../src/lib/secret-encryption';

test('Resend settings accept only plausible keys and verified-style email addresses', () => {
  assert.equal(resendApiKeySchema.safeParse('re_12345678901234567').success, true);
  assert.equal(resendApiKeySchema.safeParse('sk_12345678901234567').success, false);
  assert.equal(resendFromEmailSchema.parse('  Notify@Send.Example.com '), 'notify@send.example.com');
  assert.equal(resendFromEmailSchema.safeParse('not-an-email').success, false);
});

test('saved API keys are encrypted and authenticated', () => {
  const previous = process.env.SETTINGS_ENCRYPTION_KEY;
  process.env.SETTINGS_ENCRYPTION_KEY = 'test-settings-encryption-key-with-32-characters';
  try {
    const secret = 're_123456789012345678901234567890';
    const encrypted = encryptSettingSecret(secret);
    assert.notEqual(encrypted.includes(secret), true);
    assert.equal(decryptSettingSecret(encrypted), secret);

    const parts = encrypted.split('.');
    parts[3] = `${parts[3]?.startsWith('A') ? 'B' : 'A'}${parts[3]?.slice(1)}`;
    assert.throws(() => decryptSettingSecret(parts.join('.')), /cannot be decrypted/);
  } finally {
    if (previous === undefined) delete process.env.SETTINGS_ENCRYPTION_KEY;
    else process.env.SETTINGS_ENCRYPTION_KEY = previous;
  }
});

test('Resend delivery is successful only with a 2xx response containing an email id', () => {
  assert.equal(resendResponseWasAccepted(200, { id: 'email-id' }), true);
  assert.equal(resendResponseWasAccepted(200, { id: '' }), false);
  assert.equal(resendResponseWasAccepted(401, { id: 'email-id' }), false);
  assert.equal(resendResponseWasAccepted(200, { message: 'queued' }), false);
});
