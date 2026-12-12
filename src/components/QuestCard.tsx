import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Member, Quest } from "../../shared/types";
import { QUEST_KINDS } from "../../shared/types";
import { formatDuration, type TrustResult } from "../../shared/trust";
import { TRUST_ROLES } from "../../shared/discord-config";
import { useSession } from "../session/session";
import { useToast } from "./Toast";
import { useConfirm } from "./ConfirmDialog";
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

/** "6 yrs 2 mos" → years on one line, months on the next, so a wrapped box never splits "2 / mos". */
function Duration({ days }: { days: number }): ReactNode {
  const parts = formatDuration(days).match(/\d+ [a-z]+/g) ?? [formatDuration(days)];
  return (
    <>
      {parts.map((part, i) => (
        <span key={part} className="quest__stat-line">
          {i > 0 && " "}
          {part}
        </span>
      ))}
    </>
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
}: {
  quest: Quest;
  author: Member;
  trust: TrustResult;
  /** Given only when the viewer may take this card down (their own, or staff). */
  onRemove?: () => void;
}): ReactNode {
  const { mode, me } = useSession();
  const demo = mode === "demo";
  const isMine = me?.id === author.id;
  const toast = useToast();
  const confirm = useConfirm();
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

  /**
   * Portfolio links are written by members, so we always show the full address and ask first.
   * It's a last line of defence in case a bad link ever slips past the checks on save.
   * (A button, not a plain link, so middle-click and "open in new tab" can't skip the question.)
   */
  const openPortfolio = async (url: string): Promise<void> => {
    const ok = await confirm({
      title: "Leave the board?",
      message: (
        <>
          <p>
            You're about to open a link that {isMine ? "you" : author.displayName} added:
          </p>
          <p className="confirm__link">{url}</p>
          <p>Only carry on if it looks right to you. Want to go there?</p>
        </>
      ),
      confirmLabel: "Yes, open it",
      cancelLabel: "No, stay here",
    });
    if (ok) window.open(url, "_blank", "noopener,noreferrer");
  };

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
              onClick={() => setExpanded((open) => !open)}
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

        {/* ── BACK: the person ───────────────────────── */}
        <div className="quest__face quest__face--back" inert={!flipped}>
          <div className="quest__person">
            <Avatar member={author} size={56} />
            <div>
              <h3 className="quest__person-name">{author.displayName}</h3>
              <p className="quest__handle">@{author.handle}</p>
            </div>
          </div>
          <TrustPill trust={trust} name={author.displayName} />
          <p className="quest__bio">{author.bio || "No bio yet."}</p>
          <dl className="quest__stats">
            <div>
              <dt>Level</dt>
              <dd className="quest__stat-big">{trust.level}</dd>
            </div>
            <div>
              <dt>In server</dt>
              <dd><Duration days={trust.daysInServer} /></dd>
            </div>
            <div>
              <dt>Account</dt>
              <dd><Duration days={trust.accountAgeDays} /></dd>
            </div>
          </dl>
          {trust.notableRoles.length > 0 && (
            <ul className="quest__roles" aria-label="Server roles">
              {trust.notableRoles.slice(0, 4).map((k) => (
                <li key={k}>{TRUST_ROLES[k].name}</li>
              ))}
            </ul>
          )}
          <div className="quest__actions">
            {demo ? (
              <button type="button" className="btn btn--taxi" aria-disabled="true" title="Demo member: no real Discord account">
                DM on Discord
              </button>
            ) : (
              <a className="btn btn--taxi" href={`https://discord.com/users/${author.id}`} target="_blank" rel="noopener noreferrer">
                DM on Discord
              </a>
            )}
            {author.portfolioUrl && /^https?:\/\//i.test(author.portfolioUrl) ? (
              <button type="button" className="btn" onClick={() => void openPortfolio(author.portfolioUrl ?? "")}>
                Portfolio
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--empty"
                onClick={() =>
                  toast(
                    isMine
                      ? "You haven't added a portfolio yet. Add one on the “My card” page."
                      : `${author.displayName} hasn't added a portfolio yet. Try asking them over DM!`,
                  )
                }
              >
                Portfolio
              </button>
            )}
          </div>
          <button ref={toFrontBtn} type="button" className="quest__flip" onClick={() => flip(false)}>
            <span aria-hidden="true">↻</span> Back to the quest
          </button>
          {onRemove && (
            <button type="button" className="quest__remove" onClick={onRemove}>
              Take this quest down
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
