import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-serif text-[#cca43b]">404</p>
      <h1 className="mt-4 text-xl font-semibold text-white">Page not found</h1>
      <p className="mt-2 text-sm text-zinc-400">The page you are looking for does not exist or has been moved.</p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center rounded-md bg-[#cca43b] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-[#e8c96a]"
      >
        Back to Home
      </Link>
    </div>
  );
}
