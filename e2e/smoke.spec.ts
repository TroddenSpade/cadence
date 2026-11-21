import { expect, test } from './fixtures';

test.describe('smoke', () => {
  test('loads the dashboard', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.locator('.hero')).toBeVisible();
  });

  test('loads the course index and a lesson', async ({ page }) => {
    await page.goto('/courses', { waitUntil: 'networkidle' });
    await expect(page.locator('main h1')).toContainText('From first notes');
    await expect(page.locator('.course-card').first()).toBeVisible();

    await page.goto('/lesson/treble-clef-reading', { waitUntil: 'networkidle' });
    await expect(page.locator('main h1')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start exercises' })).toBeVisible();
  });

  test('loads the practice rooms and settings', async ({ page }) => {
    for (const path of ['/practice', '/placement', '/trainer', '/metronome', '/settings']) {
      await page.goto(path, { waitUntil: 'networkidle' });
      await expect(page.locator('main h1')).toBeVisible();
    }
  });
});
