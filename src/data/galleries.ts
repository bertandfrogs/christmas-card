import type { StickerId } from "./stickers";

export type GalleryId = "selfies" | "birds" | "misc";

export type Post = {
  id: string;
  /**
   * A photo processed by `npm run photos`, named by folder and file without the extension:
   * "birds/great-blue-heron". Leave out to show a placeholder block.
   */
  photo?: string;
  /** Describes the photo for screen readers. */
  alt: string;
  /** Handwritten line under the photo. Optional: a bird can stand on its species label alone. */
  caption?: string;
  /** Width / height of the placeholder block. A real photo uses its own shape. */
  aspect?: number;
  /** Small print under the caption, e.g. "March" or "Bear Lake · July". */
  meta?: string;
  /** Birds: species name, shown as a field-guide label. */
  species?: string;
  /** A sticker hidden on this post: tucked behind a corner, or stuck on the photo. */
  sticker?: PostSticker;
};

/** A sticker hidden on a post. Give it either a `corner` or an `on` position, not both. */
export type PostSticker = {
  id: StickerId;
  /** 0 to 1. Lower blends the sticker in. Defaults to 1. */
  opacity?: number;
  /** Width and height in pixels. Defaults to 76 behind a corner, 60 on the photo. */
  size?: number;
  /** Rotation in degrees. Defaults to a tilt worked out from the print's own tilt. */
  tilt?: number;
} & (
  | {
      /** Peeks out from behind this corner of the print. */
      corner: "tl" | "tr" | "bl" | "br";
      on?: never;
    }
  | {
      /** Stuck on the photo, centered here. x and y are percentages of the photo's width and height. */
      on: { x: number; y: number };
      corner?: never;
    }
);

/**
 * The headline photo. It sits in the stack with the note at the top of the scrapbook (src/pages/CoverStack.tsx),
 * not in a gallery.
 */
export const HERO: Post = {
  id: "cedar-breaks",
  photo: "selfies/cedar-breaks",
  alt: "Sarah and Spencer sitting on a stone wall above a red rock canyon at sunset.",
  caption: "Cedar Breaks canyon above Brian Head",
  meta: "July",
};

/** A titled run of posts inside a gallery, such as one trip. */
export type PostGroup = {
  title: string;
  posts: Post[];
};

export type Gallery = {
  id: GalleryId;
  title: string;
  /** Posts in display order. A group among them is shown as a sub-section with its own heading. */
  posts: (Post | PostGroup)[];
};

