import { useState, type MouseEvent } from "react";
import { SEAL_ID, STICKERS } from "../data/stickers";
import { useStickers } from "../stickers/context";
import Sticker from "../stickers/Sticker";
import HeroPrint from "./HeroPrint";
import IntroCard from "./IntroCard";
import styles from "./Home.module.css";

/** Where the two heads are in the photo, as percentages of its width and height: Sarah, then Spencer. */
const HATS = [
  { x: 44.2, y: 41.8, tilt: -10 },
  { x: 54.9, y: 39.6, tilt: 6 },
];

type Top = "note" | "photo";

/**
 * The note and the year's best photo in a loose stack at the top of the scrapbook.
 * Tapping the stack swaps which one is on top.
 */
export default function CoverStack() {
  const { has } = useStickers();
  const [top, setTop] = useState<Top>("note");
  // Nothing moves until the first swap, so the page does not open mid-shuffle.
  const [swapped, setSwapped] = useState(false);

  // A sealed card starts over with the note on top, as the envelope opens onto it that way.
  // That covers "Start over" in the sticker book as well as the reseal button in development.
  if (!has(SEAL_ID) && (top !== "note" || swapped)) {
    setTop("note");
    setSwapped(false);
  }

  // The Santa hats are the prize for finding every other sticker. Either one gives the sticker.
  const hatsOut = STICKERS.every((s) => s.id === "santa-hat" || has(s.id));

  // Tapping one hat sends both to the sticker book together.
  const [hatsLeaving, setHatsLeaving] = useState(false);
  if (hatsLeaving && has("santa-hat")) setHatsLeaving(false);

  const swap = () => {
    setTop((t) => (t === "note" ? "photo" : "note"));
    setSwapped(true);
  };
  // A tap on a sticker peels the sticker and leaves the stack alone.
  const onStackClick = (e: MouseEvent) => {
    if (!(e.target as Element).closest("button, a")) swap();
  };
  const layer = (name: Top) =>
    `${styles.layer} ${top === name ? styles.front : styles.back} ${swapped ? styles.moved : ""}`;

  return (
    <>
      <div className={styles.stack} onClick={onStackClick}>
        <div className={`${layer("photo")} ${styles.heroLayer}`}>
          <HeroPrint real>
            {hatsOut &&
              HATS.map((hat, i) => (
                <Sticker
                  key={i}
                  id="santa-hat"
                  size="10cqw"
                  tilt={hat.tilt}
                  onPeelStart={() => setHatsLeaving(true)}
                  peelNow={hatsLeaving}
                  className={styles.hat}
                  style={{ left: `${hat.x}%`, top: `${hat.y}%` }}
                />
              ))}
          </HeroPrint>
        </div>
        <div className={layer("note")}>
          <IntroCard real />
        </div>
      </div>
      {/* The same swap for keyboards and screen readers, and a nudge for everyone else. */}
      <button type="button" className={styles.swap} onClick={swap}>
        {top === "note" ? "See the photo underneath" : "Back to the note"}
      </button>
    </>
  );
}
