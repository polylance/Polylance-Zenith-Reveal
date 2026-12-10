# PolyLance Reveal Countdown Site

Standalone countdown and migration announcement site for **PolyLance Zenith**, served at `polylancezenith.com` until the new app replaces it on reveal day.

## Overview
- **Countdown host**: `polylancezenith.com` (`NEW_ORIGIN`), this app
- **Legacy domain**: `polylance.codes`, served by the maintenance Worker in [`polylance-maintenance/`](./polylance-maintenance) (503 notice, then a permanent 301 at the reveal instant)
- **Reveal Target**: Thursday, 17 December 2026 at 12:00 AM IST (`2026-12-16T18:30:00Z` UTC)

## Tech Stack
- React 19 + TypeScript
- Vite 8
- Tailwind CSS v4 (flat light theme, PolyLance design system)
- Lucide React icons
- Vitest for drift & offset unit tests, Playwright + axe-core for e2e

## Key Features
1. **Server-Authoritative Countdown Engine**:
   - Queries server via `HEAD /` with `cache: no-store` to read the HTTP `Date` header.
   - Adjusts for half the round-trip latency (`rtt / 2`).
   - Uses monotonic `performance.now()` between syncs so system clock adjustments or battery sleep cannot alter the countdown.
   - Re-syncs on visibility changes (wake from sleep), network online events, and periodic 5-minute ticks.
   - Gracefully falls back to the device clock if offline/unreachable, displaying a small notice: "Using your device clock".
2. **Accessible**:
   - Number tiles are `aria-hidden="true"`.
   - Visually hidden screen reader live summary updated once per minute (`aria-live="polite"`).
3. **Domain Migration Guidance**:
   - Highlights the move to `polylancezenith.com`, with a link checker in the Safety section.
   - Old `polylance.codes` deep links such as `/jobs/123` are handled by the maintenance Worker, which links to (and after the reveal, 301-redirects to) the same path on `polylancezenith.com`.
4. **Calendar & Share**:
   - Client-side `.ics` generator with standard iCalendar format.
   - Web Share API integration with automatic fallback to clipboard copy.
5. **Protocol Principles**:
   - Honest fee model: 2.5% client + 2.5% freelancer = 5% total fee.
   - Zero seeded reviews, fake stats, or email forms.
6. **Reveal Transition**:
   - At zero (or if already past), seamlessly transitions to a "We're live" state with a prominent CTA to open the new app.

## Development & Testing
```bash
# Run local dev server
npm run dev

# Run unit & offset tests
npm test

# Production build (generates icons, pre-renders, runs seo:check)
npm run build

# End-to-end tests, including the reveal-day dry run (e2e/reveal-day.spec.ts)
npx playwright install chromium
npx playwright test
```

## Deployment
Both hosts run on Cloudflare Workers with static assets:
- `wrangler.jsonc` (repo root): the countdown site from `dist/` with SPA fallback. Headers come from `public/_headers`.
- `polylance-maintenance/wrangler.jsonc`: the `polylance.codes` maintenance Worker.

These are the only deploy configs. Netlify, Vercel, nginx and Apache configs were removed so security headers live in one place.

## Deployment & Cutover
See [`MIGRATION.md`](./MIGRATION.md) for full DNS, SSL, header configurations, and reveal-day 301 redirect setup.

