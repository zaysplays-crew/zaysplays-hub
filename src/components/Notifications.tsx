/**
 * The bell in the top bar, the list of notifications, and the "Congratulations" pop-up.
 * The pop-up shows anything unread on its own; tapping an item in the list shows it again.
 */
import { useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";
import { BADGE_KEYS, BADGES } from "../../shared/badges";
import type { Notice } from "../../shared/types";
import { useSession } from "../session/session";
import { BadgeArt } from "./BadgeArt";
import { useToastHold } from "./Toast";
import "./Notifications.css";

const formatDay = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** A native <dialog> that is open for as long as it's on the page. */
function Modal({
  className,
  labelledBy,
  onClose,
  children,
}: {
  className: string;
  labelledBy: string;
  onClose: () => void;
  children: ReactNode;
}): ReactNode {
  const ref = useRef<HTMLDialogElement>(null);
  useToastHold(true);
  // A layout effect, so the dialog closes while still on the page and focus goes back properly.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={className}
      aria-labelledby={labelledBy}
      onClose={(e) => {
        // Escape. (A late event from a dialog that has since reopened is ignored.)
        if (!e.currentTarget.open) onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {children}
    </dialog>
  );
}

const CONFETTI = 90;

/** One short burst (under five seconds) across the whole page. Hidden for reduced motion. */
function Confetti(): ReactNode {
  const pieces = useMemo(
    () =>
      Array.from({ length: CONFETTI }, () => ({
        "--x": `${Math.random() * 100}%`,
        "--delay": `${Math.random() * 1.2}s`,
        "--time": `${2.2 + Math.random() * 1.4}s`,
        "--drift": `${(Math.random() - 0.5) * 30}vw`,
        "--turn": `${360 + Math.random() * 900}deg`,
      })),
    [],
  );
  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((style, i) => (
        <span key={i} style={style as CSSProperties} />
      ))}
    </div>
  );
}

function Celebration({
  notices,
  name,
  onClose,
  onShow,
}: {
  /** One badge gets the big treatment; several share the box as a list. */
  notices: Notice[];
  name: string;
  onClose: () => void;
  onShow: () => void;
}): ReactNode {
  const titleId = useId();
  const showRef = useRef<HTMLButtonElement>(null);
  const [first, ...more] = notices;
  useLayoutEffect(() => {
    // After the dialog has opened and picked its own first focus (the button at the bottom).
    // A long list should still start at the top, so scroll back there.
    const frame = requestAnimationFrame(() => {
      showRef.current?.focus({ preventScroll: true });
      showRef.current?.closest("dialog")?.scrollTo({ top: 0 });
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  if (!first) return null;
  const single = more.length === 0;
  return (
    <Modal className="celebrate" labelledBy={titleId} onClose={onClose}>
      <Confetti />
      <div className="celebrate__box">
        {single && (
          <div className="celebrate__badge">
            <BadgeArt badge={first.badge} size={132} autoPlay />
          </div>
        )}
        <h2 id={titleId}>Congratulations, {name}!</h2>
        {single ? (
          <>
            <p>
              You earned the <strong>{BADGES[first.badge].name}</strong> badge {BADGES[first.badge].earnedFor}.
            </p>
            <p className="celebrate__subtitle">“{BADGES[first.badge].subtitle}”</p>
          </>
        ) : (
          <>
            <p>You earned {notices.length} badges.</p>
            <ul className="celebrate__list">
              {notices.map((n) => (
                <li key={n.id}>
                  <span className="celebrate__art">
                    <BadgeArt badge={n.badge} size={64} autoPlay />
                  </span>
                  <span className="celebrate__text">
                    <strong>{BADGES[n.badge].name}</strong>
                    <em>“{BADGES[n.badge].subtitle}”</em>
                    <small>{BADGES[n.badge].earnedFor}</small>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
        <p className="celebrate__hint">See {single ? "it" : "them"} on the back of your card.</p>
        <div className="celebrate__actions">
          <button ref={showRef} type="button" className="btn btn--taxi" onClick={onShow}>
            Show me on My card <span aria-hidden="true">↻</span>
          </button>
          <button type="button" className="btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}

function BellIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M18 9a6 6 0 0 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 15 18 9ZM10 20a2.2 2.2 0 0 0 4 0" />
    </svg>
  );
}

export function Notifications(): ReactNode {
  const { me, myTrust, notices, markRead } = useSession();
  const navigate = useNavigate();
  const titleId = useId();
  const [listOpen, setListOpen] = useState(false);
  const [oldestFirst, setOldestFirst] = useState(false);
  const [reopened, setReopened] = useState<string | null>(null);

  if (!me || !myTrust?.gate.canView) return null;

  const sorted = [...notices].sort((a, b) =>
    oldestFirst ? a.createdAt.localeCompare(b.createdAt) : b.createdAt.localeCompare(a.createdAt),
  );
  // Oldest first; badges that arrived together follow the order of the catalogue.
  const unread = notices
    .filter((n) => !n.readAt)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || BADGE_KEYS.indexOf(a.badge) - BADGE_KEYS.indexOf(b.badge));
  const tapped = notices.find((n) => n.id === reopened);
  const showing = tapped ? [tapped] : unread;

  const dismiss = (shown: Notice[]): void => {
    setReopened(null);
    const ids = shown.filter((n) => !n.readAt).map((n) => n.id);
    if (ids.length) void markRead(ids);
  };
  const showOnCard = (shown: Notice[]): void => {
    dismiss(shown);
    setListOpen(false);
    navigate("/profile", { state: { showCard: true } });
  };

  return (
    <>
      <button
        type="button"
        className="bell"
        aria-haspopup="dialog"
        aria-label={unread.length ? `Notifications, ${unread.length} unread` : "Notifications"}
        onClick={() => setListOpen(true)}
      >
        <BellIcon />
        {unread.length > 0 && (
          <span className="bell__count" aria-hidden="true">
            {unread.length > 9 ? "9+" : unread.length}
          </span>
        )}
      </button>
      {createPortal(
        <>
          {listOpen && (
            <Modal className="drawer" labelledBy={titleId} onClose={() => setListOpen(false)}>
              <div className="drawer__head">
                <h2 id={titleId}>Notifications</h2>
                <button type="button" className="drawer__close" aria-label="Close notifications" onClick={() => setListOpen(false)}>
                  <span aria-hidden="true">✕</span>
                </button>
              </div>
              {sorted.length === 0 ? (
                <p className="drawer__empty">Nothing yet. Badges you earn show up here.</p>
              ) : (
                <>
                  <button type="button" className="drawer__sort" onClick={() => setOldestFirst((on) => !on)}>
                    <span aria-hidden="true">⇅</span> {oldestFirst ? "Oldest first" : "Newest first"}
                  </button>
                  <ul className="drawer__list">
                    {sorted.map((n) => (
                      <li key={n.id}>
                        <button type="button" data-unread={!n.readAt} onClick={() => setReopened(n.id)}>
                          <BadgeArt badge={n.badge} size={44} />
                          <span className="drawer__text">
                            <strong>New badge: {BADGES[n.badge].name}</strong>
                            <em>{BADGES[n.badge].subtitle}</em>
                            <small>
                              {formatDay(n.createdAt)}
                              {!n.readAt && " · unread"}
                            </small>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Modal>
          )}
          {showing.length > 0 && (
            <Celebration
              key={showing.map((n) => n.id).join()}
              notices={showing}
              name={me.displayName}
              onClose={() => dismiss(showing)}
              onShow={() => showOnCard(showing)}
            />
          )}
        </>,
        document.body,
      )}
    </>
  );
}
