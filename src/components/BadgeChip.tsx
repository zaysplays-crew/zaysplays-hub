/** A badge on the back of a card. Hover, tap or press Enter to see its name and subtitle. */
import type { ReactNode } from "react";
import { BADGES, type BadgeKey } from "../../shared/badges";
import { BadgeArt } from "./BadgeArt";
import { usePopover } from "./usePopover";
import "./BadgeChip.css";

export function BadgeChip({ badge }: { badge: BadgeKey }): ReactNode {
  const { open, panelId, wrapRef, panelRef, shift, wrapProps, toggle } = usePopover("right");
  const { name, subtitle } = BADGES[badge];
  return (
    <span ref={wrapRef} className="badge-wrap" data-open={open} {...wrapProps}>
      <button
        type="button"
        className="badge-chip"
        aria-label={`${name} badge`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        <BadgeArt badge={badge} size={38} />
      </button>
      {open && (
        <span
          ref={panelRef}
          id={panelId}
          className="badge-pop"
          role="group"
          aria-label={`About the ${name} badge`}
          style={shift ? { right: -shift } : undefined}
        >
          <strong>{name}</strong>
          <em>{subtitle}</em>
        </span>
      )}
    </span>
  );
}
