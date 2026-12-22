import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { GUESTBOOK_PATH, usePageLocation, type OverlayState } from "../guestbook/overlay";
import { SEAL_ID } from "../data/stickers";
import { useStickers } from "../stickers/context";
import styles from "./Nav.module.css";
import { useHasScrolled } from "./useHasScrolled";

const PAGES = [
  { to: "/", label: "The card" },
  { to: GUESTBOOK_PATH, label: "Guestbook" },
  { to: "/snowflakes", label: "Snowflakes" },
  { to: "/cookies", label: "Cookies" },
  { to: "/about", label: "About" },
];

/**
 * The site's navigation: a ribbon of color across the top of every page,
 * a floating menu button in the top right that lists the pages,
 * and, away from the scrapbook, a floating button in the top left that leads back to it.
 */
export default function Nav() {
  const page = usePageLocation();
  // Every page but the card itself gets a way back.
  const away = page.pathname !== "/";
  // On the card, the menu button waits for the first scroll down, so it stays out of the way of the note and photo.
  // Elsewhere it is there from the start: some of those pages are too short to scroll.
  const { has } = useStickers();
  const scrolled = useHasScrolled(has(SEAL_ID));

  return (
    <>
      <div className={styles.trim} aria-hidden="true" />
      {away && (
        <Link className={`${styles.round} ${styles.home}`} to="/" aria-label="Back to the card">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {/* A little house: roof, walls and a door. */}
            <path d="M3.5 11.5 12 4l8.5 7.5M6 9.8V20h12V9.8M10 20v-5.5h4V20" />
          </svg>
        </Link>
      )}
      {(away || scrolled) && <Menu />}
    </>
  );
}

/** The hamburger button and the list of pages it opens. */
function Menu() {
  const page = usePageLocation();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  // The guestbook opens over whichever page this is.
  const overlay: OverlayState = { background: page };

  // While open, Escape or a tap outside closes the menu.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <nav ref={menuRef} className={styles.menu} aria-label="Pages">
      <button
        ref={buttonRef}
        type="button"
        className={`${styles.round} ${styles.toggle}`}
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="nav-pages"
        onClick={() => setOpen(!open)}
      >
        <span className={styles.bar} />
        <span className={styles.bar} />
        <span className={styles.bar} />
      </button>
      <div id="nav-pages" className={styles.pages} hidden={!open}>
        {PAGES.map(({ to, label }) => (
          <Link
            key={to}
            className={styles.page}
            to={to}
            state={to === GUESTBOOK_PATH ? overlay : undefined}
            aria-current={to === page.pathname ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
