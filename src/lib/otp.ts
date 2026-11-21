/** Supabase email sign-in codes are six digits. Keep pasted separators out. */
export function normalizeEmailCode(value: string): string {
  return value.replace(/\D/g, '').slice(0, 6);
}

export function isEmailCodeComplete(value: string): boolean {
  return normalizeEmailCode(value).length === 6;
}

export const CODE_RESEND_MS = 60_000;
export const CODE_LIFETIME_MS = 60 * 60 * 1000;
export const PENDING_CODE_KEY = 'cadence.auth.pending.v1';

export const AUTH_ERROR_RATE_LIMIT = 'Please wait before requesting another code.';
export const AUTH_ERROR_INVALID_EMAIL = 'Enter a valid email address.';
export const AUTH_ERROR_SEND = 'Could not send the code. Check your connection and try again.';
export const AUTH_ERROR_CODE = 'That code is incorrect or has expired. Request a new one.';
export const AUTH_ERROR_VERIFY = 'Could not verify the code. Check your connection and try again.';

/** Turn Supabase's raw auth errors into stable strings that can be translated. */
export function friendlySignInError(message: string): string {
  if (/rate limit|too many|only request this after|security purposes/i.test(message)) {
    return AUTH_ERROR_RATE_LIMIT;
  }
  if (/invalid email|email address|email.*invalid/i.test(message)) {
    return AUTH_ERROR_INVALID_EMAIL;
  }
  return AUTH_ERROR_SEND;
}

export interface PendingCode {
  email: string;
  sentAt: number;
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function defaultStorage(): StorageLike | null {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage;
  } catch {
    return null;
  }
}

/** Remember the emailed address so the code form survives in-app navigation. */
export function loadPendingCode(
  store: StorageLike | null = defaultStorage(),
  now = Date.now(),
): PendingCode | null {
  if (!store) return null;
  try {
    const raw = store.getItem(PENDING_CODE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingCode>;
    if (typeof parsed.email !== 'string' || !parsed.email.trim()) return null;
    if (typeof parsed.sentAt !== 'number' || !Number.isFinite(parsed.sentAt)) return null;
    if (now - parsed.sentAt > CODE_LIFETIME_MS) {
      store.removeItem(PENDING_CODE_KEY);
      return null;
    }
    return { email: parsed.email, sentAt: parsed.sentAt };
  } catch {
    return null;
  }
}

export function savePendingCode(
  email: string,
  sentAt = Date.now(),
  store: StorageLike | null = defaultStorage(),
): PendingCode {
  const pending = { email, sentAt };
  try {
    store?.setItem(PENDING_CODE_KEY, JSON.stringify(pending));
  } catch {
    /* storage may be unavailable */
  }
  return pending;
}

export function clearPendingCode(store: StorageLike | null = defaultStorage()): void {
  try {
    store?.removeItem(PENDING_CODE_KEY);
  } catch {
    /* storage may be unavailable */
  }
}
