import { Link } from "react-router";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <span>Sarah and Spencer 2026</span>
      <Link className={styles.link} to="/cookies">
        Cookies
      </Link>
    </footer>
  );
}
