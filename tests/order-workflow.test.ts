import assert from 'node:assert/strict';
import test from 'node:test';
import {
  canTransitionOrderStatus,
  isOrderHistoryStatus,
  isPendingOrder,
} from '../src/lib/order-workflow';

test('pending orders leave the queue after confirmation', () => {
  assert.equal(isPendingOrder('PENDING'), true);
  assert.equal(isPendingOrder('CONFIRMED'), false);
  assert.equal(isOrderHistoryStatus('CONFIRMED'), true);
});

test('order workflow permits only safe forward transitions', () => {
  assert.equal(canTransitionOrderStatus('PENDING', 'CONFIRMED'), true);
  assert.equal(canTransitionOrderStatus('PENDING', 'CANCELLED'), true);
  assert.equal(canTransitionOrderStatus('CONFIRMED', 'SHIPPED'), true);
  assert.equal(canTransitionOrderStatus('SHIPPED', 'DELIVERED'), true);
  assert.equal(canTransitionOrderStatus('DELIVERED', 'PENDING'), false);
  assert.equal(canTransitionOrderStatus('CANCELLED', 'CONFIRMED'), false);
});
