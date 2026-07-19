'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { useFormStatus } from 'react-dom';

export default function PendingIconButton({
  children,
  className,
  title,
}: {
  children: ReactNode;
  className: string;
  title: string;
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
      className={`${className} disabled:opacity-50`}
      title={title}
      onClick={(event) => {
        if (submittedRef.current) event.preventDefault();
        else submittedRef.current = true;
      }}
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : children}
    </button>
  );
}
