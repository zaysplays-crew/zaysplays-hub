import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Member, Quest } from "../../shared/types";
import { PRICE_UNITS, QUEST_KINDS } from "../../shared/types";
import { formatRupees } from "../../shared/price";
import type { TrustResult } from "../../shared/trust";
import { useSession } from "../session/session";
import { CardBack } from "./CardBack";
import { levelCards } from "./levelCards";
import { Avatar } from "./Avatar";
import { TrustPill } from "./TrustPill";
import "./QuestCard.css";

const DAY = 86_400_000;

/** A plain speech bubble: "send a message". */
function MessageIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M21 11.5a8.4 8.4 0 0 1-8.8 8.3 9 9 0 0 1-3.4-.7L3.5 20.5l1.6-4.6A8 8 0 0 1 3.5 11.5 8.5 8.5 0 0 1 12 3.2a8.5 8.5 0 0 1 9 8.3Z" />
    </svg>
  );
}

function TrashIcon(): ReactNode {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 12a2 2 0 0 0 2 1.8h7a2 2 0 0 0 2-1.8l1-12M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" />
    </svg>
  );
}

function PinIcon({ filled }: { filled: boolean }): ReactNode {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M9 3h6l-1 6 3.5 3.5v2h-11v-2L10 9 9 3Z" />
      <path d="M12 14.5V21" />
    </svg>
  );
}

function daysLeft(expiresAt: string): number {
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / DAY));
}

/**
 * Flip card. Front = the quest. Back = who posted it and why you can trust them.
 * The hidden side is `inert`, so keyboard and screen-reader users only meet the visible one.
 */
