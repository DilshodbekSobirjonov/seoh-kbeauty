import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeStoredCart } from '../src/lib/cart';

const validItem = {
  id: 'cm00000000000000000000001',
  name: 'Test product',
  price: 199,
  quantity: 2,
  slug: 'test-product',
  stock: 5,
};

test('discards malformed persisted cart data', () => {
  assert.deepEqual(normalizeStoredCart(null), []);
  assert.deepEqual(normalizeStoredCart([{ ...validItem, price: Number.NaN }, { broken: true }]), []);
});

test('merges duplicate cart entries and clamps quantity to stock', () => {
  const cart = normalizeStoredCart([validItem, { ...validItem, quantity: 4 }]);
  assert.equal(cart.length, 1);
  assert.equal(cart[0]?.quantity, 5);
});

test('clamps malformed persisted quantities instead of crashing the cart', () => {
  assert.equal(normalizeStoredCart([{ ...validItem, quantity: 999 }])[0]?.quantity, 5);
  assert.equal(normalizeStoredCart([{ ...validItem, quantity: -4 }])[0]?.quantity, 1);
});

test('drops products with no stock', () => {
  assert.deepEqual(normalizeStoredCart([{ ...validItem, stock: 0 }]), []);
});
