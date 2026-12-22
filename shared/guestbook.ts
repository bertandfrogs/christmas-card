/**
 * The shape of a guestbook page, and the rules it must pass.
 * Shared by the website (src/) and the API (worker/), so both agree on the limits.
 */

export const LIMITS = {
  name: 40,
  message: 200,
  messageLines: 8,
  /** Separate pen strokes in the signature box. */
  strokes: 80,
  /** Points across all strokes. */
  points: 2000,
  stickers: 24,
  /** Paper snowflakes on a page. */
  snowflakes: 3,
  /** Holes cut in one snowflake. */
  snowflakeCuts: 60,
  /** Letters in all of one snowflake's holes put together, as SVG paths. */
  snowflakePath: 8000,
  /** Largest tilt of a placed sticker, in degrees either way: it can be turned right round. */
  tilt: 180,
  /** How far a placed sticker or snowflake can be shrunk or grown. 1 is its usual size. */
  scale: { min: 0.4, max: 2.5 },
  /** Highest layer number. Something on a higher layer covers what is on a lower one. */
  layers: 999,
} as const;

/** The signature box is drawn in these units, whatever its size on screen. */
export const SIGNATURE_BOX = { width: 840, height: 300 } as const;

/** Sticker positions run from 0 to this, across and down the page. */
export const PAGE_UNITS = 1000;

/** One pen stroke: x, y, x, y, … in signature box units. */
export type Stroke = number[];

export type PlacedSticker = {
  /** A sticker id from src/data/stickers.ts. */
  id: string;
  /** Center of the sticker, in page units. */
  x: number;
  y: number;
  /** Rotation in degrees. */
  tilt: number;
  /** Size, as a multiple of the usual one. Left out on older pages, which means 1. */
  scale?: number;
  /**
   * Which layer it is on: higher covers lower, stickers and snowflakes alike.
   * Left out on older pages, where snowflakes lie under stickers in the order they were added.
   */
  z?: number;
};

/** A paper snowflake from the snowflake cutter, stuck on the page. */
export type PlacedSnowflake = {
  /** Its holes, as SVG paths on the folded paper (see src/snowflakes/geometry.ts). */
  cuts: string[];
  /** Center of the snowflake, in page units. */
  x: number;
  y: number;
  /** Rotation in degrees. */
  tilt: number;
  /** Size, as a multiple of the usual one. Left out on older pages, which means 1. */
  scale?: number;
  /**
   * Which layer it is on: higher covers lower, stickers and snowflakes alike.
   * Left out on older pages, where snowflakes lie under stickers in the order they were added.
   */
  z?: number;
};

/** What a visitor writes. */
export type PageContent = {
  name: string;
  message: string;
  signature: Stroke[];
  stickers: PlacedSticker[];
  snowflakes: PlacedSnowflake[];
};

/** A page as the API returns it. */
export type GuestbookPage = PageContent & {
  id: string;
  /** Milliseconds since 1970. */
  createdAt: number;
  updatedAt: number;
};

export const EMPTY_PAGE: PageContent = {
  name: "",
  message: "",
  signature: [],
  stickers: [],
  snowflakes: [],
};

export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

const STICKER_ID = /^[a-z0-9][a-z0-9-]{0,31}$/;
// A hole is drawn with moves, lines, curves and a close, and nothing else: no other SVG gets in.
const CUT_PATH = /^M[0-9MLQZ .-]*Z$/;
const TOKEN = /^[A-Za-z0-9-]{16,64}$/;

/** A browser's private key to its own page. */
export function isToken(value: unknown): value is string {
  return typeof value === "string" && TOKEN.test(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Control characters, and the invisible ones that reorder or hide text.
// eslint-disable-next-line no-control-regex
const UNSAFE =
  /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202E\u2066-\u2069\uFEFF]/g;

function cleanName(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").replace(UNSAFE, "").trim();
}

function cleanMessage(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\r\n?/g, "\n")
    .replace(UNSAFE, "")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function inRange(value: unknown, min: number, max: number): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max
  );
}

/** The size and layer of something stuck on the page, or null if either is not allowed. */
function sizeAndLayer(item: Record<string, unknown>): { scale: number; z?: number } | null {
  const scale = item.scale ?? 1;
  if (!inRange(scale, LIMITS.scale.min, LIMITS.scale.max)) return null;
  const size = { scale: Math.round(scale * 100) / 100 };
  if (item.z === undefined) return size;
  if (!inRange(item.z, 0, LIMITS.layers)) return null;
  return { ...size, z: Math.round(item.z) };
}

/** Counts characters the way a reader would, so an emoji is one. */
function length(text: string): number {
  return [...text].length;
}

