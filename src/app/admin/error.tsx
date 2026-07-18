'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function AdminError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error('Admin page error:', error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl rounded-xl border border-red-900/40 bg-red-950/20 p-8 text-center">
      <AlertTriangle className="mx-auto h-8 w-8 text-red-400" />
      <h1 className="mt-4 text-lg font-semibold text-zinc-100">This admin action could not be completed</h1>
      <p className="mt-2 text-sm text-zinc-400">Retry the page, or return to the dashboard if the problem continues.</p>
      {error.digest && <p className="mt-3 text-[10px] font-mono text-zinc-600">Error reference: {error.digest}</p>}
      <button type="button" onClick={unstable_retry} className="admin-btn-primary mx-auto mt-6">
        <RefreshCw className="h-3.5 w-3.5" />
        Retry
      </button>
    </div>
  );
}
