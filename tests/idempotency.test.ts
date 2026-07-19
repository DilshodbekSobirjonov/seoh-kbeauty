import assert from 'node:assert/strict';
import test from 'node:test';
import { createIdempotently, idempotencyKeySchema } from '../src/lib/idempotency';

test('accepts UUID submission keys and rejects arbitrary values', () => {
  assert.equal(idempotencyKeySchema.safeParse('f80b135e-f452-4a4a-958f-80a146de49d0').success, true);
  assert.equal(idempotencyKeySchema.safeParse('repeat-me').success, false);
});

test('concurrent retries resolve to one stored record', async () => {
  let stored: { id: string } | null = null;
  let rowsCreated = 0;
  const operation = () => createIdempotently({
    findExisting: async () => stored,
    create: async () => {
      await Promise.resolve();
      if (stored) throw new Error('UNIQUE');
      stored = { id: 'one-row' };
      rowsCreated += 1;
      return stored;
    },
    isUniqueConflict: (error) => error instanceof Error && error.message === 'UNIQUE',
  });

  const [first, second] = await Promise.all([operation(), operation()]);
  assert.equal(rowsCreated, 1);
  assert.equal(first.value.id, 'one-row');
  assert.equal(second.value.id, 'one-row');
});
