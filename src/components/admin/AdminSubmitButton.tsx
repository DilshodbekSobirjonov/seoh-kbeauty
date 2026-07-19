'use client';

import { Loader2 } from 'lucide-react';
import { useFormStatus } from 'react-dom';

export default function AdminSubmitButton({
  idleLabel,
  pendingLabel,
  className = 'admin-btn-primary',
  disabled = false,
}: {
  idleLabel: string;
  pendingLabel: string;
  className?: string;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={disabled || pending} aria-busy={pending} className={`${className} disabled:opacity-50`}>
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      {pending ? pendingLabel : idleLabel}
    </button>
  );
}
