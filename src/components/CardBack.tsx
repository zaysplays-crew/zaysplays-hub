/**
 * The back of a card: who posted it and why you can trust them.
 * Used by the flip card on the board and by the live preview on "My card".
 */
import type { ReactNode } from "react";
import { BADGES } from "../../shared/badges";
import { TRUST_ROLES } from "../../shared/discord-config";
import { formatDuration, type TrustResult } from "../../shared/trust";
import type { Member } from "../../shared/types";
import { useSession } from "../session/session";
import { Avatar } from "./Avatar";
import { BadgeArt } from "./BadgeArt";
import { useConfirm } from "./ConfirmDialog";
import { useToast } from "./Toast";
import { TrustPill } from "./TrustPill";
import "./QuestCard.css";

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

export function CardBack({ author, trust }: { author: Member; trust: TrustResult }): ReactNode {
  const { mode, me } = useSession();
  const demo = mode === "demo";
  const isMine = me?.id === author.id;
  const toast = useToast();
  const confirm = useConfirm();
  const badges = author.badges ?? [];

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

  return (
    <>
      <div className="quest__person">
        <Avatar member={author} size={56} />
        <div className="quest__person-text">
          <h3 className="quest__person-name">{author.displayName}</h3>
          <p className="quest__handle">@{author.handle}</p>
        </div>
        {badges.length > 0 && (
          <ul className="quest__badges" aria-label="Badges">
            {badges.map((key) => (
              <li key={key}>
                <button
                  type="button"
                  aria-label={`${BADGES[key].name} badge`}
                  title={BADGES[key].name}
                  onClick={() => toast(BADGES[key].name, { detail: BADGES[key].subtitle })}
                >
                  <BadgeArt badge={key} size={38} />
                </button>
              </li>
            ))}
          </ul>
        )}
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
    </>
  );
}
