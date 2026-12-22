import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Snowfall from "../components/Snowfall";
import { SEAL_ID } from "../data/stickers";
import HeroPrint from "../pages/HeroPrint";
import IntroCard from "../pages/IntroCard";
import Sticker from "../stickers/Sticker";
import styles from "./Envelope.module.css";

type Props = {
  opening: boolean;
  onOpenStart: () => void;
  onOpened: () => void;
};

/** How the opening ends: the letter lands where the card sits on the page, or it all fades away. */
type Ending = "settle" | "fade";

/** How the letter sits in the envelope: its left, right and top margins, as a share of the envelope. */
const SIDE = 0.06;
const TOP = 0.08;
/** How far the letter rises out of the pocket, as a share of the envelope's height. */
const RISE = 0.5;

/** The card on the page, when this is the page that has one. */
const findCard = () => document.querySelector<HTMLElement>("[data-intro-card]");

/** Marks the page so the real card stays hidden while the envelope's copy stands in for it. */
const hideRealCard = (hidden: boolean) => {
  if (hidden) document.documentElement.dataset.envelope = "";
  else delete document.documentElement.dataset.envelope;
};

/**
 * Where the top center of the card on the page is, its tilt, and its height.
 * The page does not scroll while the envelope covers it, and showing the scrollbar again nudges the page sideways,
 * so this measures with scrolling briefly allowed.
 */
function measureCard() {
  const card = findCard();
  if (!card) return null;
  const root = document.documentElement;
  const locked = root.style.overflow;
  root.style.overflow = "";
  window.scrollTo({ top: 0, behavior: "instant" });
  const rect = card.getBoundingClientRect();
  const tilt = parseFloat(getComputedStyle(card).rotate) || 0;
  root.style.overflow = locked;
  const height = card.offsetHeight;
  const radians = (tilt * Math.PI) / 180;
  return {
    // The card turns about its center, which moves its top center a little to one side.
    x: rect.left + rect.width / 2 + (Math.sin(radians) * height) / 2,
    y: rect.top + rect.height / 2 - (Math.cos(radians) * height) / 2,
    tilt,
  };
}

/**
 * The photo stacked under the card on the page, as the envelope's copy of it needs it:
 * its width, and its place measured from the middle of the letter, both tucked behind the letter and landed.
 */
function measurePhoto() {
  const card = findCard();
  const photo = document.querySelector<HTMLElement>("[data-intro-photo]");
  if (!card || !photo) return null;
  const turn = (el: Element | null) => (el ? parseFloat(getComputedStyle(el).rotate) || 0 : 0);
  const middle = (el: Element) => {
    const rect = el.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  };
  const cardTilt = turn(card);
  const from = middle(card);
  const to = middle(photo);
  // The letter lands turned like the card, so the photo's place is worked out in the card's own frame.
  const radians = (-cardTilt * Math.PI) / 180;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const x = dx * Math.cos(radians) - dy * Math.sin(radians);
  const y = dx * Math.sin(radians) + dy * Math.cos(radians);
  const tilt = turn(photo) + turn(photo.parentElement) - cardTilt;
  // Tucked: shrunk to sit wholly behind the letter, near its top.
  const shrink = Math.min(1, (card.offsetWidth * 0.9) / photo.offsetWidth, (card.offsetHeight * 0.9) / photo.offsetHeight);
  const tuckedY = (photo.offsetHeight * shrink - card.offsetHeight) / 2 + 16;
  const at = (px: number, py: number, deg: number, size: number) =>
    `translate(-50%, -50%) translate(${px}px, ${py}px) rotate(${deg}deg) scale(${size})`;
  // Peeking: turned and raised as it will land, but no wider than the envelope it is still coming out of.
  const lean = (Math.abs(tilt) * Math.PI) / 180;
  const span = photo.offsetWidth * Math.cos(lean) + photo.offsetHeight * Math.sin(lean) + Math.abs(x) * 2;
  const squeeze = Math.min(1, card.offsetWidth / (1 - SIDE * 2) / span);
  // Shrinking is about the middle, so it is raised to keep its top edge where it will be.
  const peekY = y - ((1 - squeeze) * photo.offsetHeight) / 2;
  return {
    width: photo.offsetWidth,
    tucked: at(0, tuckedY, 0, shrink),
    peeking: at(x, peekY, tilt, squeeze),
    landed: at(x, y, tilt, 1),
  };
}

