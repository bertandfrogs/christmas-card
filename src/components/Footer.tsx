import { Link } from "react-router";
import { useCookieScore } from "../data/eatenCount";
import styles from "./Footer.module.css";

export default function Footer() {
  // How many Christmas cookies the visitor has eaten on the Cookies page.
  const eaten = useCookieScore();
  return (
    <footer className={styles.footer}>
      <span>Sarah and Spencer 2026</span>
      <Link className={styles.link} to="/cookies">
        {eaten > 1 ? `${eaten} cookies` : "Cookies"}
      </Link>
    </footer>
  );
}
