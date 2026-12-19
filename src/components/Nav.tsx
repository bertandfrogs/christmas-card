import { Link } from "react-router";
import styles from "./Nav.module.css";

export default function Nav() {
  return (
    <nav className={styles.nav}>
      <Link className={styles.link} to="/">
        Home
      </Link>
      <Link className={styles.link} to="/cookies">
        Cookies
      </Link>
    </nav>
  );
}
