// Looks up the photos that `npm run photos` wrote to src/assets/photos (see scripts/photos.mjs).

import type { Post } from "./galleries";

type Size = { width: number; height: number };

const urls = import.meta.glob<string>("../assets/photos/**/*.webp", { eager: true, query: "?url", import: "default" });
// A glob rather than a plain import, so the site still builds before the first photo has been processed.
const indexFiles = import.meta.glob<Record<string, Size>>("../assets/photos/index.json", { eager: true, import: "default" });
const sizes = Object.values(indexFiles)[0] ?? {};

const FOLDER = "../assets/photos/";

export type PhotoFiles = {
  /** For the scrapbook page. */
  small: string;
  /** For the larger view. */
  large: string;
  /** Width / height. */
  aspect: number;
};

/** Finds a processed photo by name, for example "birds/great-blue-heron". */
export function getPhoto(name: string | undefined): PhotoFiles | undefined {
  if (!name) return undefined;
  const small = urls[`${FOLDER}${name}.webp`];
  const large = urls[`${FOLDER}${name}.large.webp`];
  const size = sizes[name];
  if (!small || !large || !size) {
    if (import.meta.env.DEV) console.warn(`No processed photo named "${name}". Run: npm run photos`);
    return undefined;
  }
  return { small, large, aspect: size.width / size.height };
}

/** Width / height of a post's picture: the real photo's shape, or the placeholder's. */
export function postAspect(post: Post): number {
  return getPhoto(post.photo)?.aspect ?? post.aspect ?? 1;
}
