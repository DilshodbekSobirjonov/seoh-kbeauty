'use client';

import { useActionState, type ReactNode } from 'react';

export type AdminActionState = {
  success?: boolean;
  error?: string;
};

const initialState: AdminActionState = {};

export default function AdminActionForm({
  action,
  children,
  className,
}: {
  action: (state: AdminActionState, formData: FormData) => Promise<AdminActionState>;
  children: ReactNode;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className={className}>
      {state.error && (
        <p role="alert" aria-live="polite" className="rounded-lg border border-red-900/50 bg-red-950/30 p-3 text-xs text-red-400">
          {state.error}
        </p>
      )}
      <fieldset disabled={pending} className="contents disabled:opacity-60">
        {children}
      </fieldset>
    </form>
  );
}
