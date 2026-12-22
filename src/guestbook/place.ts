import type { CSSProperties } from "react";
import { PAGE_UNITS, type PageContent, type PlacedSnowflake, type PlacedSticker } from "../../shared/guestbook";

/** The two lists of things stuck on a page. */
export type Kind = "stickers" | "snowflakes";
/** One thing stuck on the page: which list it is in, and where in that list. */
export type Placed = { kind: Kind; index: number };
type Item = Pick<PlacedSticker | PlacedSnowflake, "x" | "y" | "tilt" | "scale" | "z">;

/**
 * Which layer something is on: higher covers lower.
 * A page from before layers were kept has snowflakes under stickers, each in the order it was added.
 */
export function layerOf(kind: Kind, index: number, item: Pick<Item, "z">): number {
  return item.z ?? (kind === "snowflakes" ? index : 100 + index);
}

/** Where a placed sticker or snowflake sits on the page, and how. Used by both the page and the editor. */
export function stickerPosition(kind: Kind, index: number, item: Item): CSSProperties {
  return {
    left: `${(item.x / PAGE_UNITS) * 100}%`,
    top: `${(item.y / PAGE_UNITS) * 100}%`,
    rotate: `${item.tilt}deg`,
    scale: item.scale ?? 1,
    // From 1 up, so everything stuck on is above the writing.
    zIndex: layerOf(kind, index, item) + 1,
  };
}

/** The page's stickers and snowflakes with one of them brought to the front, and every layer numbered afresh. */
export function raised(page: Pick<PageContent, Kind>, top: Placed): Pick<PageContent, Kind> {
  const all = (["snowflakes", "stickers"] as const).flatMap((kind) =>
    page[kind].map((item, index) => ({ kind, index, layer: layerOf(kind, index, item) })),
  );
  const isTop = (entry: Placed) => entry.kind === top.kind && entry.index === top.index;
  all.sort((a, b) => Number(isTop(a)) - Number(isTop(b)) || a.layer - b.layer);
  const rank = new Map(all.map((entry, z) => [`${entry.kind} ${entry.index}`, z]));
  return {
    stickers: page.stickers.map((item, i) => ({ ...item, z: rank.get(`stickers ${i}`) })),
    snowflakes: page.snowflakes.map((item, i) => ({ ...item, z: rank.get(`snowflakes ${i}`) })),
  };
}
