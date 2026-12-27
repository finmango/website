// Accessibility audit: axe-core (WCAG 2.2 A and AA) on every screen, light and dark, phone and desktop.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const SCREENS: [string, string, (p: Page) => Promise<void>][] = [
  ['home', './', async (p) => { await expect(p.getByRole('heading', { name: /How is AI changing/ })).toBeVisible(); }],
  ['about you', './#/about?job=35-2014&title=Line+Cook&place=Akron~OH~39153', async (p) => { await expect(p.getByRole('heading', { name: 'Who are you covering?' })).toBeVisible(); }],
  ['result', './#/result?job=35-2014&title=Line+Cook&place=Akron~OH~39153&who=2p1c', async (p) => { await expect(p.getByRole('region', { name: 'Your next step' })).toBeVisible(); }],
  ['result with offer', './#/result?job=15-1252&title=Software+Engineer&place=San+Francisco~CA~06075&offer=60', async (p) => { await expect(p.getByRole('region', { name: 'Your next step' })).toBeVisible(); }],
  ['result, no place', './#/result?job=35-2014&title=Line+Cook', async (p) => { await expect(p.getByRole('region', { name: 'Your next step' })).toBeVisible(); }],
  ['sources sheet', './#/result?job=35-2014&title=Line+Cook&place=Akron~OH~39153', async (p) => { await p.getByRole('button', { name: 'Sources for the real picture' }).click(); await expect(p.getByRole('dialog')).toBeVisible(); }],
  ['stories', './#/stories', async (p) => { await expect(p.getByRole('heading', { level: 1, name: 'Stories' })).toBeVisible(); }],
  ['story', './#/story/ai-at-work', async (p) => { await expect(p.getByRole('dialog').getByText('Card 1 of 6')).toBeAttached(); }],
  ['saved', './#/saved', async (p) => { await expect(p.getByRole('heading', { level: 1, name: 'Saved' })).toBeVisible(); }],
  ['classroom start', './#/class', async (p) => { await expect(p.getByRole('heading', { name: 'Classroom mode is on' })).toBeVisible(); }],
  ['classroom result', './#/class', async (p) => { await p.getByRole('button', { name: 'Line cook in Las Vegas' }).click(); await expect(p.getByRole('region', { name: 'Your next step' })).toBeVisible(); }],
  ['data notes', './#/notes', async (p) => { await expect(p.getByRole('heading', { name: 'Where every number comes from' })).toBeVisible(); }],
];

const DESKTOP = { viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 };

for (const [size, device] of [['phone', {}], ['desktop', DESKTOP]] as const)
for (const scheme of ['light', 'dark'] as const) {
  test.describe(`${size}, ${scheme} mode`, () => {
    test.use({ ...device, colorScheme: scheme, reducedMotion: 'reduce' });
    for (const [name, url, ready] of SCREENS) {
      test(`${name} has no WCAG A/AA violations`, async ({ page }) => {
        await page.goto(url);
        await ready(page);
        await page.waitForTimeout(300); // let the 200ms entry animation finish
        const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
        const found = r.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
        expect(found, found.join('\n')).toEqual([]);
      });
    }
  });
}
