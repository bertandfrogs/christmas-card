import cookieGingerbread from "../assets/stickers/cookies/gingerbread_man1.svg";
import cookieStar from "../assets/stickers/cookies/star1.svg";
import cookieTree from "../assets/stickers/cookies/tree1.svg";
import holly from "../assets/stickers/christmas/holly.svg";
import present from "../assets/stickers/christmas/present.svg";
import feather from "../assets/stickers/feather.svg";
import binoculars from "../assets/stickers/gallery/binoculars.svg";
import blackbird from "../assets/stickers/gallery/blackbird.svg";
import grebe from "../assets/stickers/gallery/grebe.svg";
import lego from "../assets/stickers/gallery/lego.svg";
import lights from "../assets/stickers/gallery/lights.svg";
import mushroom from "../assets/stickers/gallery/mushroom.svg";
import oreo from "../assets/stickers/gallery/oreo.svg";
import owl from "../assets/stickers/gallery/owl.svg";
import pride from "../assets/stickers/gallery/pride.svg";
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
  {
    id: "lights",
    name: "Christmas lights",
    art: lights,
    section: "selfies",
    hints: ["PLACEHOLDER riddle.", "PLACEHOLDER: behind the family selfie."],
  },
  {
    id: "lego",
    name: "Lego brick",
    art: lego,
    section: "selfies",
    hints: ["PLACEHOLDER riddle.", "PLACEHOLDER: behind a Lego photo."],
  },
  {
    id: "pride",
    name: "Pride flag",
    art: pride,
    section: "selfies",
    hints: [
      "PLACEHOLDER riddle.",
      "PLACEHOLDER: behind the Pride festival selfie.",
    ],
  },
  {
    id: "mushroom",
    name: "Mushroom",
    art: mushroom,
    section: "selfies",
    hints: [
      "PLACEHOLDER riddle.",
      "PLACEHOLDER: behind the big mushroom photo.",
    ],
  },
  {
    id: "binoculars",
    name: "Binoculars",
    art: binoculars,
    section: "selfies",
    hints: [
      "PLACEHOLDER riddle.",
      "PLACEHOLDER: behind the Cape Cod seabirding photo.",
    ],
  },
  {
    id: "oreo",
    name: "Oreo",
    art: oreo,
    section: "misc",
    hints: ["A tasty treat.", "PLACEHOLDER: where this one hides."],
  },
  {
    id: "owl",
    name: "Owl",
    art: owl,
    section: "birds",
    hints: ["Who?", "PLACEHOLDER: behind the great horned owl photo."],
  },
  {
    id: "blackbird",
    name: "Red-winged blackbird",
    art: blackbird,
    section: "birds",
    hints: [
      "The loudest bird.",
      "PLACEHOLDER: behind the red-winged blackbird photo.",
    ],
  },
  {
    id: "grebe",
    name: "Grebe",
    art: grebe,
    section: "birds",
    hints: [
      "Rhymes with sneeb.",
      "PLACEHOLDER: behind the western grebes photo.",
    ],
  },
  {
    id: "holly",
    name: "Holly",
    art: holly,
    section: "card",
    hints: ["Yowch! prickly!", "Peel the holly off the top right corner of the Christmas card."],
  },
  {
    id: "present",
    name: "Present",
    art: present,
    section: "misc",
    hints: ["PLACEHOLDER riddle.", "PLACEHOLDER: where this one hides."],
  },
  // The cookie stickers sit among the other cookies on the Cookies page (src/pages/Cookies.tsx).
  // Sarah's cookie drawings already have their own white edge, so they skip the die-cut border.
  {
    id: "cookie-gingerbread",
    name: "Gingerbread man",
    art: cookieGingerbread,
    section: "secret",
    hints: [
      "This site uses cookies. Have you read the policy?",
      "Open Cookies at the bottom of the page and tap the gingerbread men.",
    ],
    dieCut: false,
  },
  {
    id: "cookie-star",
    name: "Star cookie",
    art: cookieStar,
    section: "secret",
    hints: [
      "Some cookies are stickier than others.",
      "Open Cookies at the bottom of the page and tap the star cookies.",
    ],
    dieCut: false,
  },
  {
    id: "cookie-tree",
    name: "Tree cookie",
    art: cookieTree,
    section: "secret",
    hints: [
      "One tree on the tray cannot be eaten.",
      "Open Cookies at the bottom of the page and tap the tree cookies.",
    ],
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
