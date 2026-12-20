import { useRef, useState, type CSSProperties } from "react";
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
};

/** A sticker hidden on the page. Tap it to peel it off into the sticker book. */
export default function Sticker({ id, size = 64, tilt = 0, className = "", style: extraStyle, onPeelStart }: Props) {
  const { has, collect } = useStickers();
  const [peeling, setPeeling] = useState(false);
  const artRef = useRef<HTMLImageElement>(null);

  if (has(id) && !peeling) return null;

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
