import { Link } from "react-router";
import { useCookieScore } from "../data/eatenCount";
import { SEAL_ID } from "../data/stickers";
import { useStickers } from "../stickers/context";
import styles from "./Footer.module.css";

/** Testing shortcuts. Only in development (`npm run dev`): the built site leaves them out. */
function DevTools() {
  const { reset, collect } = useStickers();
  return (
    <span className={styles.dev}>
      dev:
      <button
        type="button"
        onClick={() => {
          // Puts every sticker back, but keeps the seal so the envelope stays open.
          reset();
          collect(SEAL_ID);
        }}
      >
        Reset stickers
      </button>
      <button type="button" onClick={reset}>
        Reseal card
      </button>
    </span>
  );
}

export default function Footer() {
  // How many Christmas cookies the visitor has eaten on the Cookies page.
  const eaten = useCookieScore();
  return (
    <footer className={styles.footer}>
      <span>Sarah and Spencer 2026</span>
      <Link className={styles.link} to="/cookies">
        {eaten > 1 ? `${eaten} cookies` : "Cookies"}
      </Link>
      {import.meta.env.DEV && <DevTools />}
    </footer>
  );
}
