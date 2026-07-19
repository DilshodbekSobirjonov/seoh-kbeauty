'use client';

import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2, UploadCloud, Video } from 'lucide-react';
import type { UploadPurpose } from '@/lib/storage';
import { normalizedUploadMimeType } from '@/lib/upload-file';

type UploadedItem = {
  id: string;
  name: string;
  url: string;
  progress: number;
};

type Props = {
  name: string;
  purpose: UploadPurpose;
  label: string;
  accept: string;
  multiple?: boolean;
  maxFiles?: number;
  help?: string;
  initialUrls?: string[];
  required?: boolean;
  completionMessage?: string;
};

function uploadedItemsFrom(urls: string[]): UploadedItem[] {
  return urls.map((url, index) => ({ id: `existing-${index}`, name: 'Current file', url, progress: 100 }));
}

function uploadToSignedUrl(url: string, file: File, contentType: string, onProgress: (progress: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.setRequestHeader('Content-Type', contentType);
    xhr.upload.onprogress = (event) => {
      // Sending every byte is not the same as R2 accepting the request. Reserve
      // 100% for the verified media record created after the PUT succeeds.
      if (event.lengthComputable) onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error('Storage rejected the upload. Check the Cloudflare R2 CORS settings.'));
    };
    xhr.onerror = () => reject(new Error('The signed R2 request failed. Verify the Cloudflare R2 credentials and CORS policy.'));
    xhr.send(file);
  });
}

export default function MediaUploadField({
  name,
  purpose,
  label,
  accept,
  multiple = false,
  maxFiles = multiple ? 6 : 1,
  help,
  initialUrls = [],
  required = false,
  completionMessage,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<UploadedItem[]>(() => uploadedItemsFrom(initialUrls));
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasNewCompletedUpload = items.some((item) => item.url && !item.id.startsWith('existing-'));

  useEffect(() => {
    if (!hasNewCompletedUpload) return;
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warnBeforeLeaving);
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving);
  }, [hasNewCompletedUpload]);

  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const submitButtons = Array.from(form.querySelectorAll<HTMLButtonElement>('button[type="submit"], button:not([type])'));
    for (const button of submitButtons) {
      if (uploading) {
        button.dataset.disabledBeforeUpload = String(button.disabled);
        button.disabled = true;
      } else if (button.dataset.disabledBeforeUpload) {
        button.disabled = button.dataset.disabledBeforeUpload === 'true';
        delete button.dataset.disabledBeforeUpload;
      }
    }
    return () => {
      for (const button of submitButtons) {
        if (button.dataset.disabledBeforeUpload) {
          button.disabled = button.dataset.disabledBeforeUpload === 'true';
          delete button.dataset.disabledBeforeUpload;
        }
      }
    };
  }, [uploading]);

  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    const resetUpload = () => {
      setItems(uploadedItemsFrom(initialUrls));
      setUploading(false);
      setError(null);
      if (inputRef.current) inputRef.current.value = '';
    };
    form.addEventListener('reset', resetUpload);
    return () => form.removeEventListener('reset', resetUpload);
  }, [initialUrls]);

  async function uploadFile(file: File) {
    const temporaryId = crypto.randomUUID();
    const contentType = normalizedUploadMimeType(purpose, file.name, file.type);
    setItems((current) => [...current, { id: temporaryId, name: file.name, url: '', progress: 0 }]);

    try {
      const presignResponse = await fetch('/api/admin/media/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, contentType, size: file.size, purpose }),
      });
      const presign = await presignResponse.json();
      if (!presignResponse.ok) throw new Error(presign.error || 'Unable to prepare the upload.');

      await uploadToSignedUrl(presign.uploadUrl, file, contentType, (progress) => {
        setItems((current) => current.map((item) => item.id === temporaryId ? { ...item, progress } : item));
      });

      const completeResponse = await fetch('/api/admin/media/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: presign.token }),
      });
      const completed = await completeResponse.json();
      if (!completeResponse.ok) throw new Error(completed.error || 'Unable to verify the uploaded file.');

      setItems((current) => current.map((item) => item.id === temporaryId
        ? { ...item, id: completed.id, url: completed.url, progress: 100 }
        : item));
    } catch (error) {
      // A failed request can still report that all bytes were sent. Never leave
      // that temporary item looking complete or include it in form validation.
      setItems((current) => current.filter((item) => item.id !== temporaryId));
      throw error;
    }
  }

  async function handleFiles(fileList: FileList | null) {
    if (!fileList) return;
    setError(null);
    const capacity = Math.max(0, maxFiles - items.length);
    const files = Array.from(fileList).slice(0, capacity);
    if (!files.length) {
      setError(`You can upload up to ${maxFiles} file${maxFiles === 1 ? '' : 's'}.`);
      return;
    }

    setUploading(true);
    for (const file of files) {
      try {
        await uploadFile(file);
      } catch (uploadError) {
        setError(uploadError instanceof Error ? uploadError.message : 'Upload failed.');
        break;
      }
    }
    setUploading(false);
    if (inputRef.current) inputRef.current.value = '';
  }

  async function removeItem(item: UploadedItem) {
    setItems((current) => current.filter((candidate) => candidate.id !== item.id));
    if (!item.id.startsWith('existing-')) {
      await fetch(`/api/admin/media/${item.id}`, { method: 'DELETE' }).catch(() => undefined);
    }
  }

  const isVideo = purpose === 'video';

  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between gap-4">
        <div>
          <label className="text-xs font-medium text-zinc-300">{label}</label>
          {help && <p className="text-[10px] text-zinc-500 mt-1">{help}</p>}
        </div>
        <span className="text-[10px] font-mono text-zinc-600">{items.length}/{maxFiles}</span>
      </div>

      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-900/70 p-3">
          <div className="h-12 w-12 rounded-md bg-black border border-zinc-800 overflow-hidden flex items-center justify-center shrink-0">
            {item.url && !isVideo
              ? <img src={item.url} alt="" className="h-full w-full object-cover" />
              : isVideo ? <Video className="h-5 w-5 text-[#C9A84C]" /> : <ImagePlus className="h-5 w-5 text-zinc-600" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-zinc-300">{item.name}</p>
            {item.progress < 100 ? (
              <div className="mt-2 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                <div className="h-full bg-[#C9A84C] transition-[width]" style={{ width: `${item.progress}%` }} />
              </div>
            ) : (
              <p className="mt-1 text-[10px] text-emerald-400">Upload complete</p>
            )}
          </div>
          <button type="button" onClick={() => removeItem(item)} className="p-2 text-zinc-500 hover:text-red-400" aria-label={`Remove ${item.name}`}>
            <Trash2 className="h-4 w-4" />
          </button>
          {item.url && <input type="hidden" name={name} value={item.url} />}
        </div>
      ))}

      {items.length < maxFiles && (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="w-full rounded-lg border border-dashed border-zinc-700 bg-zinc-950 px-4 py-6 text-zinc-400 hover:border-[#C9A84C]/60 hover:text-[#C9A84C] transition-colors disabled:opacity-50"
        >
          <span className="flex items-center justify-center gap-2 text-xs font-medium">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
            {uploading ? 'Uploading...' : 'Choose file from this device'}
          </span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        required={required && items.length === 0}
        onChange={(event) => handleFiles(event.target.files)}
        className="sr-only"
      />
      {hasNewCompletedUpload && completionMessage && (
        <p role="status" className="rounded-lg border border-amber-800/50 bg-amber-950/25 p-3 text-xs font-semibold leading-relaxed text-amber-200">
          {completionMessage}
        </p>
      )}
      {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
