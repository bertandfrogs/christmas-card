import type { PageContent } from "../../shared/guestbook";
import { isStickerId } from "../data/stickers";
import StickerArt from "../stickers/StickerArt";
import { INK_STYLE, INK_VIEWBOX, inkPath } from "./Ink";
import styles from "./Guestbook.module.css";
import { stickerPosition } from "./place";
import SnowflakeArt from "./SnowflakeArt";

type Props = {
  page: PageContent;
  /** Printed at the foot of the page. */
  number?: number;
};

/** A signed guestbook page, for reading. */
export default function PageView({ page, number }: Props) {
  return (
    <article className={styles.sheet} aria-label={`Page from ${page.name}`}>
      <p className={`${styles.message} ${styles.lines}`}>{page.message}</p>
      <p className={styles.name}>{page.name}</p>
      {page.signature.length > 0 && (
        <svg className={styles.ink} viewBox={INK_VIEWBOX} role="img" aria-label={`${page.name}'s signature`}>
          <path d={inkPath(page.signature)} {...INK_STYLE} />
        </svg>
      )}
      {number !== undefined && <span className={styles.pageNumber}>{number}</span>}
      {/* What covers what is set by each one's layer, not by the order here. */}
      {page.snowflakes.map((snowflake, i) => (
        <span key={i} className={`${styles.placed} ${styles.flake}`} style={stickerPosition("snowflakes", i, snowflake)}>
          <SnowflakeArt cuts={snowflake.cuts} />
        </span>
      ))}
      {/* A sticker this version of the site does not know is left out. */}
      {page.stickers.map(
        (sticker, i) =>
          isStickerId(sticker.id) && (
            <span key={i} className={styles.placed} style={stickerPosition("stickers", i, sticker)}>
              <StickerArt id={sticker.id} />
            </span>
          ),
      )}
    </article>
  );
}
