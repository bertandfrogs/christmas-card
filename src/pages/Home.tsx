import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { GALLERIES } from "../data/galleries";
import GallerySection from "../gallery/GallerySection";
import Sticker from "../stickers/Sticker";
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
        <div className={styles.card}>
          {/* A sticker dressed up as decoration on the card's corner. */}
          <Sticker id="holly" size={84} tilt={12} className={styles.holly} />
          <h1>Merry Christmas!</h1>
          <p>This has been a great year for both of us! Spencer is working as a software developer at a startup here in Lehi called Paramify and Sarah's been doing frontend development for a math education website called Everybody Math. Sarah's been out birding as much as possible, while Spencer liked to go disc golfing. We took a trip together to the east coast in the fall, and you'll see several pictures of that below.</p>
          <p>We hope you enjoy our virtual Christmas card! Don't forget to sign the virtual guestbook before you go. We've hidden a couple of secrets around the website, so keep your eyes peeled...</p>
          <p className={styles.signature}>Love, Sarah &amp; Spencer</p>
        </div>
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
      </section>

      {/* The guestbook, when its link is open. */}
      <Outlet />
    </div>
  );
}
