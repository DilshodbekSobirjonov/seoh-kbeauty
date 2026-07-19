import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizedUploadMimeType } from '../src/lib/upload-file';

test('normalizes mobile video MIME aliases', () => {
  assert.equal(normalizedUploadMimeType('video', 'clip.M4V', 'video/x-m4v'), 'video/mp4');
  assert.equal(normalizedUploadMimeType('video', 'clip.mov', 'video/x-quicktime'), 'video/quicktime');
});

test('infers supported camera video MIME types when mobile browsers omit them', () => {
  assert.equal(normalizedUploadMimeType('video', 'camera.MOV', ''), 'video/quicktime');
  assert.equal(normalizedUploadMimeType('video', 'camera.mp4', 'application/octet-stream'), 'video/mp4');
  assert.equal(normalizedUploadMimeType('video', 'camera.webm', ''), 'video/webm');
});

test('does not disguise unsupported files or rewrite image MIME types', () => {
  assert.equal(normalizedUploadMimeType('video', 'camera.avi', 'video/x-msvideo'), 'video/x-msvideo');
  assert.equal(normalizedUploadMimeType('video', 'camera.avi', ''), '');
  assert.equal(normalizedUploadMimeType('product', 'photo.jpg', 'image/jpeg'), 'image/jpeg');
});
