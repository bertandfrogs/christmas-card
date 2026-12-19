import type { Post } from "../data/galleries";
import styles from "./Gallery.module.css";

/** A post's image, or a striped placeholder block when the post has no image yet. */
export default function Photo({ post, eager = false }: { post: Post; eager?: boolean }) {
  if (!post.src) {
    return (
      <div className={`${styles.photo} ${styles.placeholder}`} role="img" aria-label="Photo placeholder">
        <span>photo</span>
      </div>
    );
  }
  return <img className={styles.photo} src={post.src} alt={post.alt} loading={eager ? "eager" : "lazy"} decoding="async" />;
}
