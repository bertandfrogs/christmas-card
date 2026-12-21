import { useMemo, useSyncExternalStore } from "react";
import type { Cut } from "./geometry";

/** A snowflake the visitor kept. It is drawn again from its cuts, so it stays sharp at any size. */
export type SavedSnowflake = {
  /** When it was saved, in milliseconds since 1970. No two are the same. */
  id: number;
  /** The holes, as SVG paths on the folded paper. */
  cuts: string[];
};

// Kept in this browser only, separately from the sticker book.
const KEY = "christmas-card:v1:snowflakes";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  // The storage event is how other tabs of the same browser stay in step.
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function isSnowflake(value: unknown): value is SavedSnowflake {
  if (typeof value !== "object" || value === null) return false;
  const { id, cuts } = value as Record<string, unknown>;
  return typeof id === "number" && Array.isArray(cuts) && cuts.every((d) => typeof d === "string");
}

function parse(raw: string): SavedSnowflake[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter(isSnowflake) : [];
  } catch {
    return [];
  }
}

/** Returns false if the browser would not store it: private mode, or a full disk. */
function write(snowflakes: SavedSnowflake[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(snowflakes));
  } catch {
    return false;
  }
  for (const listener of listeners) listener();
  return true;
}

/** The visitor's snowflakes, newest first. */
export function useSavedSnowflakes(): SavedSnowflake[] {
  const raw = useSyncExternalStore(subscribe, read);
  return useMemo(() => parse(raw), [raw]);
}

/** Adds a snowflake to the gallery. Returns its id, or null if it could not be stored. */
export function saveSnowflake(cuts: readonly Cut[]): number | null {
  const saved = parse(read());
  const id = Math.max(Date.now(), ...saved.map((snowflake) => snowflake.id + 1));
  return write([{ id, cuts: cuts.map((cut) => cut.d) }, ...saved]) ? id : null;
}

export function deleteSnowflake(id: number): boolean {
  return write(parse(read()).filter((snowflake) => snowflake.id !== id));
}
