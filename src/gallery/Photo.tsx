import type { Post } from "../data/galleries";
import { getPhoto } from "../data/photos";
import styles from "./Gallery.module.css";

/** A post's image, or a striped placeholder block when the post has no photo yet. */
export default function Photo({ post, large = false }: { post: Post; large?: boolean }) {
  const photo = getPhoto(post.photo);
  if (!photo) {
    return (
      <div className={`${styles.photo} ${styles.placeholder}`} role="img" aria-label="Photo placeholder">
        <span>photo</span>
      </div>
    );
  }
  return (
    <img
      className={styles.photo}
      src={large ? photo.large : photo.small}
      alt={post.alt}
      loading={large ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
