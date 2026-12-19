import { createContext, useContext } from "react";
import type { StickerId } from "../data/stickers";

export type StickerState = {
  found: ReadonlySet<StickerId>;
  has: (id: StickerId) => boolean;
  collect: (id: StickerId) => void;
  /** Empties the sticker book, which also re-seals the envelope. */
  reset: () => void;
};

export const StickerContext = createContext<StickerState | null>(null);

export function useStickers(): StickerState {
  const state = useContext(StickerContext);
  if (!state) throw new Error("useStickers must be used inside <StickerProvider>");
  return state;
}
