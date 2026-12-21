import { useState } from "react";
import candyCane1 from "../assets/stickers/cookies/candycane1.svg";
import candyCane2 from "../assets/stickers/cookies/candycane2.svg";
import gingerbread2 from "../assets/stickers/cookies/gingerbread_man2.svg";
import gingersnap from "../assets/stickers/cookies/gingersnap.svg";
import gingersnap2 from "../assets/stickers/cookies/gingersnap2.svg";
import snowman from "../assets/stickers/cookies/snowman.svg";
import snowman2 from "../assets/stickers/cookies/snowman2.svg";
import star2 from "../assets/stickers/cookies/star2.svg";
import tree2 from "../assets/stickers/cookies/tree2.svg";
import { setCookieScore, useCookieScore } from "../data/eatenCount";
import { getSticker, type StickerId } from "../data/stickers";
import { useStickers } from "../stickers/context";
import Sticker from "../stickers/Sticker";
import styles from "./Cookies.module.css";

/**
 * What is on the baking tray, in order. A cookie with `sticker` is one of the hidden stickers:
 * tapping it peels it off into the sticker book. Once a visitor has that sticker, an ordinary
 * cookie is baked in its place. Ordinary cookies get eaten.
 */
type TrayCookie = {
  name: string;
  tilt: number;
  /** Gingerbread: the "strictly necessary" cookies of the policy. */
  necessary?: boolean;
} & ({ art: string } | { sticker: StickerId });

const TRAY: TrayCookie[] = [
  { name: "Candy cane", art: candyCane1, tilt: -8 },
  { name: "Star", art: star2, tilt: -4 },
  {
    name: "Gingerbread man",
    sticker: "cookie-gingerbread",
    tilt: 5,
    necessary: true,
  },
  { name: "Tree", sticker: "cookie-tree", tilt: -6 },
  { name: "Gingersnap", art: gingersnap, tilt: 3, necessary: true },
  { name: "Snowman", art: snowman, tilt: 7 },
  { name: "Tree", art: tree2, tilt: 4 },
  { name: "Star", sticker: "cookie-star", tilt: 8 },
  { name: "Gingerbread man", art: gingerbread2, tilt: -9, necessary: true },
  { name: "Snowman", art: snowman2, tilt: -5 },
  { name: "Candy cane", art: candyCane2, tilt: 10 },
  { name: "Gingersnap", art: gingersnap2, tilt: -3, necessary: true },
];

/** What the buttons answer back. Eating a cookie or baking more clears it. */
const REPLIES = {
  share: "Shouldn't you share?",
  tooLate: (eaten: number) => `Too late, you already ate ${eaten}!`,
  sure: "Are you sure? They are still warm.",
  nom: "Om nom nom...",
  taste: "You have excellent taste!",
  noneNecessary: "No necessary cookies left.",
} as const;

