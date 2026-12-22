import { useEffect, useState } from "react";
import { Link } from "react-router";
import { usePageLocation } from "../guestbook/overlay";
import cookie from "../assets/stickers/cookies/gingersnap.svg";
import { SEAL_ID } from "../data/stickers";
import { useStickers } from "../stickers/context";
import styles from "./TreatBanner.module.css";
import { useHasScrolled } from "./useHasScrolled";

const KEY = "christmas-card:v1:cookie-banner";

function wasDismissed(): boolean {
  try {
    return localStorage.getItem(KEY) === "dismissed";
  } catch {
    return false;
  }
}

function remember(dismissed: boolean): void {
  try {
    if (dismissed) localStorage.setItem(KEY, "dismissed");
    else localStorage.removeItem(KEY);
  } catch {
    // Without storage the banner simply comes back on the next visit.
  }
}

/** The banner's entrance, as in TreatBanner.module.css: it slides up as soon as it is called for. */
const ENTRANCE = { wait: 0, slide: 500 };

/**
 * While the banner is on screen, tells the page how tall it is (as --banner-height),
 * so the floating buttons in the corner can sit above it instead of underneath.
 * While it slides in, it also gives them its timing (as --banner-lift), so they move up together with it.
 */
function reserveSpace(banner: HTMLElement | null) {
  if (!banner) return;
  const root = document.documentElement;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still) root.style.setProperty("--banner-lift", `${ENTRANCE.slide}ms ease-out ${ENTRANCE.wait}ms`);
  // Once it is up, the buttons follow later changes (a resize, or the banner going away) at their own pace.
  const settled = window.setTimeout(() => root.style.removeProperty("--banner-lift"), ENTRANCE.wait + ENTRANCE.slide + 100);
  const observer = new ResizeObserver(() => root.style.setProperty("--banner-height", `${banner.offsetHeight}px`));
  observer.observe(banner);
  return () => {
    window.clearTimeout(settled);
    observer.disconnect();
    root.style.removeProperty("--banner-lift");
    root.style.removeProperty("--banner-height");
  };
}

/**
 * NAMING: this file is deliberately not called "CookieBanner". Ad and annoyance blockers
 * (uBlock Origin and the like) block any file whose address looks like a cookie banner,
 * and in development every file is fetched by name, so the whole site went blank.
 *
 * A joke on cookie consent banners: this site's cookies are the Christmas kind.
 * It leads to the Cookies page, where cookie stickers are hidden.
 */
export default function TreatBanner() {
  const { has } = useStickers();
  const { pathname } = usePageLocation();
  const [dismissed, setDismissed] = useState(wasDismissed);
  const cardOpen = has(SEAL_ID);

  // "Start over" in the sticker book seals the card again, and brings the banner back with it.
  if (!cardOpen && dismissed) setDismissed(false);
  useEffect(() => {
    if (!cardOpen) remember(false);
  }, [cardOpen]);

  const dismiss = () => {
    remember(true);
    setDismissed(true);
  };

  const wanted = cardOpen && !dismissed && pathname !== "/cookies";
  const scrolled = useHasScrolled(wanted);

  if (!wanted || !scrolled) return null;

  return (
    <aside ref={reserveSpace} className={styles.banner} aria-label="Christmas cookie notice">
      <img className={styles.cookie} src={cookie} alt="" />
      <p>This site uses Christmas Cookies.</p>
      <div className={styles.buttons}>
        <Link className={styles.view} to="/cookies" onClick={dismiss}>
          View Christmas Cookie policy
        </Link>
        <button type="button" className={styles.ignore} onClick={dismiss}>
          Ignore
        </button>
      </div>
    </aside>
  );
}
