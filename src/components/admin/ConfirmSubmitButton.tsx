'use client';

import { Trash2 } from 'lucide-react';

export default function ConfirmSubmitButton({
  message,
  label = 'Delete',
  className = 'p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors',
}: {
  message: string;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="submit"
      className={className}
      title={label}
      onClick={(event) => { if (!window.confirm(message)) event.preventDefault(); }}
    >
      <Trash2 className="h-4 w-4" />
      <span className="sr-only">{label}</span>
    </button>
  );
}
