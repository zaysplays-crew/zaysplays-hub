/**
 * The "Badge Shelf" on My card: everything there is to collect, earned ones first and the rest in grey.
 * Very rare ones stay secret until earned.
 */
import { useState, type ReactNode } from "react";
import { BADGES, badgeShelf, type BadgeKey } from "../../shared/badges";
import { useSession } from "../session/session";
import { BadgeArt } from "./BadgeArt";
import "./BadgeShelf.css";

const formatDay = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** "for adding a bio" → "For adding a bio." */
const sentence = (text: string): string => `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;

export function BadgeShelf(): ReactNode {
  const { me, notices } = useSession();
  const [picked, setPicked] = useState<BadgeKey | null>(null);
  if (!me) return null;

  const shelf = badgeShelf(me.badges ?? []);
  const count = (kind: (typeof shelf)[number]["kind"]): number => shelf.filter((s) => s.kind === kind).length;
  const first = shelf.find((s) => "key" in s);
  const shown = picked ?? (first && "key" in first ? first.key : null);
  const shownEarned = shown !== null && (me.badges ?? []).includes(shown);
  const earnedOn = notices.find((n) => n.badge === shown)?.createdAt;

  return (
    <section className="shelf panel" aria-labelledby="shelf-title">
      <h2 id="shelf-title">
        Badge Shelf ({count("earned")}/{shelf.length})
      </h2>
      <ul className="shelf__grid">
        {shelf.map((slot, i) =>
          "key" in slot ? (
            <li key={slot.key}>
              <button
                type="button"
                className="shelf__slot"
                data-kind={slot.kind}
                aria-pressed={shown === slot.key}
                aria-label={`${BADGES[slot.key].name}, ${slot.kind === "earned" ? "earned" : "not earned yet"}`}
                title={BADGES[slot.key].name}
                onClick={() => setPicked(slot.key)}
              >
                <BadgeArt badge={slot.key} size={40} plain={slot.kind === "locked"} />
              </button>
            </li>
          ) : (
            // Summed up in words below, so screen readers aren't read dozens of blanks.
            <li key={i} aria-hidden="true">
              <span
                className="shelf__slot"
                data-kind={slot.kind}
                title={slot.kind === "hidden" ? "Hidden badge" : "Not revealed yet"}
              >
                {slot.kind === "hidden" ? "?" : ""}
              </span>
            </li>
          ),
        )}
      </ul>
      {shown && (
        <div className="shelf__detail">
          {/* The picked badge, up close. A new key per badge, so a finish never carries over. */}
          <span key={shown} className="shelf__big" data-kind={shownEarned ? "earned" : "locked"}>
            <BadgeArt badge={shown} size={88} plain={!shownEarned} />
          </span>
          <p className="shelf__about" aria-live="polite">
            <strong>{BADGES[shown].name}</strong>
            <em>{BADGES[shown].subtitle}</em>
            <span>{shownEarned ? sentence(BADGES[shown].earnedFor) : BADGES[shown].howTo}</span>
            <small>
              {shownEarned ? (earnedOn ? `Earned ${formatDay(earnedOn)}` : "Earned") : "Not earned yet"}
            </small>
          </p>
        </div>
      )}
      <p className="shelf__legend">
        {count("soon")} not revealed yet. {count("hidden")} marked “?” are hidden: very rare, and secret
        until you earn them.
      </p>
    </section>
  );
}
