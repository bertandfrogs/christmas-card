import Sticker from "../stickers/Sticker";
import styles from "./About.module.css";

export default function About() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1>About</h1>
        <Sticker
          id="candy-cane"
          size={56}
          tilt={14}
          className={styles.candyCane}
        />
      </header>
      <div className={styles.faqs}>
        <div className={styles.section}>
          <div className={styles.question}>Who made this?</div>
          <ul>
            <li>
              This site was made by Sarah Smalley and Spencer Wilson. We're both
              software developers, and working together on this project was so
              much fun!!
            </li>
          </ul>
        </div>
        <div className={styles.section}>
          <div className={styles.question}>Did you make this with AI?</div>
          <ul>
            <li>
              We did use Claude as a development tool to help with the basic
              functionality of the site, but the idea, artwork, pictures,
              styles, and text were all hand-made with love.
            </li>
            <li>
              Sarah drew most of the sticker SVGs, but Spencer learned how to
              use Inkscape and helped with a few!
            </li>
            <li>We are against the use of generative AI art.</li>
          </ul>
        </div>
        <div className={styles.section}>
          <div className={styles.question}>Can I look at the code?</div>
          <ul>
            <li>
              Sure! The github repo can be found{" "}
              <a
                href="https://github.com/bertandfrogs/christmas-card"
                target="blank"
              >
                here
              </a>
              .
            </li>
            <li>
              You're welcome to use any part of the code for your own site, just
              make sure to credit us for it, and let us know! We'd love to see
              what you do with it.
            </li>
          </ul>
        </div>
        <div className={styles.section}>
          <div className={styles.question}>
            Have you guys made any other cool sites together?
          </div>
          <ul>
            <li>
              Yes! Check out our simple pixel art editor! It's called{" "}
              <a
                href="https://spencer-scw.github.io/pixel-pint/"
                target="blank"
              >
                Pixel Pint
              </a>
              .
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
