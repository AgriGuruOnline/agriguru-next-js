'use client';

import logger from '@/lib/logger';
import { useEffect } from 'react';

/**
 * GlobalError is a specialized error boundary for the ROOT layout.
 * It must define its own <html> and <body> tags since it replaces the root layout.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    logger.error('CRITICAL: Root Layout Error', {
      message: error.message,
      stack: error.stack,
      digest: error.digest,
    });
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center p-8 text-center font-sans tracking-tight antialiased">
        <div className="max-w-md space-y-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-zinc-900">Critical Error</h1>
            <p className="text-zinc-500">
              A critical error occurred in the application foundation. 
              We apologize for the inconvenience.
            </p>
          </div>
          
          <button
            onClick={() => reset()}
            className="w-full rounded-full bg-zinc-900 py-3 font-medium text-white transition-all hover:bg-zinc-800"
          >
            Attempt Recovery
          </button>
          
          <p className="text-sm text-zinc-400">
            Error ID: <span className="font-mono text-zinc-600">{error.digest || 'unknown'}</span>
          </p>
        </div>
      </body>
    </html>
  );
}
