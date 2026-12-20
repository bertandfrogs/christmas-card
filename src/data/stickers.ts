import cookieGingerbread from "../assets/stickers/cookies/gingerbread_man1.svg";
import cookieStar from "../assets/stickers/cookies/star1.svg";
import cookieTree from "../assets/stickers/cookies/tree1.svg";
import feather from "../assets/stickers/feather.svg";
import heart from "../assets/stickers/heart.svg";
import seal from "../assets/stickers/seal.svg";
import star from "../assets/stickers/star.svg";

/** Where a sticker hides. */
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
  // The cookie stickers sit among the other cookies on the Cookies page (src/pages/Cookies.tsx).
  // Sarah's cookie drawings already have their own white edge, so they skip the die-cut border.
  {
    id: "cookie-gingerbread",
    name: "Gingerbread man",
    art: cookieGingerbread,
    section: "secret",
    hints: ["This site uses cookies. Have you read the policy?", "Open Cookies at the bottom of the page and tap the gingerbread men."],
    dieCut: false,
  },
  {
    id: "cookie-star",
    name: "Star cookie",
    art: cookieStar,
    section: "secret",
    hints: ["Some cookies are stickier than others.", "Open Cookies at the bottom of the page and tap the star cookies."],
    dieCut: false,
  },
  {
    id: "cookie-tree",
    name: "Tree cookie",
    art: cookieTree,
    section: "secret",
    hints: ["One tree on the tray cannot be eaten.", "Open Cookies at the bottom of the page and tap the tree cookies."],
    dieCut: false,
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
