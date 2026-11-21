import type { Page } from '@playwright/test';
import { expect, openRoute, test } from './fixtures';

const SUPABASE_ORIGIN = 'https://fake.supabase.co';
const SESSION_KEY = 'sb-fake-auth-token';

const user = {
  id: '00000000-0000-0000-0000-000000000001',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'test@example.com',
  email_confirmed_at: new Date().toISOString(),
  app_metadata: { provider: 'email', providers: ['email'] },
  user_metadata: {},
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const session = {
  access_token: 'fake-access-token',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  refresh_token: 'fake-refresh-token',
  user,
};

interface MockState {
  otpBodies: Array<Record<string, unknown>>;
  verifyBodies: Array<Record<string, unknown>>;
}

async function mockSupabase(
  page: Page,
  options: { otpStatus?: number; otpBody?: unknown } = {},
): Promise<MockState> {
  const state: MockState = { otpBodies: [], verifyBodies: [] };
  await page.route(`${SUPABASE_ORIGIN}/**`, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === 'OPTIONS') {
      return route.fulfill({
        status: 204,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-headers': '*',
          'access-control-allow-methods': '*',
        },
      });
    }

    const headers = {
      'content-type': 'application/json',
      'access-control-allow-origin': '*',
    };

    if (url.pathname.endsWith('/auth/v1/otp')) {
      state.otpBodies.push(request.postDataJSON() as Record<string, unknown>);
      return route.fulfill({
        status: options.otpStatus ?? 200,
        headers,
        body: JSON.stringify(options.otpBody ?? {}),
      });
    }
    if (url.pathname.endsWith('/auth/v1/verify')) {
      state.verifyBodies.push(request.postDataJSON() as Record<string, unknown>);
      return route.fulfill({ status: 200, headers, body: JSON.stringify(session) });
    }
    if (url.pathname.includes('/rest/v1/progress')) {
      return route.fulfill({
        status: 406,
        headers,
        body: JSON.stringify({
          code: 'PGRST116',
          details: 'The result contains 0 rows',
          hint: null,
          message: 'JSON object requested, multiple (or no) rows returned',
        }),
      });
    }
    return route.fulfill({ status: 200, headers, body: '{}' });
  });
  return state;
}

test.describe('email code auth', () => {
  test('sends a code, enforces the resend cooldown, and verifies the session', async ({ page }) => {
    const state = await mockSupabase(page);
    await openRoute(page, '/settings');

    await page.locator('#sync-email').fill('test@example.com');
    await page.getByRole('button', { name: 'Email me a code' }).click();

    await expect(page.locator('.sync-notice')).toContainText('6-digit sign-in code');
    await expect(page.locator('#sync-code')).toBeVisible();
    await expect(page.getByRole('button', { name: /Resend in \d+s/ })).toBeDisabled();
    expect(state.otpBodies).toHaveLength(1);
    expect(state.otpBodies[0].email).toBe('test@example.com');

    const verify = page.getByRole('button', { name: 'Verify code' });
    await expect(verify).toBeDisabled();
    await page.locator('#sync-code').fill('12-34-56');
    await expect(page.locator('#sync-code')).toHaveValue('123456');
    await expect(verify).toBeEnabled();
    await verify.click();

    await expect(page.locator('.sync-account')).toContainText('test@example.com');
    expect(state.verifyBodies).toHaveLength(1);
    expect(state.verifyBodies[0]).toMatchObject({
      email: 'test@example.com',
      token: '123456',
      type: 'email',
    });
  });

  test('keeps the code form after an in-app reload', async ({ page }) => {
    await mockSupabase(page);
    await openRoute(page, '/settings');

    await page.locator('#sync-email').fill('test@example.com');
    await page.getByRole('button', { name: 'Email me a code' }).click();
    await expect(page.locator('#sync-code')).toBeVisible();

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('#sync-email')).toHaveValue('test@example.com');
    await expect(page.locator('#sync-code')).toBeVisible();
    await expect(page.locator('.sync-notice')).toContainText('6-digit sign-in code');
  });

  test('picks up a session written by another tab', async ({ page, context }) => {
    await mockSupabase(page);
    await openRoute(page, '/settings');
    await expect(page.locator('.sync-account')).toHaveCount(0);

    const other = await context.newPage();
    await other.goto('/', { waitUntil: 'networkidle' });
    await other.evaluate(
      ({ key, value }) => localStorage.setItem(key, JSON.stringify(value)),
      { key: SESSION_KEY, value: session },
    );
    await other.close();

    await page.bringToFront();
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await expect(page.locator('.sync-account')).toContainText('test@example.com');
  });

  test('shows a friendly rate-limit message', async ({ page }) => {
    await mockSupabase(page, {
      otpStatus: 429,
      otpBody: { error_code: 'over_email_send_rate_limit', message: 'Email rate limit exceeded' },
    });
    await openRoute(page, '/settings');

    await page.locator('#sync-email').fill('test@example.com');
    await page.getByRole('button', { name: 'Email me a code' }).click();
    await expect(page.locator('.sync-notice')).toHaveText(
      'Please wait before requesting another code.',
    );
    await expect(page.locator('#sync-code')).toHaveCount(0);
  });
});
