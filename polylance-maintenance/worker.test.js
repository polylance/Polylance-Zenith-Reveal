import { describe, it, expect } from 'vitest';
import { handle, REVEAL_AT_UTC, NEW_ORIGIN } from './worker.js';
import { REVEAL_AT_UTC as SITE_REVEAL, NEW_ORIGIN as SITE_ORIGIN } from '../src/config';
import fs from 'node:fs';
import path from 'node:path';

const html = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
const env = {
  ASSETS: {
    fetch: async (req) => {
      const p = new URL(req.url).pathname;
      if (p === '/index.html') return new Response(html, { status: 200 });
      return new Response('icon', { status: 200, headers: { 'Content-Type': 'image/png' } });
    },
  },
};
const reveal = Date.parse(REVEAL_AT_UTC);

describe('polylance.codes maintenance worker', () => {
  it('uses the same reveal instant and origin as the countdown site', () => {
    expect(REVEAL_AT_UTC).toBe(SITE_REVEAL);
    expect(NEW_ORIGIN).toBe(SITE_ORIGIN);
  });

  it('serves 503 with Retry-After and noindex before the reveal', async () => {
    const res = await handle(new Request('https://polylance.codes/'), env, reveal - 1000);
    expect(res.status).toBe(503);
    expect(res.headers.get('Retry-After')).toBe('86400');
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex');
    const body = await res.text();
    expect(body).toContain('href="https://polylancezenith.com/"');
  });

  it('deep-links the old path and escapes it', async () => {
    const res = await handle(new Request('https://polylance.codes/jobs/123'), env, reveal - 1000);
    expect(await res.text()).toContain('href="https://polylancezenith.com/jobs/123"');
    const evil = await handle(new Request('https://polylance.codes/%22onmouseover=%22x'), env, reveal - 1000);
    expect(await evil.text()).not.toContain('"onmouseover="');
  });

  it('serves icons normally before the reveal', async () => {
    const res = await handle(new Request('https://polylance.codes/favicon.ico'), env, reveal - 1000);
    expect(res.status).toBe(200);
  });

  it('301-redirects every path to polylancezenith.com from the reveal instant', async () => {
    for (const t of [reveal, reveal + 86_400_000]) {
      const res = await handle(new Request('https://polylance.codes/jobs/123?ref=x'), env, t);
      expect(res.status).toBe(301);
      expect(res.headers.get('Location')).toBe('https://polylancezenith.com/jobs/123?ref=x');
    }
  });
});
