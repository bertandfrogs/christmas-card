import { getSticker, type StickerId } from "../data/stickers";
import styles from "./Sticker.module.css";

type Props = {
  id: StickerId;
  /** Shows only the outline, for a sticker that has not been found. */
  silhouette?: boolean;
  ref?: React.Ref<HTMLImageElement>;
};

/** The sticker picture on its own: not clickable. */
export default function StickerArt({ id, silhouette = false, ref }: Props) {
  const look = silhouette ? styles.silhouette : styles.dieCut;
  return <img ref={ref} className={`${styles.art} ${look}`} src={getSticker(id).art} alt="" draggable={false} />;
}
