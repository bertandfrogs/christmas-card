import { useState, type CSSProperties } from "react";
import { useStickers } from "../stickers/context";
import Sticker from "../stickers/Sticker";
import styles from "./Home.module.css";

/**
 * The card at the top of the scrapbook. The envelope shows a copy of it as its letter,
 * which is why it is a component of its own.
 * `real` marks the one on the page, so the envelope can find where its copy should land.
 */
export default function IntroCard({ real = false, style }: { real?: boolean; style?: CSSProperties }) {
  const { has } = useStickers();
  const [peeling, setPeeling] = useState(false);
  const collected = has("letter-m");
  // Once the sticker is in the book, the book decides: "Start over" there puts the letter back.
  if (collected && peeling) setPeeling(false);
  const gone = collected || peeling;

  return (
    <div className={styles.card} data-intro-card={real ? "" : undefined} style={style}>
      {/* A sticker dressed up as decoration on the card's corner. */}
      <Sticker id="holly" size={84} tilt={12} className={styles.holly} />
      {/* The m of Christmas is a sticker in disguise. What shows on the card is the real letter;
          the sticker lies unseen over it until it is peeled, and then the letter goes too, leaving a gap. */}
      <h1 aria-label="Merry Christmas!">
        Merry{" "}
        <span className={styles.word}>
          Christ
          <span className={styles.baseline}>
            <Sticker id="letter-m" className={styles.letterM} onPeelStart={() => setPeeling(true)} />
          </span>
          <span className={gone ? styles.letterGone : undefined}>m</span>
          as!
        </span>
      </h1>
      <p>This has been a great year for both of us! Spencer is working as a software developer at a startup here in Lehi called Paramify and Sarah's been doing frontend development for a math education website called Everybody Math. Sarah's been out birding as much as possible, while Spencer liked to go disc golfing. We took a trip together to the east coast in the fall, and you'll see several pictures of that below.</p>
      <p>We hope you enjoy our virtual Christmas card! Don't forget to sign the virtual guestbook before you go. We've hidden a couple of secrets around the website, so keep your eyes peeled...</p>
      <p className={styles.signature}>Love, Sarah &amp; Spencer</p>
    </div>
  );
}
