import assert from 'node:assert/strict';
import test from 'node:test';
import { nextLeadingReviewOrder, parseReviewRating } from '../src/lib/reviews';

test('new reviews receive an order before every existing review', () => {
  assert.equal(nextLeadingReviewOrder(null), 0);
  assert.equal(nextLeadingReviewOrder(0), -1);
  assert.equal(nextLeadingReviewOrder(-12), -13);
});

test('review ratings accept only whole values from one to five', () => {
  assert.equal(parseReviewRating('5'), 5);
  assert.equal(parseReviewRating('1'), 1);
  assert.equal(parseReviewRating('0'), null);
  assert.equal(parseReviewRating('6'), null);
  assert.equal(parseReviewRating('3.5'), null);
  assert.equal(parseReviewRating(null), null);
});
