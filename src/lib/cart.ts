import { z } from 'zod';

export const MAX_CART_QUANTITY = 20;

export const cartItemSchema = z.object({
  id: z.string().cuid(),
  name: z.string().trim().min(1).max(160),
  price: z.number().finite().nonnegative().max(1_000_000),
  quantity: z.number().int().positive().max(MAX_CART_QUANTITY),
  image: z.string().trim().max(2048).optional(),
  slug: z.string().trim().min(1).max(180),
  stock: z.number().int().nonnegative().max(1_000_000).optional(),
});

const storedCartItemSchema = cartItemSchema.extend({
  quantity: z.number().finite(),
});

export type CartItem = z.infer<typeof cartItemSchema>;

export function normalizeStoredCart(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];

  const byId = new Map<string, CartItem>();
  for (const candidate of value.slice(0, 100)) {
    const parsed = storedCartItemSchema.safeParse(candidate);
    if (!parsed.success) continue;

    const item = parsed.data;
    if (item.stock === 0) continue;
    const maximum = Math.min(MAX_CART_QUANTITY, item.stock ?? MAX_CART_QUANTITY);
    const quantity = Math.min(maximum, Math.max(1, Math.trunc(item.quantity)));

    const existing = byId.get(item.id);
    byId.set(item.id, {
      ...item,
      quantity: Math.min(maximum, quantity + (existing?.quantity ?? 0)),
    });
  }
  return Array.from(byId.values());
}
