import type { ReactNode } from "react";
import { Link } from "react-router";
import type { TrustResult } from "../../shared/trust";
import { usePopover } from "./usePopover";
import "./TrustPill.css";

export const TRUST_FAQ_PATH = "/quests/how-trust-works";

/** The pill on its own, no popover (for tables and the FAQ). */
export function TierBadge({ tier }: { tier: TrustResult["tier"] }): ReactNode {
  return (
    <span className={`pill pill--${tier.key}`}>
      <span aria-hidden="true">{tier.emoji}</span> {tier.label}
    </span>
  );
}

/**
 * Pill + "why?" popover. Hover (mouse), tap (touch) or Enter/Space (keyboard)
 * opens it; Escape or clicking outside closes it.
 */
export function TrustPill({
  trust,
  name,
  align = "left",
}: {
  trust: TrustResult;
  name: string;
  /** "right" when the pill sits at the right-hand edge: the popover then grows leftwards. */
  align?: "left" | "right";
}): ReactNode {
  const { open, panelId, wrapRef, panelRef, shift, wrapProps, toggle } = usePopover(align);
  const { tier } = trust;
  const shown = [...trust.reasons].sort((a, b) => Number(b.decisive) - Number(a.decisive)).slice(0, 4);

  return (
    <span ref={wrapRef} className="pill-wrap" data-open={open} data-align={align} {...wrapProps}>
      <button
        type="button"
        className={`pill pill--${tier.key}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        <span aria-hidden="true">{tier.emoji}</span> {tier.label}
        <span className="visually-hidden">: why is {name} {tier.label}?</span>
      </button>
      {open && (
        <span
          ref={panelRef}
          id={panelId}
          className="pill-pop"
          role="group"
          aria-label={`Why ${name} is ${tier.label}`}
          style={shift ? (align === "left" ? { left: shift } : { right: -shift }) : undefined}
        >
          <strong className="pill-pop__title">
            {tier.emoji} {tier.label}
          </strong>
          <ul>
            {shown.map((r) => (
              <li key={r.text} data-decisive={r.decisive}>
                {r.text}
              </li>
            ))}
          </ul>
          <Link to={TRUST_FAQ_PATH} className="pill-pop__more">
            How is this calculated? →
          </Link>
        </span>
      )}
    </span>
  );
}
