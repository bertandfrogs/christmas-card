import { useRef, useState, type Ref } from "react";
import { deleteSnowflake, useSavedSnowflakes, type SavedSnowflake } from "./gallery";
import { OpenPaper } from "./Paper";
import { savePicture } from "./savePicture";
import styles from "./SnowflakeGallery.module.css";
import pageStyles from "./Snowflakes.module.css";

const savedOn = (snowflake: SavedSnowflake) =>
  new Date(snowflake.id).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });

function Picture({ snowflake, label, ref }: { snowflake: SavedSnowflake; label?: string; ref?: Ref<SVGSVGElement> }) {
  return (
    <svg
      ref={ref}
      className={styles.picture}
      viewBox="-110 -110 220 220"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <g className={pageStyles.paper}>
        <OpenPaper cuts={snowflake.cuts.map((d, id) => ({ id, d }))} />
      </g>
    </svg>
  );
}

/** The button that opens the visitor's own snowflakes, and the gallery itself. */
export default function SnowflakeGallery() {
  const snowflakes = useSavedSnowflakes();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pictureRef = useRef<SVGSVGElement>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [problem, setProblem] = useState("");

  const selected = snowflakes.find((snowflake) => snowflake.id === selectedId);

  const show = (id: number | null) => {
    setSelectedId(id);
    setConfirming(false);
    setProblem("");
  };

  return (
    <>
      <button type="button" className={styles.opener} onClick={() => dialogRef.current?.showModal()}>
        My snowflakes ({snowflakes.length})
      </button>

      <dialog
        ref={dialogRef}
        className={styles.gallery}
        aria-labelledby="snowflake-gallery-title"
        onClose={() => show(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className={styles.inside}>
          <header className={styles.header}>
            <h2 id="snowflake-gallery-title">My snowflakes</h2>
            <button
              type="button"
              className={styles.close}
              onClick={() => dialogRef.current?.close()}
              aria-label="Close"
            >
              ×
            </button>
          </header>

          {selected ? (
            <>
              <Picture ref={pictureRef} snowflake={selected} label={`Snowflake saved ${savedOn(selected)}`} />
              <p className={styles.note} role="status">
                {problem || (confirming ? "Delete this snowflake for good?" : `Saved ${savedOn(selected)}`)}
              </p>
              {confirming ? (
                <div key="confirm" className={pageStyles.buttons}>
                  <button type="button" autoFocus onClick={() => setConfirming(false)}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    className={pageStyles.primary}
                    onClick={() => {
                      if (deleteSnowflake(selected.id)) show(null);
                      else setProblem("The snowflake couldn't be deleted. Try again?");
                    }}
                  >
                    Yes, delete
                  </button>
                </div>
              ) : (
                <div key="actions" className={pageStyles.buttons}>
                  <button type="button" autoFocus onClick={() => show(null)}>
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProblem("");
                      setConfirming(true);
                    }}
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    className={pageStyles.primary}
                    onClick={() => {
                      setProblem("");
                      savePicture(pictureRef.current!).catch(() =>
                        setProblem("The picture couldn't be downloaded. Try again?"),
                      );
                    }}
                  >
                    Download
                  </button>
                </div>
              )}
            </>
          ) : snowflakes.length > 0 ? (
            <ul className={styles.grid}>
              {snowflakes.map((snowflake, i) => (
                <li key={snowflake.id}>
                  <button
                    type="button"
                    onClick={() => show(snowflake.id)}
                    aria-label={`Snowflake ${i + 1} of ${snowflakes.length}, saved ${savedOn(snowflake)}`}
                  >
                    <Picture snowflake={snowflake} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.note}>No snowflakes yet. Cut one, unfold it, and save it here!</p>
          )}
        </div>
      </dialog>
    </>
  );
}
