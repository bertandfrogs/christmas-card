import { useEffect } from "react";
import { Link, useLocation } from "react-router";
import { GALLERIES } from "../data/galleries";
import GallerySection from "../gallery/GallerySection";
import IntroCard from "./IntroCard";
import styles from "./Home.module.css";

/** Scrolls to the section named in the URL (for example /#birds), which the router does not do itself. */
function useHashScroll() {
  const { hash, key } = useLocation();
  useEffect(() => {
    if (hash)
      document
        .getElementById(hash.slice(1))
        ?.scrollIntoView({ behavior: "smooth" });
  }, [hash, key]);
}

export default function Home() {
  useHashScroll();

  return (
    <div className="page home">
      <header className={styles.cover}>
        <IntroCard real />
        <p className={styles.tip}>
          Psst: stickers are hiding in this scrapbook. Tap one to peel it off.
        </p>
      </header>

      {GALLERIES.map((gallery) => (
        <GallerySection key={gallery.id} gallery={gallery} />
      ))}

      <section className={styles.more} aria-label="More to do">
        <Link className={styles.door} to="/guestbook">
          <strong>Sign the guestbook</strong>
        </Link>
        <Link className={styles.door} to="/snowflakes">
          <strong>Cut a snowflake</strong>
        </Link>
        <Link className={styles.door} to="/about">
          <strong>About this site</strong>
        </Link>
      </section>
    </div>
  );
}
