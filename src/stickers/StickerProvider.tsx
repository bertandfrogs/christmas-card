import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { StickerId } from "../data/stickers";
import { StickerContext, type StickerState } from "./context";
import { loadFound, saveFound, STORAGE_KEY } from "./storage";

export default function StickerProvider({ children }: { children: ReactNode }) {
  const [found, setFound] = useState<ReadonlySet<StickerId>>(loadFound);

  useEffect(() => {
    saveFound(found);
  }, [found]);

  // Keep several tabs of the same browser in step.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) setFound(loadFound());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const state = useMemo<StickerState>(
    () => ({
      found,
      has: (id) => found.has(id),
      collect: (id) =>
        setFound((prev) => (prev.has(id) ? prev : new Set(prev).add(id))),
      reset: () => setFound(new Set()),
    }),
    [found],
  );

  return (
    <StickerContext value={state}>
      <DieCutFilter />
      {children}
    </StickerContext>
  );
}

/**
 * The white die-cut border, referenced from Sticker.module.css. Blurring the
 * sticker's shape and then cutting it off sharply at a low alpha grows it by
 * the same amount in every direction, so curves and corners stay smooth
 * (stacked offset drop-shadows leave notches on diagonals).
 */
function DieCutFilter() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      style={{ position: "absolute" }}
    >
      <filter
        id="sticker-die-cut"
        x="-20%"
        y="-20%"
        width="140%"
        height="140%"
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="blurred" />
        <feComponentTransfer in="blurred" result="shape">
          <feFuncA type="linear" slope="40" intercept="0" />
        </feComponentTransfer>
        <feFlood floodColor="#fff" />
        <feComposite in2="shape" operator="in" result="border" />
        <feMerge>
          <feMergeNode in="border" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </svg>
  );
}
