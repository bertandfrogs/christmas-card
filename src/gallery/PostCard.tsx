import type { CSSProperties } from "react";
import type { Post } from "../data/galleries";
import { postAspect } from "../data/photos";
import Sticker from "../stickers/Sticker";
import Caption from "./Caption";
import styles from "./Gallery.module.css";
import Photo from "./Photo";

// Each print sits slightly crooked. The pattern repeats, so the layout never changes between visits.
const TILTS = [-2.5, 1.5, -1, 2.5, -1.75, 1];

type Props = { post: Post; index: number; onOpen: () => void };

/** One photo taped to the scrapbook page, with any sticker tucked behind a corner. */
export default function PostCard({ post, index, onOpen }: Props) {
  const tilt = TILTS[index % TILTS.length];
  const aspect = postAspect(post);
  const shape = aspect > 1.1 ? styles.landscape : aspect < 0.9 ? styles.portrait : styles.square;
  const style = { "--tilt": `${tilt}deg`, "--aspect": aspect } as CSSProperties;

  return (
    <div className={`${styles.post} ${shape}`} style={style}>
      {post.sticker && (
        <Sticker
          id={post.sticker.id}
          size={76}
          tilt={-tilt * 6}
          className={`${styles.peek} ${styles[post.sticker.corner]}`}
        />
      )}
      <figure className={styles.print}>
        <span className={styles.tape} aria-hidden="true" />
        <button type="button" className={styles.open} onClick={onOpen} aria-label={`View larger: ${post.alt}`}>
          <Photo post={post} />
        </button>
        <Caption post={post} />
      </figure>
    </div>
  );
}
