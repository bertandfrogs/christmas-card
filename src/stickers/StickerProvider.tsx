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
      collect: (id) => setFound((prev) => (prev.has(id) ? prev : new Set(prev).add(id))),
      reset: () => setFound(new Set()),
    }),
    [found],
  );

  return <StickerContext value={state}>{children}</StickerContext>;
}
