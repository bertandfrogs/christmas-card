import type { CSSProperties } from "react";
import { PAGE_UNITS, type PlacedSticker } from "../../shared/guestbook";

/** Where a placed sticker sits on the page. Used by both the page and the editor. */
export function stickerPosition(sticker: PlacedSticker): CSSProperties {
  return {
    left: `${(sticker.x / PAGE_UNITS) * 100}%`,
    top: `${(sticker.y / PAGE_UNITS) * 100}%`,
    rotate: `${sticker.tilt}deg`,
  };
}
