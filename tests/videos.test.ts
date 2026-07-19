import assert from 'node:assert/strict';
import test from 'node:test';
import { nextLeadingVideoOrder, optionalVideoProductId, VIDEOS_PER_PAGE } from '../src/lib/videos';

test('homepage videos reveal three items at a time', () => {
  assert.equal(VIDEOS_PER_PAGE, 3);
});

test('new homepage videos receive the leading sort order', () => {
  assert.equal(nextLeadingVideoOrder(null), 0);
  assert.equal(nextLeadingVideoOrder(0), -1);
  assert.equal(nextLeadingVideoOrder(-4), -5);
});

test('a homepage video may have one product or remain standalone', () => {
  assert.equal(optionalVideoProductId(' product-id '), 'product-id');
  assert.equal(optionalVideoProductId('   '), null);
  assert.equal(optionalVideoProductId(null), null);
});
