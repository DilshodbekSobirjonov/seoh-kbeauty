'use client';

import { useActionState, useCallback, useRef, useState, type FormEvent, type ReactNode } from 'react';

export type AdminActionState = {
  success?: boolean;
  error?: string;
  message?: string;
};

const initialState: AdminActionState = {};

export default function AdminActionForm({
  action,
  children,
  className,
  successMessage,
  resetOnSuccess = false,
  submissionKeyName,
}: {
  action: (state: AdminActionState, formData: FormData) => Promise<AdminActionState>;
  children: ReactNode;
  className?: string;
  successMessage?: string;
  resetOnSuccess?: boolean;
  submissionKeyName?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const submittingRef = useRef(false);
  const [submissionKey, setSubmissionKey] = useState(() => crypto.randomUUID());
  const enhancedAction = useCallback(async (previousState: AdminActionState, formData: FormData) => {
    try {
      const result = await action(previousState, formData);
      if (result.success) {
        if (resetOnSuccess) formRef.current?.reset();
        if (submissionKeyName) setSubmissionKey(crypto.randomUUID());
      }
      return result;
    } catch {
      return { error: 'Unable to complete this action. Please try again.' };
    } finally {
      submittingRef.current = false;
    }
  }, [action, resetOnSuccess, submissionKeyName]);
  const [state, formAction, pending] = useActionState(enhancedAction, initialState);

  function lockDuplicateSubmit(event: FormEvent<HTMLFormElement>) {
    if (submittingRef.current) {
      event.preventDefault();
      return;
    }
    submittingRef.current = true;
  }

  return (
    <form ref={formRef} action={formAction} onSubmitCapture={lockDuplicateSubmit} className={className} aria-busy={pending}>
      {submissionKeyName && <input type="hidden" name={submissionKeyName} value={submissionKey} />}
      {state.error && (
        <p role="alert" aria-live="polite" className="rounded-lg border border-red-900/50 bg-red-950/30 p-3 text-xs text-red-400">
          {state.error}
        </p>
      )}
      {state.success && !pending && (
        <p role="status" aria-live="polite" className="rounded-lg border border-emerald-900/50 bg-emerald-950/25 p-3 text-xs text-emerald-400">
          {state.message || successMessage || 'Saved successfully.'}
        </p>
      )}
      <fieldset disabled={pending} className="contents disabled:opacity-60">
        {children}
      </fieldset>
    </form>
  );
}
