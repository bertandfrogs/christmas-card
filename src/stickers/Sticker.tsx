import { useEffect, useRef, useState, type CSSProperties } from "react";
import { getSticker, type StickerId } from "../data/stickers";
import { useStickers } from "./context";
import { flyToBook } from "./fly";
import styles from "./Sticker.module.css";
import StickerArt from "./StickerArt";

type Props = {
  id: StickerId;
  /** Any CSS length, or a number of pixels. */
  size?: number | string;
  /** Resting rotation in degrees. */
  tilt?: number;
  className?: string;
  /** Extra inline styles, e.g. a position or opacity. */
  style?: CSSProperties;
  onPeelStart?: () => void;
  /** Set true to peel it without a tap, for copies of one sticker that should all leave together. */
  peelNow?: boolean;
};

/** A sticker hidden on the page. Tap it to peel it off into the sticker book. */
export default function Sticker({ id, size = 64, tilt = 0, className = "", style: extraStyle, onPeelStart, peelNow = false }: Props) {
  const { has, collect } = useStickers();
  const [peeling, setPeeling] = useState(false);
  const artRef = useRef<HTMLImageElement>(null);

  const peel = () => {
    const art = artRef.current;
    if (peeling || !art) return;
    setPeeling(true);
    onPeelStart?.();
    void flyToBook(art, tilt).then(() => {
      collect(id);
      setPeeling(false);
    });
  };

  // Peeled from outside. The check inside peel() makes this do nothing for a sticker already on its way.
  const peelRef = useRef(peel);
  useEffect(() => {
    peelRef.current = peel;
  });
  useEffect(() => {
    if (peelNow) peelRef.current();
  }, [peelNow]);

  if (has(id) && !peeling) return null;

  const style = {
    ...extraStyle,
    "--size": typeof size === "number" ? `${size}px` : size,
    "--tilt": `${tilt}deg`,
  } as CSSProperties;

  return (
    <button
      type="button"
      className={`${styles.sticker} ${peeling ? styles.peeling : ""} ${className}`}
      style={style}
      onClick={peel}
      aria-label={`Peel off the ${getSticker(id).name} sticker`}
    >
      <StickerArt id={id} ref={artRef} />
    </button>
  );
}
