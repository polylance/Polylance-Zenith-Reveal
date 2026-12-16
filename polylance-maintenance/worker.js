/**
 * polylance.codes edge handler (MIGRATION.md §2 and §4 step 3).
 *
 * Before the reveal: every page request gets HTTP 503 with Retry-After and
 * noindex, serving the maintenance notice. Icons are served normally.
 * From the reveal instant: every request gets a permanent 301 to the same
 * path on polylancezenith.com, with no redeploy or dashboard change needed.
 */

// Single source of truth shared with the countdown site, so the two can't drift.
import { REVEAL_AT_UTC, NEW_ORIGIN } from '../src/config.ts';

export { REVEAL_AT_UTC, NEW_ORIGIN };
const REVEAL_MS = Date.parse(REVEAL_AT_UTC);
const STATIC_FILE = /\.(ico|png|svg|webmanifest)$/i;

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

export async function handle(request, env, now = Date.now()) {
  const url = new URL(request.url);

  if (now >= REVEAL_MS) {
    return new Response(null, {
      status: 301,
      headers: { Location: NEW_ORIGIN + url.pathname + url.search, 'Cache-Control': 'public, max-age=86400' },
    });
  }

  if (STATIC_FILE.test(url.pathname)) {
    return env.ASSETS.fetch(request);
  }

  const page = await env.ASSETS.fetch(new Request(new URL('/index.html', url), { method: 'GET' }));
  const html = (await page.text()).replace('{{PATH}}', escapeHtml(url.pathname === '/' ? '/' : url.pathname));

  return new Response(request.method === 'HEAD' ? null : html, {
    status: 503,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Retry-After': '86400',
      'X-Robots-Tag': 'noindex',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    },
  });
}

export default { fetch: (request, env) => handle(request, env) };
