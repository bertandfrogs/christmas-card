import type { Post } from "../data/galleries";
import styles from "./Gallery.module.css";

export default function Caption({ post }: { post: Post }) {
  return (
    <figcaption className={styles.captionBlock}>
      {post.species && <span className={styles.species}>{post.species}</span>}
      {post.caption && <span className={styles.caption}>{post.caption}</span>}
      {post.meta && <span className={styles.meta}>{post.meta}</span>}
    </figcaption>
  );
}
