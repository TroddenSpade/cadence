import { describe, expect, it } from 'vitest';
import {
  AUTH_ERROR_INVALID_EMAIL,
  AUTH_ERROR_RATE_LIMIT,
  AUTH_ERROR_SEND,
  CODE_LIFETIME_MS,
  PENDING_CODE_KEY,
  clearPendingCode,
  friendlySignInError,
  isEmailCodeComplete,
  loadPendingCode,
  normalizeEmailCode,
  savePendingCode,
} from './otp';

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  };
}

describe('email sign-in codes', () => {
  it('keeps only the first six digits from pasted input', () => {
    expect(normalizeEmailCode('123456')).toBe('123456');
    expect(normalizeEmailCode(' 123 456 ')).toBe('123456');
    expect(normalizeEmailCode('12-34-56')).toBe('123456');
    expect(normalizeEmailCode('1234567')).toBe('123456');
    expect(normalizeEmailCode('abc')).toBe('');
  });

  it('accepts only a complete six-digit code', () => {
    expect(isEmailCodeComplete('123456')).toBe(true);
    expect(isEmailCodeComplete(' 12 34 56 ')).toBe(true);
    expect(isEmailCodeComplete('12345')).toBe(false);
    expect(isEmailCodeComplete('12345a')).toBe(false);
    expect(isEmailCodeComplete('')).toBe(false);
  });

  it('maps raw Supabase errors to translatable messages', () => {
    expect(friendlySignInError('For security purposes, you can only request this after 42 seconds.')).toBe(
      AUTH_ERROR_RATE_LIMIT,
    );
    expect(friendlySignInError('Email rate limit exceeded')).toBe(AUTH_ERROR_RATE_LIMIT);
    expect(friendlySignInError('Unable to validate email address: invalid format')).toBe(
      AUTH_ERROR_INVALID_EMAIL,
    );
    expect(friendlySignInError('something unexpected')).toBe(AUTH_ERROR_SEND);
  });
});

describe('pending email code', () => {
  it('survives navigation within the one-hour code lifetime', () => {
    const storage = memoryStorage();
    savePendingCode('test@example.com', 1_000, storage);
    expect(loadPendingCode(storage, 1_000)).toEqual({ email: 'test@example.com', sentAt: 1_000 });
    expect(loadPendingCode(storage, 1_000 + CODE_LIFETIME_MS - 1)).toEqual({
      email: 'test@example.com',
      sentAt: 1_000,
    });
  });

  it('drops an expired or malformed entry', () => {
    const storage = memoryStorage();
    savePendingCode('test@example.com', 1_000, storage);
    expect(loadPendingCode(storage, 1_000 + CODE_LIFETIME_MS + 1)).toBeNull();
    expect(storage.getItem(PENDING_CODE_KEY)).toBeNull();

    storage.setItem(PENDING_CODE_KEY, '{');
    expect(loadPendingCode(storage, 2_000)).toBeNull();
  });

  it('clears the pending entry explicitly', () => {
    const storage = memoryStorage();
    savePendingCode('test@example.com', 1_000, storage);
    clearPendingCode(storage);
    expect(storage.getItem(PENDING_CODE_KEY)).toBeNull();
  });
});
