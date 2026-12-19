import { isStickerId, type StickerId } from "../data/stickers";

// Everything the site remembers lives in localStorage under this prefix.
const KEY = "christmas-card:v1:stickers";

export function loadFound(): Set<StickerId> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return new Set(Array.isArray(raw) ? raw.filter(isStickerId) : []);
  } catch {
    return new Set();
  }
}

export function saveFound(found: ReadonlySet<StickerId>): void {
  try {
    localStorage.setItem(KEY, JSON.stringify([...found]));
  } catch {
    // Storage can be unavailable (private mode, full disk). The stickers then last until reload.
  }
}

export const STORAGE_KEY = KEY;
