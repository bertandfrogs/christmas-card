import { useState } from "react";
import { Link } from "react-router";
import { GUESTBOOK_PATH, usePageLocation, type OverlayState } from "./overlay";
import { SEAL_ID } from "../data/stickers";
import { useStickers } from "../stickers/context";
import styles from "./Guestbook.module.css";

/** The floating button, above the sticker book's, that opens the guestbook from anywhere. */
export default function GuestbookButton() {
  const { has } = useStickers();
  // The page it is opened from stays on show beneath the guestbook.
  const state: OverlayState = { background: usePageLocation() };
  // It appears once the envelope has been opened.
  const sealed = !has(SEAL_ID);
  // When the visitor has just opened the envelope, it waits for the cookie banner to slide in first.
  const [justOpened, setJustOpened] = useState(sealed);
  if (sealed && !justOpened) setJustOpened(true);
  if (sealed) return null;

  return (
    <Link className={`${styles.opener} ${justOpened ? styles.late : ""}`} to={GUESTBOOK_PATH} state={state} aria-label="Guestbook">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {/* A notepad bound at the top: the pad, its rings, and three ruled lines. */}
        <rect x="5" y="4.5" width="14" height="16.5" rx="2" />
        <path d="M9 2.5v4M12 2.5v4M15 2.5v4M8.5 11h7M8.5 14h7M8.5 17h4.5" />
      </svg>
    </Link>
  );
}
