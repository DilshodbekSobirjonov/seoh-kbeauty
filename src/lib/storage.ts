import { randomUUID } from 'node:crypto';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { SignJWT, jwtVerify } from 'jose';

export const uploadPurposes = ['product', 'review', 'video', 'brand'] as const;
export type UploadPurpose = (typeof uploadPurposes)[number];

const allowedMimeTypes: Record<UploadPurpose, readonly string[]> = {
  product: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  review: ['image/jpeg', 'image/png', 'image/webp'],
  brand: ['image/jpeg', 'image/png', 'image/webp'],
  video: ['video/mp4', 'video/webm', 'video/quicktime'],
};

const maxBytes: Record<UploadPurpose, number> = {
  product: 12 * 1024 * 1024,
  review: 12 * 1024 * 1024,
  brand: 5 * 1024 * 1024,
  video: 150 * 1024 * 1024,
};

const extensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
};

function getStorageConfig() {
  let endpoint = process.env.R2_ENDPOINT || process.env.AWS_ENDPOINT_URL || process.env.BUCKET_ENDPOINT || process.env.ENDPOINT;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID || process.env.BUCKET_ACCESS_KEY_ID || process.env.ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY || process.env.BUCKET_SECRET_ACCESS_KEY || process.env.SECRET_ACCESS_KEY;
  let bucket = process.env.R2_BUCKET_NAME || process.env.AWS_S3_BUCKET_NAME || process.env.BUCKET_NAME || process.env.BUCKET;
  const region = process.env.AWS_DEFAULT_REGION || process.env.BUCKET_REGION || process.env.REGION || 'auto';

  if (!endpoint && process.env.R2_ACCOUNT_ID) endpoint = `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;
  if (endpoint) {
    const parsed = new URL(endpoint);
    const bucketFromPath = parsed.pathname.split('/').filter(Boolean)[0];
    if (!bucket && bucketFromPath) bucket = bucketFromPath;
    parsed.pathname = '/';
    endpoint = parsed.toString().replace(/\/$/, '');
  }

  const missingVariables = [
    !endpoint && 'R2_ENDPOINT (or R2_ACCOUNT_ID)',
    !bucket && 'R2_BUCKET_NAME',
    !accessKeyId && 'R2_ACCESS_KEY_ID',
    !secretAccessKey && 'R2_SECRET_ACCESS_KEY',
  ].filter((variable): variable is string => Boolean(variable));

  if (missingVariables.length) {
    throw new StorageConfigurationError(missingVariables);
  }

  const isCloudflareR2 = new URL(endpoint!).hostname.endsWith('.r2.cloudflarestorage.com');
  const invalidVariables = [
    isCloudflareR2 && accessKeyId!.length !== 32 && 'R2_ACCESS_KEY_ID must be exactly 32 characters',
    isCloudflareR2 && secretAccessKey!.length !== 64 && 'R2_SECRET_ACCESS_KEY must be exactly 64 characters',
  ].filter((variable): variable is string => Boolean(variable));

  if (invalidVariables.length) {
    throw new StorageConfigurationError(invalidVariables, 'Cloudflare R2 is misconfigured');
  }

  return {
    endpoint: endpoint!,
    accessKeyId: accessKeyId!,
    secretAccessKey: secretAccessKey!,
    bucket: bucket!,
    region,
  };
}

export class StorageConfigurationError extends Error {
  constructor(
    public readonly configurationIssues: string[],
    prefix = 'Cloudflare R2 is missing',
  ) {
    super(`${prefix}: ${configurationIssues.join(', ')}.`);
    this.name = 'StorageConfigurationError';
  }
}

let storageClient: S3Client | undefined;

export function getStorageClient() {
  if (!storageClient) {
    const config = getStorageConfig();
    storageClient = new S3Client({
      endpoint: config.endpoint,
      region: config.region,
      // Cloudflare's JavaScript SDK examples use virtual-hosted URLs. Keep
      // path-style addressing as an explicit compatibility opt-in only.
      forcePathStyle: process.env.AWS_S3_URL_STYLE === 'path',
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
  }
  return storageClient;
}

export function getStorageBucket() {
  return getStorageConfig().bucket;
}

function getGrantKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET is not configured.');
  return new TextEncoder().encode(secret);
}

export function validateUpload(purpose: UploadPurpose, mimeType: string, size: number) {
  if (!allowedMimeTypes[purpose].includes(mimeType)) {
    throw new Error(`Unsupported file type for ${purpose} uploads.`);
  }
  if (!Number.isSafeInteger(size) || size < 1 || size > maxBytes[purpose]) {
    throw new Error(`File is empty or exceeds the ${Math.round(maxBytes[purpose] / 1024 / 1024)} MB limit.`);
  }
}

export async function createUploadGrant(input: {
  adminId: string;
  originalName: string;
  mimeType: string;
  size: number;
  purpose: UploadPurpose;
}) {
  validateUpload(input.purpose, input.mimeType, input.size);
  const now = new Date();
  const key = `${input.purpose}/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${randomUUID()}.${extensions[input.mimeType]}`;

  const uploadUrl = await getSignedUrl(
    getStorageClient(),
    new PutObjectCommand({
      Bucket: getStorageBucket(),
      Key: key,
      ContentType: input.mimeType,
    }),
    { expiresIn: 10 * 60 },
  );

  const token = await new SignJWT({
    adminId: input.adminId,
    storageKey: key,
    originalName: input.originalName.slice(0, 255),
    mimeType: input.mimeType,
    size: input.size,
    purpose: input.purpose,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(getGrantKey());

  return { uploadUrl, token };
}

export async function verifyUploadGrant(token: string) {
  const { payload } = await jwtVerify(token, getGrantKey(), { algorithms: ['HS256'] });
  const purpose = payload.purpose as UploadPurpose;
  if (
    typeof payload.adminId !== 'string' ||
    typeof payload.storageKey !== 'string' ||
    typeof payload.originalName !== 'string' ||
    typeof payload.mimeType !== 'string' ||
    typeof payload.size !== 'number' ||
    !uploadPurposes.includes(purpose)
  ) {
    throw new Error('Invalid or expired upload grant.');
  }
  validateUpload(purpose, payload.mimeType, payload.size);
  return {
    adminId: payload.adminId,
    storageKey: payload.storageKey,
    originalName: payload.originalName,
    mimeType: payload.mimeType,
    size: payload.size,
    purpose,
  };
}

export async function inspectStoredObject(key: string) {
  return getStorageClient().send(new HeadObjectCommand({ Bucket: getStorageBucket(), Key: key }));
}

export async function hasValidFileSignature(key: string, mimeType: string) {
  const object = await readStoredObject(key, 'bytes=0-31');
  if (!object.Body) return false;
  const bytes = await object.Body.transformToByteArray();
  const ascii = new TextDecoder('ascii').decode(bytes);
  switch (mimeType) {
    case 'image/jpeg': return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'image/png': return bytes.slice(0, 8).every((value, index) => value === [137, 80, 78, 71, 13, 10, 26, 10][index]);
    case 'image/webp': return ascii.startsWith('RIFF') && ascii.slice(8, 12) === 'WEBP';
    case 'image/avif': return ascii.slice(4, 12).includes('ftypavif') || ascii.slice(4, 12).includes('ftypavis');
    case 'video/mp4':
    case 'video/quicktime': return ascii.slice(4, 12).includes('ftyp');
    case 'video/webm': return bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3;
    default: return false;
  }
}

export async function removeStoredObject(key: string) {
  await getStorageClient().send(new DeleteObjectCommand({ Bucket: getStorageBucket(), Key: key }));
}

export async function readStoredObject(key: string, range?: string) {
  return getStorageClient().send(new GetObjectCommand({ Bucket: getStorageBucket(), Key: key, Range: range }));
}
