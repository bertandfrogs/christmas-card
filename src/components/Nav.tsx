import { Link } from "react-router";
import { usePageLocation } from "../guestbook/overlay";
import styles from "./Nav.module.css";

/**
 * All the navigation the site needs: a ribbon of colour across the top of every page,
 * and, away from the scrapbook, a floating button that leads back to it.
 * The guestbook, sticker book and snowflakes have their own buttons and doors.
 */
export default function Nav() {
  // Every page but the card itself gets a way back.
  const away = usePageLocation().pathname !== "/";

  return (
    <>
      <div className={styles.trim} aria-hidden="true" />
      {away && (
        <Link className={styles.home} to="/" aria-label="Back to the card">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {/* A little house: roof, walls and a door. */}
            <path d="M3.5 11.5 12 4l8.5 7.5M6 9.8V20h12V9.8M10 20v-5.5h4V20" />
          </svg>
        </Link>
      )}
    </>
  );
}
