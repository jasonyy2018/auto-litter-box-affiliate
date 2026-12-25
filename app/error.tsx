'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw, Home } from 'lucide-react';

const RELOAD_GUARD_KEY = 'alit_error_reload_at';

export default function RouteError({ error }: { error: Error & { digest?: string }; reset?: () => void }) {
  useEffect(() => {
    console.error('Route error:', error);
    // After a new deployment, a tab left open can reference JS chunks that no longer exist.
    // Reload once automatically when the error looks like a stale-chunk / network fetch issue.
    try {
      const msg = `${error?.name || ''} ${error?.message || ''}`;
      const isChunkIssue =
        /ChunkLoadError|Loading chunk|Failed to fetch|dynamically imported module|Importing a module script failed|RSC|NEXT_REDIRECT/i.test(
          msg
        );
      const last = Number(sessionStorage.getItem(RELOAD_GUARD_KEY) || 0);
      if (isChunkIssue && Date.now() - last > 15000) {
        sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
        window.location.reload();
      }
    } catch {
      // sessionStorage unavailable — nothing to do
    }
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-20 bg-surface-bg font-sans">
      <div className="max-w-md w-full bg-white border border-[#E5E4E1] rounded-3xl shadow-xl p-8 text-center">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-primary-50 text-primary-700 flex items-center justify-center mb-4">
          <RefreshCw className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-black text-text-primary">Something went wrong on this page</h1>
        <p className="text-sm text-text-secondary mt-2 leading-relaxed">
          This is usually a brief connection hiccup or an outdated cached copy of the site. Reloading normally fixes it.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => {
              try {
                window.location.reload();
              } catch {
                // ignore
              }
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-primary-600 hover:bg-primary-500 text-white font-extrabold text-sm rounded-xl transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Reload page
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white hover:bg-gray-50 text-text-primary font-extrabold text-sm rounded-xl border border-[#D1D0CD] transition-colors"
          >
            <Home className="w-4 h-4 text-primary-600" />
            Back to home
          </Link>
        </div>
        {error?.digest && <p className="mt-4 text-[10px] text-text-muted font-mono">Ref: {error.digest}</p>}
      </div>
    </div>
  );
}
