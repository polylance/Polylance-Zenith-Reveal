import { test, expect, type Page } from '@playwright/test';
import { REVEAL_AT_UTC, NEW_ORIGIN } from '../src/config';

/**
 * Reveal-day dry run (MIGRATION.md §4, Step 1).
 *
 * The countdown is server-authoritative: it reads the HTTP Date header from a
 * HEAD / request. These tests fake that header so the production build believes
 * it is a few seconds before (or after) the reveal instant, then check the
 * automatic client-side transition the runbook promises.
 */

const REVEAL_MS = new Date(REVEAL_AT_UTC).getTime();

async function fakeServerTime(page: Page, serverNowMs: number) {
  // Fix the offset at first request so later re-syncs keep the same fake clock.
  const offset = serverNowMs - Date.now();
  await page.route('**/*', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (req.method() === 'HEAD' && url.pathname === '/') {
      await route.fulfill({
        status: 200,
        headers: {
          Date: new Date(Date.now() + offset).toUTCString(),
          'Access-Control-Expose-Headers': 'Date',
        },
        body: '',
      });
      return;
    }
    await route.fallback();
  });
}

async function expectLiveState(page: Page) {
  // Countdown card: "We're live" + single CTA into the new app
  const hero = page.locator('#top');
  await expect(hero.getByRole('heading', { name: "We're live" })).toBeVisible({ timeout: 15_000 });
  const cta = hero.getByRole('link', { name: 'Enter the new PolyLance Zenith' });
  await expect(cta).toHaveCount(1);
  await expect(cta).toHaveAttribute('href', NEW_ORIGIN);

  // Digits are gone
  await expect(page.locator('#top [data-countdown-digit]')).toHaveCount(0);

  // "Arrives 17 Dec" pill becomes "Live now"
  await expect(page.getByText('Arrives 17 Dec 2026')).toHaveCount(0);
  await expect(page.getByText('Live now').first()).toBeAttached();

  // Screen-reader summary announces the live state
  await expect(hero.locator('[aria-live="polite"]').first()).toContainText('now live');
}

test.describe('Reveal-day dry run', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('counts down the final seconds and flips to live without a reload', async ({ page }) => {
    await fakeServerTime(page, REVEAL_MS - 6_000);
    let navigations = 0;
    page.on('framenavigated', (f) => {
      if (f === page.mainFrame()) navigations++;
    });

    await page.goto('/');
    await expect(page.locator('#top [data-countdown-digit]')).toHaveCount(4);
    await expect(page.locator('#top [data-countdown-digit="days"]')).toHaveText(/^0+$/);
    await expect(page.locator('#top [data-countdown-digit="hours"]')).toHaveText(/^0+$/);

    await expectLiveState(page);
    expect(navigations).toBe(1);

    // Tick loop has stopped: state is stable a couple of seconds later
    const before = await page.locator('#top').innerText();
    await page.waitForTimeout(2_200);
    expect(await page.locator('#top').innerText()).toBe(before);
  });

  test('a visitor arriving after the reveal sees the live state straight away', async ({ page }) => {
    await fakeServerTime(page, REVEAL_MS + 60 * 60 * 1000);
    await page.goto('/');
    await expectLiveState(page);
  });

  test('falls back to the device clock when the server time is unreachable', async ({ page }) => {
    await page.clock.install({ time: new Date(REVEAL_MS + 60_000) });
    await page.route('**/*', async (route) => {
      const req = route.request();
      if (req.method() === 'HEAD' && new URL(req.url()).pathname === '/') {
        await route.abort();
        return;
      }
      await route.fallback();
    });
    await page.goto('/');
    await expectLiveState(page);
  });

  test('device clock set ahead does not trigger the reveal early', async ({ page }) => {
    // User's clock says it's past reveal, but the server says 2 days remain.
    await page.clock.install({ time: new Date(REVEAL_MS + 60_000) });
    await fakeServerTime(page, REVEAL_MS - 2 * 86_400_000);
    await page.goto('/');
    await expect(page.locator('#top [data-countdown-digit]')).toHaveCount(4);
    await expect(page.getByRole('heading', { name: "We're live" })).toHaveCount(0);
  });
});
