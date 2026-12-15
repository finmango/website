// Main flow on a phone-sized screen (Step 0: shell, tabs, story, place search).
import { expect, test } from '@playwright/test';

test('home shows the promise, story rings and the search card', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: /How is AI changing your work/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Median pay/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Show me the real picture' })).toBeDisabled();
});

test('bottom tabs move between screens', async ({ page }) => {
  await page.goto('./');
  const nav = page.getByRole('navigation', { name: 'Main' });
  for (const [tab, heading] of [['Stories', 'Stories'], ['Saved', 'Saved'], ['Search', 'Search'], ['Home', 'NextStep']]) {
    await nav.getByRole('link', { name: tab }).click();
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(nav.getByRole('link', { name: tab })).toHaveAttribute('aria-current', 'page');
  }
});

test('a story plays with tap, buttons and keys, then closes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // no auto-advance: steps are deterministic
  await page.goto('./');
  await page.getByRole('link', { name: /Median pay/ }).click();
  const story = page.getByRole('dialog', { name: /median pay/i });
  await expect(story).toBeVisible();
  await expect(story.getByText('Card 1 of 6')).toBeAttached();

  const box = (await story.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.8, box.y + box.height / 2); // tap right
  await expect(story.getByText('Card 2 of 6')).toBeAttached();
  await page.mouse.click(box.x + box.width * 0.1, box.y + box.height / 2); // tap left
  await expect(story.getByText('Card 1 of 6')).toBeAttached();
  await story.getByRole('button', { name: 'Next' }).click();
  await page.keyboard.press('ArrowRight');
  await expect(story.getByText('Card 3 of 6')).toBeAttached();
  await page.keyboard.press('Escape');
  await expect(story).toBeHidden();
  await expect(page.getByRole('link', { name: /Median pay.*watched/ })).toBeVisible();
});

test('a story advances on its own when motion is allowed', async ({ page }) => {
  // The progress bar is a 6-second CSS animation, so this waits in real time.
  await page.goto('./#/story/median-pay');
  const story = page.getByRole('dialog');
  await expect(story.getByText('Card 1 of 6')).toBeAttached();
  await page.waitForTimeout(4000);
  await expect(story.getByText('Card 1 of 6')).toBeAttached();
  await expect(story.getByText('Card 2 of 6')).toBeAttached({ timeout: 4000 });
});

test('the last card has one action that leads back to the search', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#/story/median-pay');
  await expect(page.getByRole('dialog').getByText('Card 1 of 6')).toBeAttached();
  for (let n = 0; n < 5; n++) await page.keyboard.press('ArrowRight');
  await page.getByRole('button', { name: 'Try it with your job' }).click();
  await expect(page.getByRole('heading', { name: /How is AI changing your work/ })).toBeVisible();
});

test('job and place search lead to the AI snapshot, which can be saved', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('combobox', { name: 'Your job, or one you want' }).fill('line cook');
  await page.getByRole('option', { name: 'Line Cook Cooks, Restaurant', exact: true }).click();
  await page.getByRole('combobox', { name: 'Where you live or want to work' }).fill('Akron oh');
  await page.getByRole('option', { name: /Akron, OH/ }).click();
  await expect(page.getByRole('combobox', { name: 'Where you live or want to work' })).toHaveValue('Akron, OH (Summit County)');
  await page.getByRole('button', { name: 'Show me the real picture' }).click();

  await expect(page).toHaveURL(/#\/result\?job=35-2014/);
  await expect(page.getByRole('heading', { level: 1, name: 'Line Cook' })).toBeVisible();
  await expect(page.getByText(/^\d+ of \d+$/)).toBeVisible();
  await expect(page.getByText(/not that the job is going away/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'AI is already used for these' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Little AI use so far' })).toBeVisible();

  await page.getByRole('button', { name: 'Sources for the AI snapshot' }).click();
  const sheet = page.getByRole('dialog', { name: 'Where this comes from' });
  await expect(sheet).toContainText('Anthropic Economic Index');
  await expect(sheet).toContainText('April 2026 to May 2026');
  await expect(sheet).toContainText('O*NET 31.0');
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Save this result' }).click();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Saved' }).click();
  await page.getByRole('link', { name: /Line Cook.*Akron, OH/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Line Cook' })).toBeVisible();
});

test('a shared result link opens straight to the snapshot', async ({ page }) => {
  await page.goto('./#/result?job=15-1252&title=Software+Engineer');
  await expect(page.getByRole('heading', { level: 1, name: 'Software Engineer' })).toBeVisible();
  await expect(page.getByText('Software Developers')).toBeVisible();
});

test('swipe down closes a story; holding does not skip ahead', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#/story/median-pay');
  const story = page.getByRole('dialog');
  const box = (await story.boundingBox())!;
  const x = box.x + box.width * 0.8;
  const y = box.y + box.height * 0.4;
  // Hold (no tap): stays on card 1.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForTimeout(500);
  await page.mouse.up();
  await expect(story.getByText('Card 1 of 6')).toBeAttached();
  // Swipe down: closes.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 60, { steps: 4 });
  await page.mouse.move(x, y + 160, { steps: 4 });
  await page.mouse.up();
  await expect(story).toBeHidden();
});
