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

test('job and place search lead through About you to the real picture and the AI snapshot, which can be saved', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('combobox', { name: 'Your job, or one you want' }).fill('line cook');
  await page.getByRole('option', { name: 'Line Cook Cooks, Restaurant', exact: true }).click();
  await page.getByRole('combobox', { name: 'Where you live or want to work' }).fill('Akron oh');
  await page.getByRole('option', { name: /Akron, OH/ }).click();
  await expect(page.getByRole('combobox', { name: 'Where you live or want to work' })).toHaveValue('Akron, OH (Summit County)');
  await page.getByRole('button', { name: 'Show me the real picture' }).click();

  // About you: optional. Two adults and one kid.
  await expect(page.getByRole('heading', { name: 'Who are you covering?' })).toBeVisible();
  await page.getByRole('group', { name: 'Adults' }).getByRole('radio', { name: '2', exact: true }).check();
  await page.getByRole('group', { name: 'Kids' }).getByRole('radio', { name: '1', exact: true }).check();
  await page.getByRole('button', { name: 'See my real picture' }).click();

  await expect(page).toHaveURL(/#\/result\?job=35-2014.*who=2p1c/);
  await expect(page.getByRole('heading', { level: 1, name: 'Line Cook' })).toBeVisible();

  // The real picture: Akron metro median $17.32 x 2,080 = $36,025.60, shown as $36,000.
  const pic = page.getByRole('region', { name: 'The real picture' });
  await expect(pic.getByText('short a year', { exact: false }).first()).toBeVisible();
  await expect(pic.getByText('$36,000 a year')).toBeVisible();
  await expect(pic.getByText(/2 adults, 1 kid, Summit County/)).toBeVisible();
  await expect(pic.getByText(/Akron, OH, May 2025/)).toBeVisible();
  await pic.getByRole('slider', { name: /Hours a week/ }).fill('60');
  await expect(pic.getByText('$54,000 a year')).toBeVisible();
  await expect(page).toHaveURL(/hours=60/);
  await pic.getByRole('button', { name: 'Sources for the real picture' }).click();
  const paySheet = page.getByRole('dialog', { name: 'Where this comes from' });
  await expect(paySheet).toContainText('May 2025 estimates');
  await expect(paySheet).toContainText('2026 edition, in 2025 dollars');
  await page.keyboard.press('Escape');
  await expect(page.getByText(/^\d+ of \d+$/)).toBeVisible();
  await expect(page.getByText(/does not mean the job is going away/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'AI is already used for these' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Little AI use so far' })).toBeVisible();

  await page.getByRole('button', { name: 'Sources for the AI snapshot' }).click();
  const sheet = page.getByRole('dialog', { name: 'Where this comes from' });
  await expect(sheet).toContainText('Anthropic Economic Index');
  await expect(sheet).toContainText('April 2026 to May 2026');
  await expect(sheet).toContainText('O*NET 31.0');
  await page.keyboard.press('Escape');

  // Your next step: pay falls short, so related jobs that pay more here.
  const next = page.getByRole('region', { name: 'Your next step' });
  await expect(next.getByText('Related jobs that pay more here.', { exact: false })).toBeVisible();
  await expect(next.getByRole('button', { name: /Chefs and Head Cooks/ })).toBeVisible();
  await expect(next.getByRole('button', { name: /Moving up from where you are/ })).toBeVisible();

  await page.getByRole('button', { name: 'Save this result' }).click();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Saved' }).click();
  await page.getByRole('link', { name: /Line Cook.*Akron, OH/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Line Cook' })).toBeVisible();
  await expect(page).toHaveURL(/who=2p1c&hours=60/);
});

test('About you can be skipped, and a job paid by the year ignores hours', async ({ page }) => {
  await page.goto('./#/about?job=25-2021&title=Elementary+School+Teachers&place=Las+Vegas~NV~32003');
  await page.getByRole('button', { name: 'Skip', exact: true }).click();
  const pic = page.getByRole('region', { name: 'The real picture' });
  await expect(pic.getByText(/1 adult, no kids, Clark County/)).toBeVisible();
  await expect(pic.getByText(/by the year, so hours do not change it/)).toBeVisible();
  await expect(pic.getByRole('slider')).toHaveCount(0);
});

test('a result without a place asks for one', async ({ page }) => {
  await page.goto('./#/result?job=35-2014&title=Line+Cook');
  await page.getByRole('combobox', { name: 'Where you live or want to work' }).fill('Esmeralda');
  await page.getByRole('option', { name: /Esmeralda County, NV/ }).click();
  await page.getByRole('button', { name: 'See my real picture' }).click();
  const pic = page.getByRole('region', { name: 'The real picture' });
  await expect(pic.getByText(/Nevada statewide, May 2025/)).toBeVisible();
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

test('a path opens that job with the same place and household', async ({ page }) => {
  await page.goto('./#/result?job=35-2014&title=Line+Cook&place=Akron~OH~39153&who=2p1c');
  const next = page.getByRole('region', { name: 'Your next step' });
  await next.getByRole('button', { name: /Chefs and Head Cooks/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Chefs and Head Cooks' })).toBeVisible();
  await expect(page).toHaveURL(/job=35-1011.*place=Akron.*who=2p1c/);
});

test('a well-paid job with high AI use gets one skill to build, and its story opens', async ({ page }) => {
  await page.goto('./#/result?job=15-1252&title=Software+Engineer&place=Akron~OH~39153');
  const next = page.getByRole('region', { name: 'Your next step' });
  await expect(next.getByText(/AI use is high/)).toBeVisible();
  await next.getByRole('button', { name: /When AI joins your job/ }).click();
  await expect(page.getByRole('dialog').getByText('Card 1 of 6')).toBeAttached();
});

test('share link copies this exact result, and Save image makes a 1080 x 1920 story image', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => { Object.defineProperty(navigator, 'share', { value: undefined }); Object.defineProperty(navigator, 'canShare', { value: undefined }); });
  await page.goto('./#/result?job=35-2014&title=Line+Cook&place=Akron~OH~39153&who=2p1c');
  await expect(page.getByRole('region', { name: 'Your next step' })).toBeVisible();
  await page.getByRole('button', { name: 'Share link' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Link copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(page.url());

  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save image' }).click()]);
  expect(download.suggestedFilename()).toBe('nextstep-35-2014.png');
  const buf = await (await import('node:fs')).promises.readFile((await download.path())!);
  expect(buf.readUInt32BE(16)).toBe(1080); // PNG width
  expect(buf.readUInt32BE(20)).toBe(1920); // PNG height
});

test('data notes list every source with its year, and say who made it', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Data notes' }).click();
  await expect(page.getByRole('heading', { name: 'Where every number comes from' })).toBeVisible();
  for (const t of ['May 2025 estimates', '2026 edition, in 2025 dollars', 'O*NET 31.0', 'Anthropic Economic Index', 'Made by FinMango']) {
    await expect(page.getByText(t, { exact: false }).first()).toBeVisible();
  }
});

test('classroom mode: one link, teacher prompts, stories wait for the teacher, then it turns off', async ({ page }) => {
  await page.goto('./#/class');
  await expect(page.getByRole('heading', { name: 'Classroom mode is on' })).toBeVisible();
  await page.getByRole('button', { name: 'Line cook in Las Vegas' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Line Cook' })).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Teacher prompt' }).first()).toBeVisible();
  await expect(page.getByText('Classroom mode', { exact: true })).toBeVisible();

  await page.goto('./#/story/read-the-gap');
  await expect(page.getByRole('dialog').getByText('Card 1 of 6')).toBeAttached();
  await page.waitForTimeout(7000); // longer than one card's 6 seconds
  await expect(page.getByRole('dialog').getByText('Card 1 of 6')).toBeAttached();
  await page.keyboard.press('Escape');

  await page.goto('./#/home');
  await page.getByRole('button', { name: 'Turn off' }).click();
  await expect(page.getByRole('complementary', { name: 'Teacher prompt' })).toHaveCount(0);
  await expect(page.getByText('Classroom mode', { exact: true })).toHaveCount(0);
});
