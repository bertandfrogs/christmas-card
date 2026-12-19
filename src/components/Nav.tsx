import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import styles from "./Nav.module.css";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/#selfies", label: "Selfies" },
  { to: "/#birds", label: "Birds" },
  { to: "/#misc", label: "Odds & ends" },
  { to: "/guestbook", label: "Guestbook" },
  { to: "/snowflakes", label: "Snowflakes" },
];

/** A row of links on wide screens. On narrow ones, a hamburger button that opens them as a menu. */
export default function Nav() {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // While open, Escape or a tap outside closes the menu.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <nav ref={navRef} className={styles.nav} aria-label="Main">
      <button
        ref={buttonRef}
        type="button"
        className={styles.toggle}
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="nav-links"
        onClick={() => setOpen(!open)}
      >
        <span className={styles.bar} />
        <span className={styles.bar} />
        <span className={styles.bar} />
      </button>
      <div id="nav-links" className={`${styles.links} ${open ? styles.open : ""}`}>
        {LINKS.map(({ to, label }) => (
          <Link key={to} className={styles.link} to={to} onClick={() => setOpen(false)}>
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
