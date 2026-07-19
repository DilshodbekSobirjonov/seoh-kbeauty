import { z } from 'zod';

export const idempotencyKeySchema = z.string().uuid();

export async function createIdempotently<T>({
  findExisting,
  create,
  isUniqueConflict,
}: {
  findExisting: () => Promise<T | null>;
  create: () => Promise<T>;
  isUniqueConflict: (error: unknown) => boolean;
}): Promise<{ value: T; created: boolean }> {
  const existing = await findExisting();
  if (existing) return { value: existing, created: false };

  try {
    return { value: await create(), created: true };
  } catch (error) {
    if (!isUniqueConflict(error)) throw error;
    const raced = await findExisting();
    if (!raced) throw error;
    return { value: raced, created: false };
  }
}
