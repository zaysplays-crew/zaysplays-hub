/**
 * The badges on the back of a card: the first six in a row, and a "+n" button that drops down
 * the rest.
 */
import type { ReactNode } from "react";
import type { BadgeKey } from "../../shared/badges";
import { BadgeChip } from "./BadgeChip";
import { usePopover } from "./usePopover";
import "./BadgeChip.css";

/** How many badges show without opening "+n". */
const TOP_BADGES = 6;

function MoreBadges({ badges }: { badges: BadgeKey[] }): ReactNode {
  const { open, panelId, wrapRef, panelRef, shift, wrapProps, toggle } = usePopover("right");
  const label = `${badges.length} more ${badges.length === 1 ? "badge" : "badges"}`;
  return (
    // "badge-wrap" too, so the card lifts above its neighbours while this is open.
    <span ref={wrapRef} className="badge-wrap" data-open={open} {...wrapProps}>
      <button
        type="button"
        className="badge-chip badge-chip--more"
        aria-label={label}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        <span aria-hidden="true">+{badges.length}</span>
      </button>
      {open && (
        <span
          ref={panelRef}
          id={panelId}
          className="badge-more"
          role="group"
          aria-label={label}
          style={shift ? { right: -shift } : undefined}
        >
          {badges.map((key) => (
            <BadgeChip key={key} badge={key} />
          ))}
        </span>
      )}
    </span>
  );
}

export function BadgeRow({ badges }: { badges: BadgeKey[] }): ReactNode {
  if (badges.length === 0) return null;
  const rest = badges.slice(TOP_BADGES);
  return (
    <ul className="badge-row" aria-label="Badges">
      {badges.slice(0, TOP_BADGES).map((key) => (
        <li key={key}>
          <BadgeChip badge={key} />
        </li>
      ))}
      {rest.length > 0 && (
        <li>
          <MoreBadges badges={rest} />
        </li>
      )}
    </ul>
  );
}
