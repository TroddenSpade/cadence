import { useSyncExternalStore, type ReactNode } from 'react';

export type Language = 'en' | 'fa';

export const LANGUAGES: Array<{ id: Language; label: string; native: string }> = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'fa', label: 'Persian', native: 'فارسی' },
];

const STORAGE_KEY = 'cadence.language';
const listeners = new Set<() => void>();

let fa: Record<string, string> = {};
let faLoad: Promise<void> | null = null;
let faVersion = 0;
let faFontsPreloaded = false;

function preloadFaFonts(): void {
  if (faFontsPreloaded || typeof document === 'undefined') return;
  faFontsPreloaded = true;
  const base = import.meta.env.BASE_URL;
  for (const url of [
    'fonts/Vazirmatn-Regular.woff2',
    'fonts/Vazirmatn-Medium.woff2',
    'fonts/Vazirmatn-Bold.woff2',
  ]) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'font';
    link.type = 'font/woff2';
    link.crossOrigin = 'anonymous';
    link.href = `${base}${url}`;
    document.head.appendChild(link);
  }
}

function loadFa(): Promise<void> {
  if (!faLoad) {
    preloadFaFonts();
    faLoad = import('../locales/fa')
      .then(({ fa: dictionary }) => {
        fa = dictionary;
        faVersion += 1;
        listeners.forEach((listener) => listener());
      })
      .catch(() => {
        faLoad = null;
      });
  }
  return faLoad;
}

function localeSnapshot(): string {
  return `${language}:${faVersion}`;
}

function readStoredLanguage(): Language {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'fa' ? 'fa' : 'en';
  } catch {
    return 'en';
  }
}

/** Whether this device already has an explicit language choice. */
export function hasStoredLanguage(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

let language: Language = readStoredLanguage();

export function getLanguage(): Language {
  return language;
}

export function isRtl(value: Language = language): boolean {
  return value === 'fa';
}

export function languageLocale(value: Language = language): string {
  return value === 'fa' ? 'fa-IR' : 'en';
}

function applyDocument() {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = language;
  document.documentElement.dir = isRtl() ? 'rtl' : 'ltr';
  document.documentElement.classList.toggle('lang-fa', language === 'fa');
}

/** Apply the saved language before React paints its first frame. */
export function initLanguage(): Promise<void> {
  applyDocument();
  return language === 'fa' ? loadFa() : Promise.resolve();
}

export function setLanguage(next: Language): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* storage may be unavailable */
  }
  if (next === language) return;
  language = next;
  applyDocument();
  if (next === 'fa') void loadFa();
  listeners.forEach((listener) => listener());
}

export function subscribeLanguage(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function interpolate(text: string, vars?: Record<string, string | number>): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  );
}

/**
 * Translate a display string. The English text is the key, so a missing entry
 * falls back to readable English instead of a raw identifier.
 */
export function t(key: string, vars?: Record<string, string | number>): string {
  const text = language === 'fa' ? (fa[key] ?? key) : key;
  return interpolate(text, vars);
}

/** True when a Persian translation exists for this exact string. */
export function hasTranslation(key: string): boolean {
  return Object.prototype.hasOwnProperty.call(fa, key);
}

export function formatDate(date: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(languageLocale(), options).format(date);
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(languageLocale(), options).format(value);
}

export interface I18nApi {
  language: Language;
  /** Increments when the lazily loaded dictionary becomes ready. */
  revision: number;
  dir: 'ltr' | 'rtl';
  setLanguage: (language: Language) => void;
  t: typeof t;
  formatDate: typeof formatDate;
  formatNumber: typeof formatNumber;
}

export function useI18n(): I18nApi {
  const snapshot = useSyncExternalStore(subscribeLanguage, localeSnapshot, () => 'en:0');
  const separator = snapshot.indexOf(':');
  const current: Language = snapshot.slice(0, separator) === 'fa' ? 'fa' : 'en';
  return {
    language: current,
    revision: Number(snapshot.slice(separator + 1)) || 0,
    dir: isRtl(current) ? 'rtl' : 'ltr',
    setLanguage,
    t,
    formatDate,
    formatNumber,
  };
}

export function I18nProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
