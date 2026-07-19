import type { UploadPurpose } from '@/lib/storage';

const genericMimeTypes = new Set(['', 'application/octet-stream']);

const videoMimeAliases: Record<string, string> = {
  'video/x-m4v': 'video/mp4',
  'video/m4v': 'video/mp4',
  'video/mov': 'video/quicktime',
  'video/x-quicktime': 'video/quicktime',
};

const videoMimeTypesByExtension: Record<string, string> = {
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  mov: 'video/quicktime',
  qt: 'video/quicktime',
  webm: 'video/webm',
};

export function normalizedUploadMimeType(
  purpose: UploadPurpose,
  fileName: string,
  reportedMimeType: string,
) {
  const reported = reportedMimeType.split(';')[0]?.trim().toLowerCase() || '';
  if (purpose !== 'video') return reported;

  const alias = videoMimeAliases[reported];
  if (alias) return alias;
  if (!genericMimeTypes.has(reported)) return reported;

  const extension = fileName.trim().toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] || '';
  return videoMimeTypesByExtension[extension] || reported;
}