// Posts are in the order the photos were taken. Captions are DRAFTS made from the file names: rewrite them.
export const GALLERIES: Gallery[] = [
  {
    id: "selfies",
    title: "Selfies",
    posts: [
      {
        id: "lunch-at-adobe",
        photo: "selfies/lunch-at-adobe",
        alt: "Three people, Aaron Wilson (Spencer's dad), Spencer, and Sarah at a cafeteria table at Adobe with bowls of food.",
        caption: "New Wednesday tradition: Lunch at Adobe with Spencer's dad",
        meta: "January",
      },
      {
        id: "valentines-legos",
        photo: "selfies/valentines-legos",
        alt: "Sarah and Spencer at home behind a LEGO model of a belted kingfisher",
        caption: "LEGO kingfisher build for Valentine's Day",
        meta: "February",
        sticker: { id: "heart", on: { x: 74, y: 22 }, tilt: 20 },
      },
      {
        id: "earth-day-trash",
        photo: "selfies/earth-day-trash",
        alt: "Sarah and Spencer outdoors holding up bags of collected litter.",
        caption: "Earth Day trash pickup at Dry Creek Park",
        meta: "April",
      },
      {
        id: "hiking-selfie",
        photo: "selfies/hiking-selfie",
        alt: "Selfie of Sarah and Spencer on a brushy hillside at sunset.",
        caption: "Hiking selfie in Rock Canyon",
        meta: "June",
      },
      {
        id: "pride-festival",
        photo: "selfies/pride-festival",
        alt: "Selfie of Sarah and Spencer in sunglasses and hats under strings of rainbow flags.",
        caption: "Pride festival in SLC",
        meta: "June",
        sticker: {
          id: "pride",
          on: { x: 85, y: 70 },
          tilt: 3,
          opacity: 0.5,
        },
      },
      {
        id: "legoland",
        photo: "selfies/legoland",
        alt: "Selfie of Sarah and Spencer in front of colorful LEGO-built trees.",
        caption: "LEGOland!",
        meta: "June",
        sticker: { id: "lego", on: { x: 90, y: 70 }, tilt: 15 },
      },
      {
        id: "legoland-dragon",
        photo: "selfies/legoland-dragon",
        alt: "Spencer and Sarah with Spencer's family standing in front of a large red dragon statue at a castle.",
        caption: "The Legoland dragon with Spencer's family",
        meta: "June",
      },
      {
        id: "davids-home",
        photo: "selfies/davids-home",
        alt: "Spencer and Sarah at the airport on either side of David. He's wearing his missionary attire.",
        caption: "David's home!",
        meta: "July",
      },
      {
        id: "beach-ball-soccer",
        photo: "selfies/beach-ball-soccer",
        alt: "Spencer kicking a beach ball in the living room with his siblings.",
        caption: "Beach ball soccer",
        meta: "August",
      },
      {
        id: "wedding-audio",
        photo: "selfies/wedding-audio",
        alt: "Sarah sitting behind a table of audio equipment.",
        caption: "Sarah ran the audio for Isaac & Abigail Rampton's wedding",
        meta: "August",
        sticker: { id: "microphone", corner: "tr" },
      },
      {
        id: "fav-birding-spot",
        photo: "selfies/fav-birding-spot",
        alt: "Selfie of Sarah and Spencer on a path beside a marshy lake under dramatic clouds.",
        caption: "Utah Lake north shore trail: Sarah's favorite birding spot",
        meta: "August",
      },
      {
        id: "mb-family-night",
        photo: "selfies/mb-family-night",
        alt: "Sarah and Spencer eating on stadium bleachers with a crowd around them.",
        caption: "Skyridge Marching Band family night",
        meta: "September",
        sticker: { id: "music-note", corner: "br" },
      },
      {
        title: "East Coast trip",
        posts: [
          {
            id: "virginia-ferry",
            photo: "selfies/virginia-ferry",
            alt: "Sarah, Spencer, Spencer's grandparents, and his Aunt all posing on a ferry deck with water behind them.",
            caption: "Ferry ride in Virginia",
            meta: "September",
          },
          {
            id: "virginia-marsh",
            photo: "selfies/virginia-marsh",
            alt: "Selfie of Sarah and Spencer on a boardwalk in a golden marsh under gray clouds.",
            caption: "Birding at the marsh in Virginia",
            meta: "September",
          },
          {
            id: "smithsonian",
            photo: "selfies/smithsonian",
            alt: "Selfie of Sarah and Spencer indoors with palm plants behind them.",
            caption:
              "Taking a break at the Smithsonian Museum of Natural History",
            meta: "September",
          },
          {
            id: "ferry-daniel",
            photo: "selfies/ferry-daniel",
            alt: "Spencer and Sarah seated with Daniel on a small ferry, with white tent-like roofs on the waterfront behind.",
            caption: "Taking the ferry in Baltimore with Daniel Woodfield",
            meta: "September",
            sticker: { id: "boat", corner: "tl" },
          },
          {
            id: "visionary-art",
            photo: "selfies/visionary-art",
            alt: "Spencer, Sarah, and Daniel looking up at the camera from inside a rough wooden structure.",
            caption:
              "Sculpture at the American Visionary Art Museum in Baltimore",
            meta: "September",
          },
          {
            id: "mirror-egg",
            photo: "selfies/mirror-egg",
            alt: "Spencer, Sarah, and Daniel reflected in a round mirror set in a mosaic sculpture.",
            caption: "Mirror egg sculpture, also at the Visionary Art Museum",
            meta: "September",
          },
          {
            id: "behind-you",
            photo: "selfies/behind-you",
            alt: "Close-up selfie of Spencer in a cap with Sarah peeking over his shoulder.",
            caption: "Behind you!",
            meta: "October",
          },
          {
            id: "muddy-creek",
            photo: "selfies/muddy-creek",
            alt: "Selfie of Sarah and Spencer on a bridge over a muddy creek lined with shrubs.",
            caption: "This creek in Cape May had a turtle in it (not pictured)",
            meta: "October",
          },
          {
            id: "observation-tower",
            photo: "selfies/observation-tower",
            alt: "Selfie of Sarah and Spencer above a coastal marsh and bay under a blue sky.",
            caption:
              "Up on an observation tower at Edwin B. Forsythe National Wildlife Refuge",
            meta: "October",
          },
          {
            id: "met-lizzie",
            photo: "selfies/met-lizzie",
            alt: "Spencer, Sarah, Lizzie, and Joseph taking a selfie at night in front of the Met in NYC.",
            caption: "The Met with Lizzie and Joseph",
            meta: "October",
          },
          {
            id: "bmw-bridges",
            photo: "selfies/bmw-bridges",
            alt: "Sarah, Spencer, and Bryan taking a selfie on a waterfront promenade with a suspension bridge behind them.",
            caption: "View south of Manhattan with Sarah's uncle Bryan",
            meta: "October",
            sticker: {
              id: "empire-state",
              on: { x: 90, y: 22 },
              size: 80,
              tilt: 0,
            },
          },
          {
            id: "bryan-stephanie-charlie",
            photo: "selfies/bryan-stephanie-charlie",
            alt: "Sarah, Spencer, Bryan, Stephanie, and Charlie squeezed into a selfie in a warmly lit restaurant.",
            caption: "Out to eat with Bryan, Stephanie and Charlie in NYC",
            meta: "October",
          },
          {
            id: "exhausted-subway",
            photo: "selfies/exhausted-subway",
            alt: "Sarah and Spencer making tired faces on a train platform.",
            caption: "Waiting, exhausted, for the subway out of Manhattan",
            meta: "October",
          },
          {
            id: "public-library",
            photo: "selfies/public-library",
            alt: "Selfie of Sarah and Spencer in front of a brick and stone building with columns.",
            caption: "Public library at Yale",
            meta: "October",
          },
          {
            id: "mushroom",
            photo: "selfies/mushroom",
            alt: "View from under a large mushroom cap, looking up at Sarah in a green jacket.",
            caption: "Big mushroom, or small Sarah?",
            meta: "October",
            sticker: { id: "mushroom", on: { x: 20, y: 90 }, tilt: -25 },
          },
          {
            id: "seabirding",
            photo: "selfies/seabirding",
            alt: "Spencer taking a selfie on a gray beach in Cape Cod while Sarah photographs birds at sea through the binoculars",
            caption:
              "Sarah capturing bird photos through the binoculars at Cape Cod",
            meta: "October",
            sticker: { id: "binoculars", corner: "br" },
          },
        ],
      },
      {
        id: "cornbellies",
        photo: "selfies/cornbellies",
        alt: "Selfie of Sarah and Spencer in front of a corn field under a pink sunset sky.",
        caption: "Lost in the corn maze",
        meta: "October",
      },
      {
        id: "sarah-bday",
        photo: "selfies/sarah-bday",
        alt: "Sarah standing behind a birthday cake with lit candles in a kitchen.",
        caption: "Sarah's 26th",
        meta: "October",
        sticker: { id: "present", corner: "tl", tilt: -20 },
      },
      {
        id: "andy-christine-group",
        photo: "selfies/andy-christine-group",
        alt: "A large family group of adults and children posing around a couch on the catio",
        caption: "Andy and Christine in St. George",
        meta: "November",
        sticker: { id: "cat", on: { x: 75, y: 85 }, tilt: 5, size: 45 },
      },
      {
        id: "smalleys",
        photo: "selfies/smalleys",
        alt: "Eight people and a small dog posing on a wooden deck.",
        caption: "The Smalleys (plus Toby)",
        meta: "November",
        sticker: { id: "toby", on: { x: 10, y: 80 }, tilt: -15 },
      },
      {
        id: "skiing-1",
        photo: "selfies/skiing-1",
        alt: "Selfie of skiers in helmets and goggles at a busy ski area.",
        caption: "Skiing on opening day with Alyssa and Andrew",
        meta: "November",
      },
      {
        id: "skiing-2",
        photo: "selfies/skiing-2",
        alt: "Selfie of three people in ski gear near a chairlift on a snowy day.",
        caption: "More skiing, this time with Spencer's coworker, Evan",
        meta: "December",
        sticker: { id: "skis", corner: "tl" },
      },
    ],
  },
  {
    id: "birds",
    title: "Birds",
    posts: [
      {
        id: "redheads",
        photo: "birds/redheads",
        alt: "A pair of redhead ducks swimming, one brown and one with a red head.",
        species: "Redheads",
        meta: "February",
        sticker: { id: "redhead", on: { x: 50, y: 75 }, size: 90, tilt: 0 },
      },
      {
        id: "great-horned-owl",
        photo: "birds/great-horned-owl",
        alt: "A great horned owl in bare branches, seen through a scope.",
        species: "Great Horned Owl",
        meta: "March",
        sticker: { id: "owl", corner: "tr" },
      },
      {
        id: "turkey-vulture",
        photo: "birds/turkey-vulture",
        alt: "A turkey vulture perched on a bare branch against blue sky.",
        species: "Turkey Vulture",
        meta: "May",
      },
      {
        id: "red-winged-blackbird",
        photo: "birds/red-winged-blackbird",
        alt: "A red-winged blackbird perched on a reed by the water.",
        species: "Red-winged Blackbird",
        meta: "May",
        sticker: { id: "blackbird", on: { x: 51, y: 44 }, size: 85, tilt: 0 },
      },
      {
        id: "says-phoebe",
        photo: "birds/says-phoebe",
        alt: "A Say's phoebe perched on the tip of a branch.",
        species: "Say's Phoebe",
        meta: "July",
      },
      {
        id: "red-tailed-hawk",
        photo: "birds/red-tailed-hawk",
        alt: "A red-tailed hawk perched on a rooftop antenna.",
        species: "Red-tailed Hawk",
        meta: "August",
      },
      {
        id: "sharpie-hawk",
        photo: "birds/sharpie-hawk",
        alt: "A Sharp-Shinned hawk perched on a bare branch against blue sky.",
        species: "Sharp-Shinned Hawk",
        meta: "October",
      },
      {
        id: "northern-flickers",
        photo: "birds/northern-flickers",
        alt: "Two northern flickers on bare tree trunks.",
        species: "Northern Flickers",
        meta: "October",
      },
      {
        id: "grebes",
        photo: "birds/grebes",
        alt: "Three western grebes swimming on calm gray water.",
        species: "Western Grebes",
        meta: "October",
        sticker: { id: "grebe", on: { x: 39, y: 35 }, size: 55, tilt: -4 },
      },
      {
        id: "belted-kingfisher",
        photo: "birds/belted-kingfisher",
        alt: "A belted kingfisher perched on a post in the water.",
        species: "Belted Kingfisher",
        meta: "November",
      },
      {
        id: "black-capped-chickadee",
        photo: "birds/black-capped-chickadee",
        alt: "A black-capped chickadee clinging to dried seed heads.",
        species: "Black-capped Chickadee",
        meta: "November",
        sticker: { id: "flower", on: { x: 13, y: 87 }, opacity: 0.75 },
      },
    ],
  },
  {
    id: "misc",
    title: "Misc.",
    posts: [
      {
        id: "desk",
        photo: "misc/desk",
        alt: "A desk with three monitors and glowing rainbow wall panels.",
        caption: "Spencer's desk setup",
        meta: "February",
        sticker: { id: "lights", corner: "tl" },
      },
      {
        id: "feed-them",
        photo: "misc/feed-them",
        alt: "A cardboard box packed with chips, granola bars and other snacks.",
        caption: "We took charge of snacks at D&D with friends",
        meta: "March",
        sticker: { id: "oreo", on: { x: 15, y: 70 } },
      },
      {
        id: "keyboards",
        photo: "misc/keyboards",
        alt: "Two mechanical keyboards, one cream and pastel, one navy.",
        caption: "New keycaps for Spencer's keyboards",
        meta: "March",
      },
      {
        id: "world-cup-lego",
        photo: "misc/world-cup-lego",
        alt: "Two small LEGO flags, Spain and Argentina, on a display shelf.",
        caption: "We made flags for the World Cup Final at the LEGO store",
        meta: "July",
        sticker: { id: "soccer-ball", corner: "bl" },
      },
      {
        id: "deck-the-binos",
        photo: "misc/deck-the-binos",
        alt: "A binocular bag covered in bird pins and buttons.",
        caption: "Deck the Binoculars",
        meta: "November",
      },
      {
        id: "toby-snowy",
        photo: "misc/toby-snowy",
        alt: "A small red and white spaniel standing in snow, with snow on its nose.",
        caption: "Snowy Toby",
        meta: "December",
      },
    ],
  },
];