/** The first thing a visitor sees: a sealed envelope. Peeling the seal opens the card. */
export default function Envelope({ opening, onOpenStart, onOpened }: Props) {
  const envelopeRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);
  const [ending, setEnding] = useState<Ending>("fade");
  // The letter is the card at its real size, scaled down to fit the envelope.
  const [fit, setFit] = useState({ width: 0, scale: 1, shown: 0 });
  const photoRef = useRef<HTMLDivElement>(null);
  const [photo, setPhoto] = useState<{ width: number; tucked: string } | null>(null);

  useLayoutEffect(() => {
    const place = () => {
      const envelope = envelopeRef.current;
      if (!envelope) return;
      const width =
        findCard()?.offsetWidth ?? Math.min(560, window.innerWidth - 48);
      const scale = (envelope.clientWidth * (1 - SIDE * 2)) / width;
      // How much of the letter's height fits in the envelope. The rest is cut off at the envelope's bottom edge.
      setFit({
        width,
        scale,
        shown: (envelope.clientHeight * (1 - TOP)) / scale,
      });
    };
    place();
    const placePhoto = () => setPhoto(measurePhoto());
    placePhoto();
    window.addEventListener("resize", placePhoto);
    hideRealCard(true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("resize", placePhoto);
      hideRealCard(false);
    };
  }, []);

  const open = () => {
    onOpenStart();
    const envelope = envelopeRef.current;
    const letter = letterRef.current;
    if (
      !envelope ||
      !letter ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      hideRealCard(false);
      return;
    }

    const { scale } = fit;
    const height = letter.offsetHeight;
    const rise = envelope.clientHeight * RISE;
    // Cuts the letter off this far above its bottom edge. The margin on the other sides keeps its shadow, and the photo as it fans out.
    const cut = (bottom: number) => `inset(-400px -400px ${bottom}px -400px)`;
    const inPocket = height - fit.shown;
    const risen = height - fit.shown - rise / scale;
    const at = (x: number, y: number, tilt: number, size: number) =>
      `translate(${x}px, ${y}px) rotate(${tilt}deg) scale(${size})`;

    // 1000 ms: the letter rises out of the pocket.
    letter.animate(
      [
        { transform: at(0, 0, 0, scale), clipPath: cut(inPocket) },
        { transform: at(0, -rise, 0, scale), clipPath: cut(risen) },
      ],
      {
        duration: 700,
        delay: 1000,
        easing: "cubic-bezier(0.3, 0.8, 0.3, 1)",
        fill: "forwards",
      },
    );

    const target = measureCard();
    if (!target) {
      // No card on this page to land on: everything fades away instead.
      hideRealCard(false);
      return;
    }
    setEnding("settle");

    // 1750 ms: the envelope drops away, and the letter grows into the card's place on the page.
    const box = letter.getBoundingClientRect();
    const x = target.x - (box.left + box.width / 2);
    const y = target.y - box.top;
    // The cut follows the envelope's bottom edge down and off the screen.
    letter.animate(
      [
        { clipPath: cut(risen) },
        { clipPath: cut(risen - window.innerHeight / scale) },
      ],
      {
        duration: 500,
        delay: 1750,
        easing: "ease-in",
        fill: "forwards",
      },
    );
    // The photo slides out from behind the letter as the two rise, so it is already peeking when they leave
    // the envelope, and grows with the letter into its place on the page.
    const photoPlace = measurePhoto();
    if (photoPlace && photoRef.current) {
      photoRef.current.animate([{ transform: photoPlace.tucked }, { transform: photoPlace.peeking }], {
        duration: 700,
        delay: 1000,
        easing: "cubic-bezier(0.3, 0.8, 0.3, 1)",
        fill: "forwards",
      });
      photoRef.current.animate([{ transform: photoPlace.peeking }, { transform: photoPlace.landed }], {
        duration: 750,
        delay: 1750,
        easing: "cubic-bezier(0.5, 0, 0.2, 1)",
        fill: "forwards",
      });
    }
    letter
      .animate(
        [
          { transform: at(0, -rise, 0, scale) },
          { transform: at(x, y, target.tilt, 1) },
        ],
        {
          duration: 750,
          delay: 1750,
          easing: "cubic-bezier(0.5, 0, 0.2, 1)",
          fill: "forwards",
        },
      )
      .finished.then(onOpened, () => {});
  };

  const letterStyle = {
    "--card-width": `${fit.width}px`,
    "--fit": fit.scale,
    "--shown": `${fit.shown}px`,
  } as CSSProperties;

  return (
    <div
      className={`${styles.overlay} ${opening ? `${styles.opening} ${styles[ending]}` : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="A Christmas card from Sarah and Spencer"
      onAnimationEnd={(e) => {
        // Only the overlay's own fade-out means the opening has finished.
        if (e.target === e.currentTarget) onOpened();
      }}
    >
      <div className={styles.backdrop}>
        <Snowfall />
      </div>
      <p className={styles.from}>
        A Christmas card from
        <strong>Sarah &amp; Spencer</strong>
      </p>

      <div ref={envelopeRef} className={styles.envelope}>
        <div className={styles.inside} />
        {/* A copy of the card on the page. It is for show: the real one is read and used once it is out. */}
        <div
          ref={letterRef}
          className={styles.letter}
          style={letterStyle}
          aria-hidden="true"
          inert
        >
          {photo && (
            <div ref={photoRef} className={styles.photo} style={{ width: photo.width, transform: photo.tucked }}>
              <HeroPrint style={{ rotate: "none" }} />
            </div>
          )}
          <IntroCard
            style={{ width: "100%", maxWidth: "none", rotate: "none" }}
          />
        </div>
        <div className={styles.pocket}>
          <span className={styles.left} />
          <span className={styles.right} />
          <span className={styles.bottom} />
        </div>
        <div className={styles.flapWrap}>
          <div className={styles.flap} />
        </div>
        <div className={styles.seal}>
          <Sticker id={SEAL_ID} size="100%" onPeelStart={open} />
        </div>
      </div>

      <p className={styles.prompt}>Peel the seal to open</p>
    </div>
  );
}
