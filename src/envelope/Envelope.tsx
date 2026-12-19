import Snowfall from "../components/Snowfall";
import { SEAL_ID } from "../data/stickers";
import Sticker from "../stickers/Sticker";
import styles from "./Envelope.module.css";

type Props = {
  opening: boolean;
  onOpenStart: () => void;
  onOpened: () => void;
};

/** The first thing a visitor sees: a sealed envelope. Peeling the seal opens the card. */
export default function Envelope({ opening, onOpenStart, onOpened }: Props) {
  return (
    <div
      className={`${styles.overlay} ${opening ? styles.opening : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="A Christmas card from Sarah and Spencer"
      onAnimationEnd={(e) => {
        // Only the overlay's own fade-out means the opening has finished.
        if (e.target === e.currentTarget) onOpened();
      }}
    >
      <Snowfall />
      <p className={styles.from}>
        A Christmas card from
        <strong>Sarah &amp; Spencer</strong>
      </p>

      <div className={styles.envelope}>
        <div className={styles.inside} />
        <div className={styles.letter}>Merry Christmas!</div>
        <div className={styles.pocket}>
          <span className={styles.left} />
          <span className={styles.right} />
          <span className={styles.bottom} />
        </div>
        <div className={styles.flapWrap}>
          <div className={styles.flap} />
        </div>
        <div className={styles.seal}>
          <Sticker id={SEAL_ID} size="100%" onPeelStart={onOpenStart} />
        </div>
      </div>

      <p className={styles.prompt}>Peel the seal to open</p>
    </div>
  );
}
