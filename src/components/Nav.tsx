import { Link } from "react-router";
import styles from "./Nav.module.css";

export default function Nav() {
  return (
    <nav className={styles.nav}>
      <Link className={styles.link} to="/">
        Home
      </Link>
      <Link className={styles.link} to="/#selfies">
        Selfies
      </Link>
      <Link className={styles.link} to="/#birds">
        Birds
      </Link>
      <Link className={styles.link} to="/#misc">
        Odds &amp; ends
      </Link>
      <Link className={styles.link} to="/guestbook">
        Guestbook
      </Link>
      <Link className={styles.link} to="/snowflakes">
        Snowflakes
      </Link>
      <div>Theme</div>
    </nav>
  );
}
