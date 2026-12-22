import type { CSSProperties, ReactNode } from "react";
import { HERO } from "../data/galleries";
import { postAspect } from "../data/photos";
import Caption from "../gallery/Caption";
import Photo from "../gallery/Photo";
import styles from "./Home.module.css";

type Props = {
  /** Marks the one on the page, so the envelope can find where its copy should land. */
  real?: boolean;
  style?: CSSProperties;
  /** Anything stuck on the photo, placed by percentages of it. */
  children?: ReactNode;
};

/** The headline photo as a print. The envelope shows a copy of it behind its letter. */
export default function HeroPrint({ real = false, style, children }: Props) {
  return (
    <figure
      className={styles.hero}
      data-intro-photo={real ? "" : undefined}
      style={{ "--aspect": postAspect(HERO), ...style } as CSSProperties}
    >
      <div className={styles.heroPhoto}>
        <Photo post={HERO} large />
        {children}
      </div>
      <Caption post={HERO} />
    </figure>
  );
}
