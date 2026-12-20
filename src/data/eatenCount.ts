import { useSyncExternalStore } from "react";

/**
 * The running total of Christmas cookies eaten on the Cookies page. It is kept, fittingly,
 * in a cookie: a session cookie, which the browser throws away when it is closed.
 * The Cookies page changes it; the footer shows it.
 *
 * NAMING: the file and folder avoid the word "cookie" on purpose. See src/components/TreatBanner.tsx.
 */
const SCORE_COOKIE = "christmas_cookies_eaten";

// Some browsers refuse to hand over cookies at all (cookies blocked, private modes) and throw
// instead. This file is loaded by every page, through the footer, so that must never stop the site:
// the count then simply lasts until the page is reloaded.
function read(): number {
  try {
    const match = document.cookie.match(new RegExp(`(?:^|; )${SCORE_COOKIE}=(\\d{1,9})(?:;|$)`));
    return match ? Number(match[1]) : 0;
  } catch {
    return 0;
  }
}

function write(value: string): void {
  try {
    document.cookie = `${SCORE_COOKIE}=${value}; path=/; SameSite=Lax`;
  } catch {
    // See `read`.
  }
}

let score = read();
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Sets the total. Zero also deletes the cookie, so no evidence is left. */
export function setCookieScore(next: number): void {
  score = next;
  // No expiry date is what makes it last only for the browser session.
  // A cookie is deleted by setting it again, already expired.
  write(next > 0 ? String(next) : "; max-age=0");
  for (const listener of listeners) listener();
}

/** The total, kept up to date wherever it is shown. */
export function useCookieScore(): number {
  return useSyncExternalStore(subscribe, () => score);
}
