'use client';

import { useEffect, useRef } from 'react';
import { Trash2 } from 'lucide-react';
import { Loader2 } from 'lucide-react';
import { useFormStatus } from 'react-dom';

export default function ConfirmSubmitButton({
  message,
  label = 'Delete',
  className = 'p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors',
}: {
  message: string;
  label?: string;
  className?: string;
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
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
      <span className="sr-only">{label}</span>
    </button>
  );
}
