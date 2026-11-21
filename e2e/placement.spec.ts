import { answerQuestionBestEffort, expect, expectNoHorizontalOverflow, openRoute, test } from './fixtures';

test.describe('placement and prerequisites', () => {
  test('warns about missing prerequisites and can mark a lesson as known', async ({ page }) => {
    await openRoute(page, '/lesson/circle-of-fifths');

    const warning = page.locator('.lesson-prereq-warning');
    await expect(warning).toContainText('Before this lesson');
    await expect(warning.locator('a[href="/lesson/order-of-sharps"]')).toBeVisible();
    await expect(warning.locator('a[href="/lesson/order-of-flats"]')).toBeVisible();

    page.once('dialog', async (dialog) => {
      expect(dialog.message()).toContain('Mark this lesson as known');
      await dialog.accept();
    });
    await page.locator('.lesson-header-actions').getByRole('button', { name: 'I already know this' }).click();

    await expect(page).toHaveURL(/\/lesson\/relative-keys-reading$/);
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const raw = localStorage.getItem('cadence.progress.v1');
          if (!raw) return null;
          return JSON.parse(raw).lessons['circle-of-fifths'] ?? null;
        }),
      )
      .toMatchObject({ skippedAt: expect.any(Number) });
    const lesson = await page.evaluate(() => JSON.parse(localStorage.getItem('cadence.progress.v1')!).lessons['circle-of-fifths']);
    expect(lesson.completedAt).toBeUndefined();
  });

  test('runs the placement check and shows a recommended start', async ({ page }) => {
    test.setTimeout(120_000);
    await openRoute(page, '/placement');
    await page.getByRole('button', { name: 'Start placement check' }).click();

    for (let index = 0; index < 20; index += 1) {
      await expect(page.locator('.session-count')).toContainText(`Question ${index + 1}`);
      await answerQuestionBestEffort(page);
    }

    await expect(page.locator('main h1')).toHaveText('Your placement');
    await expect(page.getByRole('button', { name: /Start at / })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });
});
