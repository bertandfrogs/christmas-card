import cookieGingerbread from "../assets/stickers/cookies/gingerbread_man1.svg";
import cookieStar from "../assets/stickers/cookies/star1.svg";
import cookieTree from "../assets/stickers/cookies/tree1.svg";
import holly from "../assets/stickers/christmas/holly.svg";
import letterM from "../assets/stickers/christmas/letter_m.svg";
import present from "../assets/stickers/christmas/present.svg";
import binoculars from "../assets/stickers/gallery/binoculars.svg";
import blackbird from "../assets/stickers/gallery/blackbird.svg";
import empireState from "../assets/stickers/gallery/empire_state_building.svg";
import grebe from "../assets/stickers/gallery/grebe.svg";
import lego from "../assets/stickers/gallery/lego.svg";
import lights from "../assets/stickers/gallery/lights.svg";
import microphone from "../assets/stickers/gallery/microphone.svg";
import mushroom from "../assets/stickers/gallery/mushroom.svg";
import oreo from "../assets/stickers/gallery/oreo.svg";
import owl from "../assets/stickers/gallery/owl.svg";
import pride from "../assets/stickers/gallery/pride.svg";
import soccerBall from "../assets/stickers/gallery/soccer_ball.svg";
import heart from "../assets/stickers/heart.svg";
import seal from "../assets/stickers/seal.svg";
import santaHat from "../assets/stickers/gallery/santa_hat.svg";
import skis from "../assets/stickers/gallery/skis.svg";
import redhead from "../assets/stickers/gallery/redhead.svg";
import snowflake from "../assets/stickers/christmas/snowflake.svg";
import candyCane from "../assets/stickers/gallery/candy_cane.svg";
import cat from "../assets/stickers/gallery/cat.svg";
import musicNote from "../assets/stickers/gallery/music_note.svg";
import flower from "../assets/stickers/gallery/flower.svg";
import boat from "../assets/stickers/gallery/boat.svg";
import toby from "../assets/stickers/gallery/toby.svg";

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
  /** Set false to leave off the white die-cut border. Only the wax seal does: wax has no paper edge. */
  dieCut?: false;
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
    hints: ["It holds the card shut (how are you seeing this hint??)", "Peel the seal off the envelope"],
    dieCut: false,
  },
  {
    id: "heart",
    name: "Heart",
    art: heart,
    section: "selfies",
    hints: ["Date night?", "On the LEGO kingfisher Valentine's Day selfie"],
  },
  {
    id: "lights",
    name: "Christmas lights",
    art: lights,
    section: "selfies",
    hints: ["Christmas lights or gamer lights?", "Behind the desk setup photo"],
  },
  {
    id: "lego",
    name: "LEGO brick",
    art: lego,
    section: "selfies",
    hints: ["Brick by brick", "In the Legoland photo"],
  },
  {
    id: "pride",
    name: "Pride flag",
    art: pride,
    section: "selfies",
    hints: [
      "A flag of some kind",
      "Hiding in the Pride festival selfie",
    ],
  },
  {
    id: "mushroom",
    name: "Mushroom",
    art: mushroom,
    section: "selfies",
    hints: [
      "There wasn't Much-Room for this one!",
      "Behind the big mushroom photo",
    ],
  },
  {
    id: "binoculars",
    name: "Binoculars",
    art: binoculars,
    section: "selfies",
    hints: [
      "You should be able to spot from afar with this one",
      "Behind the Cape Cod seabirding photo",
    ],
  },
  {
    id: "microphone",
    name: "Microphone",
    art: microphone,
    section: "selfies",
    hints: ["Testing, testing, one two three", "Behind the photo of Sarah running the wedding audio"],
  },
  {
    id: "empire-state",
    name: "Empire State Building",
    art: empireState,
    section: "selfies",
    hints: ["The tallest thing in the scrapbook", "On the skyline in the photo of the view south of Manhattan"],
  },
  {
    id: "boat",
    name: "Boat",
    art: boat,
    section: "selfies",
    hints: ["This lets you travel over water", "On the ferry boat picture"],
  },
  {
    id: "soccer-ball",
    name: "Soccer ball",
    art: soccerBall,
    section: "misc",
    hints: ["Goooooal!", "Behind the LEGO flags for the World Cup Final"],
  },
  {
    id: "oreo",
    name: "Oreo",
    art: oreo,
    section: "misc",
    hints: ["A tasty treat", "Behind the D&D snacks"],
  },
  {
    id: "owl",
    name: "Owl",
    art: owl,
    section: "birds",
    hints: ["Who?", "Behind the great horned owl photo"],
  },
  {
    id: "blackbird",
    name: "Red-winged blackbird",
    art: blackbird,
    section: "birds",
    hints: [
      "The loudest bird",
      "Pretending to be the blackbird in the photo",
    ],
  },
  {
    id: "grebe",
    name: "Grebe",
    art: grebe,
    section: "birds",
    hints: [
      "Rhymes with sneeb",
      "Pretending to be a grebe in the photo",
    ],
  },
  {
    id: "redhead",
    name: "Redhead",
    art: redhead,
    section: "birds",
    hints: ["You wouldn't steal a duck...", "On the redhead ducks photo"],
  },
  {
    id: "flower",
    name: "Daisy",
    art: flower,
    section: "birds",
    hints: ["Being eaten by a little guy", "On the chickadee photo"],
  },
  {
    id: "skis",
    name: "Skis",
    art: skis,
    section: "selfies",
    hints: ["Brrr. Brrrr!", "Next to the skiing pictures"],
  },
  {
    id: "holly",
    name: "Holly",
    art: holly,
    section: "card",
    hints: ["Yowch! prickly!", "Peel the holly off the top right corner of the Christmas card"],
  },
  {
    // The m in "Merry Christmas!" on the card. It looks like any other letter until it is peeled.
    id: "letter-m",
    name: "The letter M",
    art: letterM,
    section: "card",
    hints: ["Soething is issing fro Christas", "Peel the m out of Christmas at the top of the card"],
  },
  {
    id: "present",
    name: "Present",
    art: present,
    section: "misc",
    hints: ["That's a wrap!", "Happy birthday to Sarah!"],
  },
  {
    id: "snowflake",
    name: "Snowflake",
    art: snowflake,
    section: "misc",
    hints: ["They say each one is unique.", "Make a paper snowflake"],
  },
  {
    id: "cat",
    name: "Cat",
    art: cat,
    section: "selfies",
    hints: [
      "A furry friend in a family picture",
      "In the photo with Andy and Christine",
    ],
  },
  {
    id: "music-note",
    name: "Music Note",
    art: musicNote,
    section: "selfies",
    hints: [
      "Music to my eyes?",
      "Behind the picture of us watching the Skyridge Marching Band",
    ],
  },
  {
    id: "toby",
    name: "Toby",
    art: toby,
    section: "selfies",
    hints: ["He's the stinkiest Smalley", "Toby"],
  },
  {
    id: "candy-cane",
    name: "Candy cane",
    art: candyCane,
    section: "secret",
    hints: [
      "Hooked on finding out who made this?",
      "Next to the title on the About page",
    ],
  },
  // The cookie stickers sit among the other cookies on the Cookies page (src/pages/Cookies.tsx).
  {
    id: "cookie-gingerbread",
    name: "Gingerbread man",
    art: cookieGingerbread,
    section: "secret",
    hints: [
      "This site uses cookies. Have you read the policy?",
      "Open Cookies at the bottom of the page and tap the gingerbread men",
    ],
  },
  {
    id: "cookie-star",
    name: "Star cookie",
    art: cookieStar,
    section: "secret",
    hints: [
      "Some cookies are stickier than others",
      "Open Cookies at the bottom of the page and tap the star cookies",
    ],
  },
  {
    id: "cookie-tree",
    name: "Tree cookie",
    art: cookieTree,
    section: "secret",
    hints: [
      "One tree on the tray cannot be eaten",
      "Open Cookies at the bottom of the page and tap the tree cookies",
    ],
  },
  // The prize for finding all the others. Only then does it appear, on both heads in the photo
  // stacked with the note (src/pages/CoverStack.tsx).
  {
    id: "santa-hat",
    name: "Santa hat",
    art: santaHat,
    section: "secret",
    hints: [
      "Hats off to whoever finds all the others first",
      "Find every other sticker, then look at the photo stacked with the note at the top of the card",
    ],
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