export function QuestCard({
  quest,
  author,
  trust,
  onRemove,
  onTogglePin,
  pinned = false,
}: {
  quest: Quest;
  author: Member;
  trust: TrustResult;
  /** Given only when the viewer may take this card down (their own, or staff). */
  onRemove?: () => void;
  /** Given only to staff. */
  onTogglePin?: () => void;
  /** Mark it as pinned (the board does this on "All quests"). */
  pinned?: boolean;
}): ReactNode {
  const { mode, me, noteFlip } = useSession();
  const demo = mode === "demo";
  const isMine = me?.id === author.id;
  const [flipped, setFlipped] = useState(false);
  const detailsRef = useRef<HTMLParagraphElement>(null);
  const detailsId = useId();
  const [expanded, setExpanded] = useState(false);
  /** Is the text taller than the 4 lines we show? Then offer "Read more". */
  const [truncated, setTruncated] = useState(false);
  const [fullHeight, setFullHeight] = useState(0);
  const toBackBtn = useRef<HTMLButtonElement>(null);
  const toFrontBtn = useRef<HTMLButtonElement>(null);
  const kind = QUEST_KINDS[quest.kind];
  const left = daysLeft(quest.expiresAt);

  // Measure the text, and again whenever the card's width changes (rotating a phone, resizing).
  useLayoutEffect(() => {
    const el = detailsRef.current;
    if (!el) return;
    const measure = (): void => {
      const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 24;
      setFullHeight(el.scrollHeight);
      setTruncated(el.scrollHeight > lineHeight * 4 + 2);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [quest.details]);

  const flip = (toBack: boolean): void => {
    setFlipped(toBack);
    if (toBack) noteFlip();
    // Move focus to the button on the newly visible side.
    requestAnimationFrame(() => (toBack ? toFrontBtn : toBackBtn).current?.focus());
  };

  return (
    <article className="quest" data-kind={quest.kind} data-flipped={flipped} aria-label={`${kind.label}: ${quest.title}`}>
      <div className="quest__inner">
        {/* ── FRONT: the quest ───────────────────────── */}
        <div className="quest__face quest__face--front" inert={flipped}>
          <div className="quest__top">
            <span className="quest__kind">
              <span aria-hidden="true">{kind.emoji}</span> {kind.label}
            </span>
            <span className="quest__expiry" title="Cards expire after 30 days to keep the board fresh">
              ⏳ {left === 0 ? "expires today" : `${left}d left`}
            </span>
          </div>
          {pinned && (
            <p className="quest__pinned">
              <span aria-hidden="true">📌</span> Pinned
            </p>
          )}
          <h3 className="quest__title">{quest.title}</h3>
          <p
            ref={detailsRef}
            id={detailsId}
            className="quest__details"
            data-open={expanded}
            data-truncated={truncated}
            style={expanded && fullHeight ? { maxHeight: fullHeight } : undefined}
          >
            {quest.details}
          </p>
          {truncated && (
            <button
              type="button"
              className="quest__more"
              aria-expanded={expanded}
              aria-controls={detailsId}
              onClick={(e) => {
                // Hold the neighbours at their height first, so only this card grows.
                const grid = e.currentTarget.closest<HTMLElement>(".board-grid");
                if (!expanded && grid) levelCards(grid);
                setExpanded(!expanded);
              }}
            >
              {expanded ? "Show less" : "Read more"} <svg className="quest__more-chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          )}
          <ul className="quest__meta" aria-label="Details">
            <li>{quest.engagement}</li>
            <li>{quest.workMode}</li>
            {quest.location && <li>📍 {quest.location}</li>}
          </ul>
          {quest.tags.length > 0 && (
            <ul className="quest__tags" aria-label="Tags">
              {quest.tags.map((t) => (
                <li key={t}>#{t}</li>
              ))}
            </ul>
          )}
          {quest.price && (
            <p className="quest__price">
              <span className="quest__price-label">{kind.priceLabel}</span>
              <span className="quest__price-tag">
                <strong>{formatRupees(quest.price.amount)}</strong> {PRICE_UNITS[quest.price.unit]}
              </span>
            </p>
          )}
          <div className="quest__by">
            <Avatar member={author} size={36} />
            <span className="quest__by-text">
              <span className="quest__by-name" title={author.displayName}>
                {author.displayName}
              </span>
              <span className="quest__by-handle">@{author.handle}</span>
            </span>
            <TrustPill trust={trust} name={author.displayName} />
          </div>
          <div className="quest__foot">
            <button ref={toBackBtn} type="button" className="quest__flip" onClick={() => flip(true)}>
              Who's this? <span aria-hidden="true">↻</span>
            </button>
            <div className="quest__tools">
              {onTogglePin && (
                <button
                  type="button"
                  className="quest__tool"
                  aria-pressed={Boolean(quest.pinnedAt)}
                  aria-label={`Pin “${quest.title}” to the top`}
                  title={quest.pinnedAt ? "Unpin" : "Pin to the top"}
                  onClick={onTogglePin}
                >
                  <PinIcon filled={Boolean(quest.pinnedAt)} />
                </button>
              )}
              {onRemove && (
                <button
                  type="button"
                  className="quest__tool quest__tool--remove"
                  aria-label={`Take down “${quest.title}”`}
                  title="Take this quest down"
                  onClick={onRemove}
                >
                  <TrashIcon />
                </button>
              )}
              {!isMine &&
                (demo ? (
                  <span
                    className="quest__dm"
                    role="img"
                    aria-label="Message (not available for demo members)"
                    title="Demo member: no real Discord account"
                  >
                    <MessageIcon />
                  </span>
                ) : (
                  <a
                    className="quest__dm"
                    href={`https://discord.com/users/${author.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Message ${author.displayName} on Discord (opens Discord)`}
                    title="Message on Discord"
                  >
                    <MessageIcon />
                  </a>
                ))}
            </div>
          </div>
        </div>

        {/* ── BACK: the person ───────────────────────── */}
        <div className="quest__face quest__face--back" inert={!flipped}>
          <CardBack author={author} trust={trust} />
          {/* Same row as "Who's this?" on the front, so the flip control stays put. */}
          <div className="quest__foot">
            <button ref={toFrontBtn} type="button" className="quest__flip" onClick={() => flip(false)}>
              <span aria-hidden="true">↻</span> Back to the quest
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
