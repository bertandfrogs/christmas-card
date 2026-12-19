import type { CSSProperties } from "react";
import styles from "./Snowfall.module.css";

// Small repeatable random numbers, so the flakes land in the same places on every render.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const random = seeded(2026);
const FLAKES = Array.from({ length: 30 }, () => ({
  "--x": `${(random() * 100).toFixed(1)}%`,
  "--size": `${(3 + random() * 5).toFixed(1)}px`,
  "--time": `${(9 + random() * 11).toFixed(1)}s`,
  "--delay": `${(-random() * 20).toFixed(1)}s`,
  "--drift": `${((random() - 0.5) * 80).toFixed(0)}px`,
  "--alpha": (0.35 + random() * 0.5).toFixed(2),
})) as CSSProperties[];

/** Decorative falling snow that fills its nearest positioned parent. */
export default function Snowfall() {
  return (
    <div className={styles.snow} aria-hidden="true">
      {FLAKES.map((style, i) => (
        <span key={i} style={style} />
      ))}
    </div>
  );
}
