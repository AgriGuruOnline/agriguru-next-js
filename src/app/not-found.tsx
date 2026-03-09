'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import logger from '@/lib/logger';

export default function NotFound() {
  useEffect(() => {
    // Log 404 error to help track dead links
    logger.warn('404 Not Found:', {
      path: typeof window !== 'undefined' ? window.location.pathname : 'server',
      referrer: typeof document !== 'undefined' ? document.referrer : 'none',
    });
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-white px-8 text-center dark:bg-black">
      <div className="space-y-2">
        <h1 className="text-8xl font-black text-zinc-100 dark:text-zinc-900 select-none">404</h1>
        <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">Page not found</h2>
        <p className="max-w-md text-zinc-500 dark:text-zinc-400">
          Sorry, we couldn&apos;t find the page you&apos;re looking for. It might have been moved or doesn&apos;t exist.
        </p>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href="/"
          className="rounded-full bg-zinc-900 px-8 py-3 font-medium text-white transition-all hover:bg-zinc-800 hover:scale-105 active:scale-95 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
        >
          Go back home
        </Link>
        <Link
          href="/support"
          className="rounded-full border border-zinc-200 px-8 py-3 font-medium text-zinc-600 transition-all hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
        >
          Contact Support
        </Link>
      </div>
    </div>
  );
}
