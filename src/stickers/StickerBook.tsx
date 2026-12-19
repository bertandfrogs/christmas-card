import { useRef, useState } from "react";
import { SECTION_TITLES, STICKERS, type StickerId, type StickerSection } from "../data/stickers";
import { useStickers } from "./context";
import StickerArt from "./StickerArt";
import styles from "./StickerBook.module.css";

const SECTIONS = (Object.keys(SECTION_TITLES) as StickerSection[])
  .map((section) => ({ section, stickers: STICKERS.filter((s) => s.section === section) }))
  .filter((group) => group.stickers.length > 0);

/** The floating counter, and the book it opens: found stickers, and hints for the rest. */
export default function StickerBook() {
  const { found, has, reset } = useStickers();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [hint, setHint] = useState<{ id: StickerId; level: 0 | 1 } | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const total = STICKERS.length;
  const count = found.size;
  const visible = count > 0;
  const hinted = hint && !has(hint.id) ? STICKERS.find((s) => s.id === hint.id) : undefined;

  const askHint = (id: StickerId) =>
    setHint((current) => (current?.id === id ? { id, level: 1 } : { id, level: 0 }));

  return (
    <>
      <button
        type="button"
        data-sticker-book
        className={`${styles.button} ${visible ? styles.visible : ""}`}
        onClick={() => dialogRef.current?.showModal()}
        aria-label={`Sticker book: ${count} of ${total} found`}
        aria-hidden={!visible}
        tabIndex={visible ? 0 : -1}
      >
        <span key={count} className={styles.count}>
          {count}/{total}
        </span>
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 3h11a3 3 0 0 1 3 3v15H7a2 2 0 0 1-2-2z" fill="currentColor" opacity=".25" />
          <path
            d="M5 19V3h11a3 3 0 0 1 3 3v15H7a2 2 0 0 1 0-4h12M9 3v14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <dialog
        ref={dialogRef}
        className={styles.book}
        aria-labelledby="sticker-book-title"
        onClose={() => {
          setHint(null);
          setConfirmingReset(false);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className={styles.page}>
          <header className={styles.header}>
            <div>
              <h2 id="sticker-book-title">Sticker book</h2>
              <p>{count === total ? "You found them all!" : `${count} of ${total} found`}</p>
            </div>
            <button type="button" className={styles.close} onClick={() => dialogRef.current?.close()} aria-label="Close">
              ×
            </button>
          </header>

          {SECTIONS.map(({ section, stickers }) => (
            <section key={section} className={styles.section}>
              <h3>
                {SECTION_TITLES[section]}{" "}
                <span>
                  {stickers.filter((s) => has(s.id)).length} of {stickers.length}
                </span>
              </h3>
              <ul className={styles.grid}>
                {stickers.map((s) => (
                  <li key={s.id}>
                    {has(s.id) ? (
                      <div className={styles.slot}>
                        <StickerArt id={s.id} />
                        <span className={styles.name}>{s.name}</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className={`${styles.slot} ${styles.missing} ${hint?.id === s.id ? styles.asking : ""}`}
                        onClick={() => askHint(s.id)}
                        aria-label="Missing sticker. Show a hint."
                      >
                        <StickerArt id={s.id} silhouette />
                        <span className={styles.name}>Hint?</span>
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <p className={styles.hint} role="status">
            {hinted
              ? hinted.hints[hint!.level]
              : count < total
                ? "Tap a missing sticker for a hint. Tap again for a bigger hint."
                : ""}
          </p>

          <footer className={styles.footer}>
            {confirmingReset ? (
              <>
                <span>Empty your sticker book and seal the card again?</span>
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    dialogRef.current?.close();
                  }}
                >
                  Yes, start over
                </button>
                <button type="button" onClick={() => setConfirmingReset(false)}>
                  Keep my stickers
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setConfirmingReset(true)}>
                Start over
              </button>
            )}
          </footer>
        </div>
      </dialog>
    </>
  );
}