/**
 * Checks and tidies a page. Anything that is not exactly a page is refused,
 * so what is saved can be shown to every visitor as it is.
 * A draft is allowed to have no name yet.
 */
export function parsePageContent(
  input: unknown,
  { draft = false } = {},
): Parsed<PageContent> {
  const fail = (error: string): Parsed<PageContent> => ({ ok: false, error });
  if (!isRecord(input)) return fail("That is not a guestbook page.");

  const name = cleanName(input.name);
  if (!name && !draft) return fail("Please add your name.");
  if (length(name) > LIMITS.name)
    return fail(`Names can be up to ${LIMITS.name} letters.`);

  const message = cleanMessage(input.message);
  if (length(message) > LIMITS.message)
    return fail(`Notes can be up to ${LIMITS.message} letters.`);
  if (message.split("\n").length > LIMITS.messageLines)
    return fail(`Notes can be up to ${LIMITS.messageLines} lines.`);

  const rawSignature = input.signature ?? [];
  if (!Array.isArray(rawSignature) || rawSignature.length > LIMITS.strokes)
    return fail("That drawing has too many lines.");
  const signature: Stroke[] = [];
  let points = 0;
  for (const stroke of rawSignature) {
    if (!Array.isArray(stroke) || stroke.length < 2 || stroke.length % 2 !== 0)
      return fail("That drawing is damaged.");
    points += stroke.length / 2;
    if (points > LIMITS.points)
      return fail(
        "That drawing is too detailed. Try clearing it and drawing again.",
      );
    const clean: number[] = [];
    for (let i = 0; i < stroke.length; i += 2) {
      const x: unknown = stroke[i];
      const y: unknown = stroke[i + 1];
      if (
        !inRange(x, 0, SIGNATURE_BOX.width) ||
        !inRange(y, 0, SIGNATURE_BOX.height)
      )
        return fail("That drawing is damaged.");
      clean.push(Math.round(x), Math.round(y));
    }
    signature.push(clean);
  }

  const rawStickers = input.stickers ?? [];
  if (!Array.isArray(rawStickers) || rawStickers.length > LIMITS.stickers) {
    return fail(`A page holds up to ${LIMITS.stickers} stickers.`);
  }
  const stickers: PlacedSticker[] = [];
  for (const sticker of rawStickers) {
    if (
      !isRecord(sticker) ||
      typeof sticker.id !== "string" ||
      !STICKER_ID.test(sticker.id) ||
      !inRange(sticker.x, 0, PAGE_UNITS) ||
      !inRange(sticker.y, 0, PAGE_UNITS) ||
      !inRange(sticker.tilt, -LIMITS.tilt, LIMITS.tilt)
    ) {
      return fail("One of the stickers is damaged.");
    }
    const size = sizeAndLayer(sticker);
    if (!size) return fail("One of the stickers is damaged.");
    stickers.push({
      id: sticker.id,
      x: Math.round(sticker.x),
      y: Math.round(sticker.y),
      tilt: Math.round(sticker.tilt),
      ...size,
    });
  }

  // Pages saved before snowflakes existed have none.
  const rawSnowflakes = input.snowflakes ?? [];
  if (!Array.isArray(rawSnowflakes) || rawSnowflakes.length > LIMITS.snowflakes) {
    return fail(`A page holds up to ${LIMITS.snowflakes} snowflakes.`);
  }
  const snowflakes: PlacedSnowflake[] = [];
  for (const snowflake of rawSnowflakes) {
    if (
      !isRecord(snowflake) ||
      !Array.isArray(snowflake.cuts) ||
      snowflake.cuts.length > LIMITS.snowflakeCuts ||
      !snowflake.cuts.every((d): d is string => typeof d === "string" && CUT_PATH.test(d)) ||
      !inRange(snowflake.x, 0, PAGE_UNITS) ||
      !inRange(snowflake.y, 0, PAGE_UNITS) ||
      !inRange(snowflake.tilt, -LIMITS.tilt, LIMITS.tilt)
    ) {
      return fail("One of the snowflakes is damaged.");
    }
    if (snowflake.cuts.join("").length > LIMITS.snowflakePath) {
      return fail("One of the snowflakes is too detailed for the guestbook.");
    }
    const size = sizeAndLayer(snowflake);
    if (!size) return fail("One of the snowflakes is damaged.");
    snowflakes.push({
      cuts: [...snowflake.cuts],
      x: Math.round(snowflake.x),
      y: Math.round(snowflake.y),
      tilt: Math.round(snowflake.tilt),
      ...size,
    });
  }

  return { ok: true, value: { name, message, signature, stickers, snowflakes } };
}
