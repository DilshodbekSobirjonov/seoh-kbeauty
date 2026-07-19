'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, RefreshCw } from 'lucide-react';

export default function AdminRefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      className="admin-btn-ghost shrink-0 disabled:opacity-50"
      onClick={() => startTransition(() => router.refresh())}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
      {pending ? 'Refreshing…' : 'Refresh list'}
    </button>
  );
}
