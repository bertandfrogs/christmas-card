import { useEffect, useState } from "react";

/** How far down the page, in pixels, counts as having scrolled. */
const SCROLLED = 120;

/**
 * True once the visitor has scrolled down the page. The cookie banner and the menu button wait for that,
 * so they do not crowd the note and photo at the top of the card.
 * Pass false to stop watching and start afresh, for instance while the card is sealed.
 */
export function useHasScrolled(watching: boolean): boolean {
  const [scrolled, setScrolled] = useState(false);
  if (!watching && scrolled) setScrolled(false);
  useEffect(() => {
    if (!watching || scrolled) return;
    const check = () => {
      if (window.scrollY > SCROLLED) setScrolled(true);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [watching, scrolled]);
  return scrolled;
}
