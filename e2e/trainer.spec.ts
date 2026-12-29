import { completeSessionBestEffort, expect, openRoute, test } from './fixtures';

test.describe('trainer', () => {
  test('builds a drill from a topic and difficulty', async ({ page }) => {
    await openRoute(page, '/trainer');

    await expect(page.locator('.topic-card')).toHaveCount(16);
    await expect(page.locator('.topic-card.selected')).toContainText('Staff reading');
    await expect(page.locator('.difficulty-card')).toHaveCount(3);
    await expect(page.locator('.difficulty-card.selected')).toContainText('Foundation');
    await expect(page.locator('.trainer-start')).toContainText('10 questions');
    await expect(page.locator('main h1')).toHaveText('Trainer');

    await page.locator('.topic-card').filter({ hasText: 'Find notes' }).click();
    await expect(page.locator('.topic-card.selected')).toContainText('Find notes');
    await expect(page.locator('.trainer-start')).toContainText('Locate notes on the piano and fretboard.');

    await page.locator('.difficulty-card').filter({ hasText: 'Advanced' }).click();
    await expect(page.locator('.difficulty-card.selected')).toContainText('Advanced');

    await page.getByRole('button', { name: 'Start drill' }).click();
    await expect(page.locator('.session-count')).toContainText('Question 1 / 10');
    await expect(page.locator('.session-head .eyebrow')).toHaveText('Find notes trainer');

    await page.getByRole('button', { name: 'Exit exercises' }).click();
    await expect(page.locator('.trainer-builder')).toBeVisible();
    await expect(page.locator('.topic-card.selected')).toContainText('Find notes');
  });

  test('completes a find-note drill and returns to the builder', async ({ page }) => {
    await openRoute(page, '/trainer?topic=find-notes');

    await expect(page.locator('.topic-card.selected')).toContainText('Find notes');
    await page.getByRole('button', { name: 'Start drill' }).click();
    await expect(page.locator('.session-count')).toContainText('Question 1 / 10');

    await completeSessionBestEffort(page, 10);
    await expect(page.locator('.session-summary h2')).toHaveText('Session complete');
    await expect(page.locator('.session-summary')).toContainText('Find the note');

    await page.getByRole('button', { name: 'Done' }).click();
    await expect(page.locator('.trainer-builder')).toBeVisible();
    await expect(page.locator('.session-summary')).toHaveCount(0);
  });

  test('mixed review pulls a twelve-question set across topics', async ({ page }) => {
    await openRoute(page, '/trainer');
    await page.locator('.topic-card.mixed').click();
    await expect(page.locator('.topic-card.selected')).toContainText('Mixed review');
    await expect(page.locator('.trainer-start')).toContainText('12 questions');
    await expect(page.locator('.trainer-start')).toContainText('A balanced set across three randomly chosen topics.');

    await page.getByRole('button', { name: 'Start drill' }).click();
    await expect(page.locator('.session-count')).toContainText('Question 1 / 12');
    await expect(page.locator('.session-head .eyebrow')).toHaveText('Mixed trainer');

    await page.getByRole('button', { name: 'Exit exercises' }).click();
    await expect(page.locator('.trainer-builder')).toBeVisible();
  });

  test('honours the topic query parameter and ignores unknown ones', async ({ page }) => {
    await openRoute(page, '/trainer?topic=intervals');
    await expect(page.locator('.topic-card.selected')).toContainText('Ear intervals');

    // Leave the trainer so an unknown query parameter is evaluated on mount.
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.goto('/trainer?topic=not-a-topic', { waitUntil: 'networkidle' });
    await expect(page.locator('main h1')).toHaveText('Trainer');
    await expect(page.locator('.topic-card.selected')).toContainText('Staff reading');
  });

  test('trains guitar strings step by step with octave numbers', async ({ page }) => {
    await openRoute(page, '/trainer?mode=notes');
    await expect(page.locator('.trainer-mode-tabs button.active')).toContainText('Piano & guitar notes');
    await expect(page.locator('.note-instrument-switch button.selected')).toContainText('Guitar');
    await expect(page.locator('.string-step')).toHaveCount(6);
    await expect(page.locator('.string-step').first()).toContainText('1st');
    await expect(page.locator('.string-step').first()).toContainText('E4');
    await expect(page.locator('.string-step').first()).toContainText('Mi4');
    await expect(page.locator('.string-learn-head h3')).toContainText('E4');

    await page.locator('.note-naming-options button').filter({ hasText: 'ABC + numbers' }).click();
    await expect(page.locator('.string-learn-head h3')).toHaveText('E4');
    await expect(page.locator('.string-fret')).toHaveCount(13);
    await expect(page.locator('.string-fret').last()).toContainText('E5');

    await page.getByRole('button', { name: 'Practice this string' }).click();
    await expect(page.locator('.note-session .session-count')).toContainText('Question 1 / 8');

    for (let index = 0; index < 8; index += 1) {
      const choice = page.locator('.note-choice').first();
      if (await choice.count()) await choice.click();
      else await page.locator('.string-fret').first().click();
      await expect(page.locator('.note-session .feedback-panel')).toBeVisible();
      await page.locator('.note-session .feedback-panel .button.primary').click();
    }
    await expect(page.locator('.note-session-summary')).toBeVisible();
    await page.getByRole('button', { name: 'Back to strings' }).click();
    await expect(page.locator('.string-learn-head h3')).toContainText('E4');
  });

  test('trains piano notes by octave range', async ({ page }) => {
    await openRoute(page, '/trainer?mode=notes');
    await page.locator('.note-instrument-switch button').filter({ hasText: 'Piano' }).click();
    await expect(page.locator('.piano-learn .piano-label').filter({ hasText: 'C4' })).toBeVisible();
    await expect(page.locator('.piano-range')).toHaveCount(5);
    await expect(page.locator('.piano-range.selected')).toContainText('Middle octave');
    await page.locator('.piano-range').filter({ hasText: 'Lower octave' }).click();
    await expect(page.locator('.piano-range.selected')).toContainText('Lower octave');

    await page.getByRole('button', { name: 'Start piano practice' }).click();
    await expect(page.locator('.note-session .session-count')).toContainText('Question 1 / 8');
    const choice = page.locator('.note-choice').first();
    if (await choice.count()) await choice.click();
    else await page.locator('.note-session .piano-key').first().click();
    await expect(page.locator('.note-session .feedback-panel')).toBeVisible();
    await page.getByRole('button', { name: 'Exit exercises' }).click();
    await expect(page.locator('.piano-learn')).toBeVisible();
  });

  test('shows the current instrument and links to settings', async ({ page }) => {
    await openRoute(page, '/trainer');
    await expect(page.locator('.trainer-header-stat')).toContainText('Piano & guitar');

    await page.locator('.trainer-header-stat').getByRole('link', { name: 'Change' }).click();
    await expect(page.locator('main h1')).toHaveText('Settings');

    await page.locator('.instrument-choice').filter({ hasText: 'Guitar fretboard' }).click();
    await page.goto('/trainer', { waitUntil: 'networkidle' });
    await expect(page.locator('.trainer-header-stat')).toContainText('Guitar');
  });
});
