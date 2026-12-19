import feather from "../assets/stickers/feather.svg";
import heart from "../assets/stickers/heart.svg";
import seal from "../assets/stickers/seal.svg";
import star from "../assets/stickers/star.svg";

/** Where a sticker lives. The sticker book groups by this. */
export type StickerSection = "card" | "selfies" | "birds" | "misc" | "secret";

export type StickerDef = {
  /** Stable id. It is saved in visitors' browsers, so do not rename after launch. */
  id: string;
  name: string;
  /** Transparent image (SVG, PNG or WebP). */
  art: string;
  section: StickerSection;
  /** Shown in the sticker book for a missing sticker: a riddle first, then a plain answer. */
  hints: [riddle: string, plain: string];
  /** Set false for art that should not get the white die-cut border (the wax seal). */
  dieCut?: boolean;
};

export const SECTION_TITLES: Record<StickerSection, string> = {
  card: "The card",
  selfies: "Selfies",
  birds: "Birds",
  misc: "Odds & ends",
  secret: "Secret",
};

/**
 * Every sticker on the site. To add one: put the art in src/assets/stickers,
 * add an entry here, then reference its id from a post in src/data/galleries.ts.
 */
export const STICKERS = [
  {
    id: "seal",
    name: "Wax seal",
    art: seal,
    section: "card",
    hints: ["It holds the card shut.", "Peel the seal off the envelope."],
    dieCut: false,
  },
  {
    id: "heart",
    name: "Heart",
    art: heart,
    section: "selfies",
    hints: ["PLACEHOLDER riddle.", "Behind the second selfie."],
  },
  {
    id: "feather",
    name: "Feather",
    art: feather,
    section: "birds",
    hints: ["PLACEHOLDER riddle.", "Behind the first bird photo."],
  },
  {
    id: "star",
    name: "Star",
    art: star,
    section: "misc",
    hints: ["PLACEHOLDER riddle.", "Behind the third photo in Odds & ends."],
  },
] as const satisfies readonly StickerDef[];

export type StickerId = (typeof STICKERS)[number]["id"];

/** The sticker that seals the envelope. Finding it is what opens the card. */
export const SEAL_ID: StickerId = "seal";

const BY_ID = new Map<string, StickerDef>(STICKERS.map((s) => [s.id, s]));

export function getSticker(id: StickerId): StickerDef {
  return BY_ID.get(id)!;
}

export function isStickerId(id: unknown): id is StickerId {
  return typeof id === "string" && BY_ID.has(id);
}
