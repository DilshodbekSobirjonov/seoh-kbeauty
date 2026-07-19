import assert from 'node:assert/strict';
import test from 'node:test';
import { nextLeadingReviewOrder, parseReviewRating, REVIEWS_PER_PAGE } from '../src/lib/reviews';

test('the storefront reveals eight reviews at a time', () => {
  assert.equal(REVIEWS_PER_PAGE, 8);
});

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
