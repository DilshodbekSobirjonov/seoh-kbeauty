'use client';

import { useEffect, useRef } from 'react';
import { Loader2, Trash2, XCircle } from 'lucide-react';
import { useFormStatus } from 'react-dom';

export default function ConfirmSubmitButton({
  message,
  label = 'Delete',
  className = 'p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors',
  showLabel = false,
  icon = 'delete',
}: {
  message: string;
  label?: string;
  className?: string;
  showLabel?: boolean;
  icon?: 'delete' | 'cancel';
}) {
  const { pending } = useFormStatus();
  const submittedRef = useRef(false);
  useEffect(() => {
    if (!pending) submittedRef.current = false;
  }, [pending]);
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={className}
      title={label}
      onClick={(event) => {
        if (submittedRef.current || !window.confirm(message)) {
          event.preventDefault();
          return;
        }
        submittedRef.current = true;
      }}
    >
      {pending
        ? <Loader2 className="h-4 w-4 animate-spin" />
        : icon === 'cancel'
          ? <XCircle className="h-4 w-4" />
          : <Trash2 className="h-4 w-4" />}
      <span className={showLabel ? undefined : 'sr-only'}>{pending ? 'Working…' : label}</span>
    </button>
  );
}
