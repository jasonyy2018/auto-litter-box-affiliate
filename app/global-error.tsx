'use client';

import { useEffect } from 'react';

const RELOAD_GUARD_KEY = 'alit_error_reload_at';

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error('Global error:', error);
    try {
      const msg = `${error?.name || ''} ${error?.message || ''}`;
      const isChunkIssue =
        /ChunkLoadError|Loading chunk|Failed to fetch|dynamically imported module|Importing a module script failed/i.test(msg);
      const last = Number(sessionStorage.getItem(RELOAD_GUARD_KEY) || 0);
      if (isChunkIssue && Date.now() - last > 15000) {
        sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
        window.location.reload();
      }
    } catch {
      // ignore
    }
  }, [error]);

  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, sans-serif', background: '#F5F4F1', margin: 0 }}>
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <div style={{ maxWidth: 420, background: '#fff', border: '1px solid #E5E4E1', borderRadius: 24, padding: 32, textAlign: 'center', boxShadow: '0 20px 50px rgba(15,23,42,.08)' }}>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: '#1A1918', margin: 0 }}>Something went wrong</h1>
            <p style={{ fontSize: 14, color: '#6D6C6A', lineHeight: 1.6, marginTop: 10 }}>
              This is usually a brief connection hiccup or an outdated cached copy of the site. Reloading normally fixes it.
            </p>
            <button
              type="button"
              onClick={() => {
                try {
                  window.location.reload();
                } catch {
                  // ignore
                }
              }}
              style={{ marginTop: 20, padding: '12px 22px', borderRadius: 12, border: 'none', background: '#16A34A', color: '#fff', fontWeight: 800, fontSize: 14, cursor: 'pointer' }}
            >
              Reload page
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
