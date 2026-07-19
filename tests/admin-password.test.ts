import assert from 'node:assert/strict';
import test from 'node:test';
import { adminPasswordSchema } from '../src/lib/admin-password';

test('accepts a strong admin password', () => {
  assert.equal(adminPasswordSchema.safeParse('StrongPassword!2026').success, true);
});

test('rejects passwords shorter than 12 characters', () => {
  assert.equal(adminPasswordSchema.safeParse('Short!2A').success, false);
});

test('requires uppercase, lowercase, number, and symbol', () => {
  for (const password of ['lowercase!2026', 'UPPERCASE!2026', 'NoNumbers!!Here', 'NoSymbols2026Aa']) {
    assert.equal(adminPasswordSchema.safeParse(password).success, false, password);
  }
});

test('rejects passwords longer than 128 characters', () => {
  assert.equal(adminPasswordSchema.safeParse(`Aa1!${'x'.repeat(125)}`).success, false);
});
