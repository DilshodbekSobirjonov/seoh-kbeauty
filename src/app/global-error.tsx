'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="fr">
      <body className="bg-[#050505] text-white flex min-h-screen items-center justify-center px-4">
        <div className="max-w-md text-center">
          <p className="text-5xl font-serif text-[#cca43b]">500</p>
          <h1 className="mt-4 text-lg font-semibold">Something went wrong</h1>
          <p className="mt-2 text-sm text-zinc-400">An unexpected error occurred. Please try again.</p>
          {error.digest && (
            <p className="mt-3 text-[10px] font-mono text-zinc-600">Reference: {error.digest}</p>
          )}
          <button
            type="button"
            onClick={reset}
            className="mt-8 inline-flex items-center rounded-md bg-[#cca43b] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-[#e8c96a]"
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
