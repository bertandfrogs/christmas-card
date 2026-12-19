import { useEffect, useState, type ReactNode } from "react";
import { SEAL_ID } from "../data/stickers";
import { useStickers } from "../stickers/context";
import Envelope from "./Envelope";

/**
 * Covers the site with the sealed envelope until the visitor has the seal sticker.
 * It applies on every route, so a shared link to any page still gets the opening.
 */
export default function EnvelopeGate({ children }: { children: ReactNode }) {
  const { has } = useStickers();
  const [opening, setOpening] = useState(false);
  const sealed = !has(SEAL_ID);
  const covered = sealed || opening;

  useEffect(() => {
    if (!covered) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [covered]);

  return (
    <>
      {covered && (
        <Envelope opening={opening} onOpenStart={() => setOpening(true)} onOpened={() => setOpening(false)} />
      )}
      <div inert={sealed && !opening}>{children}</div>
    </>
  );
}
