import assert from 'node:assert/strict';
import test from 'node:test';
import bcrypt from 'bcryptjs';
import { maskEmail } from '../src/lib/email-address';
import { recipientWasAccepted } from '../src/lib/email';
import { adminLoginRateLimitTargets } from '../src/lib/admin-login';
import { isExistingPassword, isRecoveryCodeUsable, PUBLIC_RECOVERY_MESSAGE } from '../src/lib/recovery';

test('public recovery wording never claims an email was sent', () => {
  assert.equal(PUBLIC_RECOVERY_MESSAGE.toLowerCase().includes('has been sent'), false);
  assert.equal(PUBLIC_RECOVERY_MESSAGE.toLowerCase().includes('configured'), true);
});

test('masks a configured recovery address', () => {
  const masked = maskEmail('owner@example.com');
  assert.equal(masked.includes('owner'), false);
  assert.equal(masked.endsWith('@example.com'), true);
});

test('accepts only a mail-provider result that includes and does not reject the recipient', () => {
  assert.equal(recipientWasAccepted(['owner@example.com'], [], 'owner@example.com'), true);
  assert.equal(recipientWasAccepted(['Owner <owner@example.com>'], [], 'owner@example.com'), true);
  assert.equal(recipientWasAccepted(['evilowner@example.com'], [], 'owner@example.com'), false);
  assert.equal(recipientWasAccepted([], [], 'owner@example.com'), false);
  assert.equal(recipientWasAccepted(['owner@example.com'], ['owner@example.com'], 'owner@example.com'), false);
});

test('recovery codes must be unconsumed, unexpired, and below the attempt limit', () => {
  const now = new Date('2026-07-19T00:00:00Z');
  const base = { expiresAt: new Date('2026-07-19T00:10:00Z'), attempts: 0, maxAttempts: 5, consumedAt: null };
  assert.equal(isRecoveryCodeUsable(base, now), true);
  assert.equal(isRecoveryCodeUsable({ ...base, expiresAt: now }, now), false);
  assert.equal(isRecoveryCodeUsable({ ...base, attempts: 5 }, now), false);
  assert.equal(isRecoveryCodeUsable({ ...base, consumedAt: now }, now), false);
});

test('rejects resetting to the existing password', async () => {
  const hash = await bcrypt.hash('Existing-Password-123!', 4);
  assert.equal(await isExistingPassword('Existing-Password-123!', hash), true);
  assert.equal(await isExistingPassword('Different-Password-123!', hash), false);
});

test('login attempts share an IP limiter even when the submitted email changes', () => {
  const first = adminLoginRateLimitTargets('one@example.com', '203.0.113.10');
  const second = adminLoginRateLimitTargets('two@example.com', '203.0.113.10');
  assert.equal(first.ip.scope, second.ip.scope);
  assert.equal(first.ip.identifier, second.ip.identifier);
  assert.notEqual(first.account.identifier, second.account.identifier);
});
