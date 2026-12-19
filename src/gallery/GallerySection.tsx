import { useState } from "react";
import type { Gallery, Post } from "../data/galleries";
import styles from "./Gallery.module.css";
import Lightbox from "./Lightbox";
import PostCard from "./PostCard";

export default function GallerySection({ gallery }: { gallery: Gallery }) {
  const [open, setOpen] = useState<Post | null>(null);
  const titleId = `${gallery.id}-title`;

  return (
    <section
      id={gallery.id}
      className={`${styles.section} ${styles[gallery.id]}`}
      aria-labelledby={titleId}
    >
      <header className={styles.header}>
        <h2 id={titleId}>{gallery.title}</h2>
      </header>
      <div className={styles.board}>
        {gallery.posts.map((post, index) => (
          <PostCard
            key={post.id}
            post={post}
            index={index}
            onOpen={() => setOpen(post)}
          />
        ))}
      </div>
      <Lightbox post={open} onClose={() => setOpen(null)} />
    </section>
  );
}
