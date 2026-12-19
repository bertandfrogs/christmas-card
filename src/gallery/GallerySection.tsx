import { useState } from "react";
import type { Gallery, Post } from "../data/galleries";
import styles from "./Gallery.module.css";
import Lightbox from "./Lightbox";
import PostCard from "./PostCard";

/** A stretch of the gallery that is laid out together: loose posts, or one titled group. */
type Stretch = { title?: string; posts: Post[]; firstIndex: number };

/** Splits a gallery into stretches: each titled group on its own, and the loose posts between groups. */
function stretches(gallery: Gallery): Stretch[] {
  const result: Stretch[] = [];
  let count = 0;
  for (const item of gallery.posts) {
    if ("posts" in item) {
      result.push({ title: item.title, posts: item.posts, firstIndex: count });
      count += item.posts.length;
      continue;
    }
    const last = result.at(-1);
    if (last && !last.title) last.posts.push(item);
    else result.push({ posts: [item], firstIndex: count });
    count += 1;
  }
  return result;
}

export default function GallerySection({ gallery }: { gallery: Gallery }) {
  const [open, setOpen] = useState<Post | null>(null);
  const titleId = `${gallery.id}-title`;

  const board = ({ posts, firstIndex }: Stretch) => (
    <div className={styles.board}>
      {posts.map((post, index) => (
        <PostCard
          key={post.id}
          post={post}
          // Counted across the whole gallery, so the tilt pattern carries on through a group.
          index={firstIndex + index}
          onOpen={() => setOpen(post)}
        />
      ))}
    </div>
  );

  return (
    <section
      id={gallery.id}
      className={`${styles.section} ${styles[gallery.id]}`}
      aria-labelledby={titleId}
    >
      <header className={styles.header}>
        <h2 id={titleId}>{gallery.title}</h2>
      </header>
      {stretches(gallery).map((stretch) =>
        stretch.title ? (
          <section
            key={stretch.firstIndex}
            className={styles.group}
            aria-label={stretch.title}
          >
            <h3 className={styles.groupTitle}>{stretch.title}</h3>
            {board(stretch)}
          </section>
        ) : (
          <div key={stretch.firstIndex}>{board(stretch)}</div>
        ),
      )}
      <Lightbox post={open} onClose={() => setOpen(null)} />
    </section>
  );
}
