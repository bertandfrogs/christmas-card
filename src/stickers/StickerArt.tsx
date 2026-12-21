import { getSticker, type StickerDef, type StickerId } from "../data/stickers";
import styles from "./Sticker.module.css";

type Props = {
  id: StickerId;
  /** Shows only the outline, for a sticker that has not been found. */
  silhouette?: boolean;
  ref?: React.Ref<HTMLImageElement>;
};

/** The sticker picture on its own: not clickable. */
export default function StickerArt({ id, silhouette = false, ref }: Props) {
  const def: StickerDef = getSticker(id);
  const look = silhouette ? styles.silhouette : def.dieCut === false ? styles.plain : styles.dieCut;
  return <img ref={ref} className={`${styles.art} ${look}`} src={def.art} alt="" draggable={false} />;
}
