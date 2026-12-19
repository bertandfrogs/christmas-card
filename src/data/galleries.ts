import type { StickerId } from "./stickers";

export type GalleryId = "selfies" | "birds" | "misc";

export type Post = {
  id: string;
  /** Image URL. Leave out to show a placeholder block. */
  src?: string;
  /** Describes the photo for screen readers. */
  alt: string;
  /** Handwritten line under the photo. */
  caption: string;
  /** Width / height. Used to size the print before the image loads. */
  aspect: number;
  /** Small print under the caption, e.g. "March" or "Bear Lake · July". */
  meta?: string;
  /** Birds: species name, shown as a field-guide label. */
  species?: string;
  /** A sticker tucked behind this photo. */
  sticker?: { id: StickerId; corner: "tl" | "tr" | "bl" | "br" };
};

export type Gallery = {
  id: GalleryId;
  title: string;
  intro: string;
  posts: Post[];
};

const LANDSCAPE = 4 / 3;
const PORTRAIT = 3 / 4;
const SQUARE = 1;

// PLACEHOLDER content throughout: replace posts with real photos and captions.
export const GALLERIES: Gallery[] = [
  {
    id: "selfies",
    title: "Selfies",
    intro: "PLACEHOLDER: one line introducing the selfies.",
    posts: [
      {
        id: "selfie-1",
        alt: "Placeholder",
        caption: "Caption goes here",
        aspect: PORTRAIT,
        meta: "Month",
      },
      {
        id: "selfie-2",
        alt: "Placeholder",
        caption: "Caption goes here",
        aspect: SQUARE,
        meta: "Month",
        sticker: { id: "heart", corner: "tr" },
      },
      {
        id: "selfie-3",
        alt: "Placeholder",
        caption: "Caption goes here",
        aspect: LANDSCAPE,
        meta: "Month",
      },
      {
        id: "selfie-4",
        alt: "Placeholder",
        caption: "Caption goes here",
        aspect: PORTRAIT,
        meta: "Month",
      },
      {
        id: "selfie-5",
        alt: "Placeholder",
        caption: "Caption goes here",
        aspect: LANDSCAPE,
        meta: "Month",
      },
      {
        id: "selfie-6",
        alt: "Placeholder",
        caption: "Caption goes here",
        aspect: SQUARE,
        meta: "Month",
      },
    ],
  },
  {
    id: "birds",
    title: "Birds",
    intro: "PLACEHOLDER: one line introducing the birds.",
    posts: [
      {
        id: "bird-1",
        alt: "Placeholder",
        species: "Species name",
        caption: "Caption goes here",
        aspect: LANDSCAPE,
        meta: "Place · Month",
        sticker: { id: "feather", corner: "bl" },
      },
      {
        id: "bird-2",
        alt: "Placeholder",
        species: "Species name",
        caption: "Caption goes here",
        aspect: SQUARE,
        meta: "Place · Month",
      },
      {
        id: "bird-3",
        alt: "Placeholder",
        species: "Species name",
        caption: "Caption goes here",
        aspect: LANDSCAPE,
        meta: "Place · Month",
      },
      {
        id: "bird-4",
        alt: "Placeholder",
        species: "Species name",
        caption: "Caption goes here",
        aspect: PORTRAIT,
        meta: "Place · Month",
      },
      {
        id: "bird-5",
        alt: "Placeholder",
        species: "Species name",
        caption: "Caption goes here",
        aspect: LANDSCAPE,
        meta: "Place · Month",
      },
      {
        id: "bird-6",
        alt: "Placeholder",
        species: "Species name",
        caption: "Caption goes here",
        aspect: SQUARE,
        meta: "Place · Month",
      },
    ],
  },
  {
    id: "misc",
    title: "Misc.",
    intro:
      "PLACEHOLDER: one line introducing projects, art and everything else.",
    posts: [
      {
        id: "misc-1",
        alt: "Placeholder",
        caption: "Caption goes here",
        aspect: SQUARE,
        meta: "Month",
      },
      {
        id: "misc-2",
        alt: "Placeholder",
        caption: "Caption goes here",
        aspect: LANDSCAPE,
        meta: "Month",
      },
      {
        id: "misc-3",
        alt: "Placeholder",
        caption: "Caption goes here",
        aspect: PORTRAIT,
        meta: "Month",
        sticker: { id: "star", corner: "br" },
      },
      {
        id: "misc-4",
        alt: "Placeholder",
        caption: "Caption goes here",
        aspect: LANDSCAPE,
        meta: "Month",
      },
      {
        id: "misc-5",
        alt: "Placeholder",
        caption: "Caption goes here",
        aspect: SQUARE,
        meta: "Month",
      },
      {
        id: "misc-6",
        alt: "Placeholder",
        caption: "Caption goes here",
        aspect: PORTRAIT,
        meta: "Month",
      },
    ],
  },
];
