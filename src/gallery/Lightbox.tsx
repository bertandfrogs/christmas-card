import { useEffect, useRef, type CSSProperties } from "react";
import type { Post } from "../data/galleries";
import Caption from "./Caption";
import styles from "./Gallery.module.css";
import Photo from "./Photo";

/** The larger view of one post. Pass null to close it. */
export default function Lightbox({ post, onClose }: { post: Post | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (post && !dialog.open) dialog.showModal();
    if (!post && dialog.open) dialog.close();
  }, [post]);

  return (
    <dialog
      ref={ref}
      className={styles.lightbox}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {post && (
        <figure className={styles.large} style={{ "--aspect": post.aspect } as CSSProperties}>
          <Photo post={post} eager />
          <Caption post={post} />
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            ×
          </button>
        </figure>
      )}
    </dialog>
  );
}