/** The joke "cookie policy": a tray of Christmas cookies, three of which are stickers. */
export default function Cookies() {
  const { has } = useStickers();
  // Spots on the tray that are empty: cookies eaten, and stickers peeled off, since the last batch.
  const [eaten, setEaten] = useState<ReadonlySet<number>>(new Set());
  const [peeled, setPeeled] = useState<ReadonlySet<number>>(new Set());
  const [reply, setReply] = useState<keyof typeof REPLIES | null>(null);
  // Accept all asks you to share the first time. Asked again (the button gains a "!"), it gives in.
  const [insisting, setInsisting] = useState(false);

  // Every cookie eaten this browser session. Baking more does not reset it.
  const score = useCookieScore();

  /** Eats the cookies in these spots, skipping any spot that is already empty. */
  const eat = (indexes: number[]) => {
    const fresh = indexes.filter((i) => !eaten.has(i) && !peeled.has(i));
    if (fresh.length === 0) return;
    setEaten(new Set([...eaten, ...fresh]));
    setCookieScore(score + fresh.length);
  };

  const acceptAll = () => {
    if (!insisting) {
      setInsisting(true);
      setReply("share");
      return;
    }
    // Every ordinary cookie goes. A sticker nobody has peeled yet stays on the tray.
    eat(
      TRAY.flatMap((cookie, i) =>
        "sticker" in cookie && !has(cookie.sticker) ? [] : [i],
      ),
    );
    setReply("nom");
  };

  /** Wipes the count of cookies eaten, and the cookie it is kept in. The tray stays as it is. */
  const hideEvidence = () => {
    setCookieScore(0);
    setReply(null);
  };

  const necessaryOnly = () => {
    // Gingerbread still on the tray. That includes a gingerbread sticker nobody has peeled yet,
    // which stays where it is: only the ordinary ones get eaten.
    const left = TRAY.flatMap((cookie, i) =>
      cookie.necessary && !eaten.has(i) && !peeled.has(i) ? [i] : [],
    );
    if (left.length === 0) {
      setReply("noneNecessary");
      return;
    }
    eat(left.filter((i) => !("sticker" in TRAY[i] && !has(TRAY[i].sticker))));
    setReply("taste");
  };

  const bake = () => {
    setInsisting(false);
    setReply(null);
    setEaten(new Set());
    setPeeled(new Set());
  };

  // A sticker nobody has peeled yet is still a cookie on the tray, so the tray is not empty.
  const allGone = TRAY.every((_, i) => eaten.has(i) || peeled.has(i));
  const status = allGone
    ? "No more cookies."
    : reply
      ? reply === "tooLate"
        ? REPLIES.tooLate(score)
        : REPLIES[reply]
      : score === 0
        ? "Tap a cookie to accept it."
        : `Cookies accepted: ${score}`;

  // The policy's answer to "How long do cookies last?" depends on how the visitor has been behaving.
  const lifespan = allGone
    ? "They're already gone."
    : score === 0
      ? "Forever, or until Santa comes."
      : score >= 10
        ? `You've accepted ${score} cookies already, so you should have a pretty good idea.`
        : score >= 3
          ? "Not long with you around!"
          : "A little while.";

  return (
    <div className={styles.cookies}>
      <header className={styles.header}>
        <h1>Have some Christmas cookies!</h1>
        <p>This site uses Christmas cookies. Here they are: </p>
      </header>

      <section className={styles.consent} aria-label="Your cookies">
        <ul className={styles.tray}>
          {TRAY.map((cookie, i) => {
            const gone = eaten.has(i) || peeled.has(i);
            return (
              <li key={i}>
                {eaten.has(i) && <span className={styles.crumbs} aria-hidden="true" />}
                {"sticker" in cookie && !has(cookie.sticker) ? (
                  <Sticker
                    id={cookie.sticker}
                    size="var(--cookie)"
                    tilt={cookie.tilt}
                    onPeelStart={() => {
                      setReply(null);
                      setPeeled((current) => new Set(current).add(i));
                    }}
                  />
                ) : (
                  <button
                    type="button"
                    className={`${styles.cookie} ${gone ? styles.eaten : ""}`}
                    style={{ rotate: `${cookie.tilt}deg` }}
                    onClick={() => {
                      setReply(null);
                      eat([i]);
                    }}
                    disabled={gone}
                    aria-label={
                      gone
                        ? `${cookie.name} cookie, gone`
                        : `Accept the ${cookie.name} cookie`
                    }
                  >
                    <img
                      src={
                        "art" in cookie
                          ? cookie.art
                          : getSticker(cookie.sticker).art
                      }
                      alt=""
                      draggable={false}
                    />
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        <p className={styles.status} role="status">
          {status}
        </p>

        <div className={styles.buttons}>
          {allGone ? (
            <button type="button" className={styles.accept} onClick={bake}>
              Bake more
            </button>
          ) : (
            <>
              <button
                type="button"
                className={styles.accept}
                onClick={acceptAll}
              >
                Accept all cookies{insisting ? "!" : ""}
              </button>
              <button
                type="button"
                className={styles.reject}
                onClick={necessaryOnly}
              >
                Necessary cookies only
              </button>
              <button
                type="button"
                className={styles.reject}
                onClick={() => setReply(score > 0 ? "tooLate" : "sure")}
              >
                Reject cookies
              </button>
            </>
          )}
        </div>
      </section>

      <dl className={styles.policy}>
        <dt>What are Christmas cookies?</dt>
        <dd>Dough that's shaped, baked fresh, and decorated just for you!</dd>

        <dt>Strictly necessary cookies:</dt>
        <dd>Just the gingerbread ones</dd>

        <dt>Third-party cookies:</dt>
        <dd>Brought by the neighbors. We don't know what's in them...</dd>

        <dt>How long do cookies last?</dt>
        <dd>{lifespan}</dd>

        <dt>Managing your cookies</dt>
        <dd>
          Accept a cookie by tapping it. Some cookies are <i>stickier</i> than
          others...
        </dd>

        <dt>The other kind of cookie</dt>
        <dd>
          Just one, and it's on this page: it remembers how many Christmas
          cookies you've accepted. Totals are reported to Santa, so you better
          watch out!
        </dd>
        <dt>
          Wait! You're tracking how many cookies I've eaten? And you're going to
          tell Santa??
        </dt>
        <dd>
          Yes, but if you're quick, you can{" "}
          <button type="button" className={styles.link} onClick={hideEvidence}>
            hide the evidence
          </button>
          .
        </dd>
      </dl>
    </div>
  );
}
