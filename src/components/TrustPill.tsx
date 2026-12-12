import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import type { TrustResult } from "../../shared/trust";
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
export function TrustPill({ trust, name }: { trust: TrustResult; name: string }): ReactNode {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const wrapRef = useRef<HTMLSpanElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const openedByHover = useRef(false);

  // Nudge the popover sideways so it never runs off the screen (360px phones).
  const panelRef = useRef<HTMLSpanElement>(null);
  const [shift, setShift] = useState(0);
  useLayoutEffect(() => {
    if (!open || !panelRef.current || !wrapRef.current) {
      setShift(0);
      return;
    }
    const margin = 12;
    // Not window.innerWidth: phones widen that to fit an overflowing popover before we measure it.
    const screenWidth = document.documentElement.clientWidth;
    // The popover starts at the pill's left edge. offsetWidth ignores the pop-in scaling.
    const left = wrapRef.current.getBoundingClientRect().left;
    const width = panelRef.current.offsetWidth;
    const overRight = left + width - (screenWidth - margin);
    setShift(overRight > 0 ? -Math.min(overRight, left - margin) : 0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent): void => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const { tier } = trust;
  const shown = [...trust.reasons].sort((a, b) => Number(b.decisive) - Number(a.decisive)).slice(0, 4);

  return (
    <span
      ref={wrapRef}
      className="pill-wrap"
      data-open={open}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        window.clearTimeout(hoverTimer.current);
        if (!open) openedByHover.current = true;
        setOpen(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        hoverTimer.current = window.setTimeout(() => setOpen(false), 150);
      }}
    >
      <button
        type="button"
        className={`pill pill--${tier.key}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          if (openedByHover.current) {
            openedByHover.current = false; // hover already opened it, so keep it open
            return;
          }
          setOpen((o) => !o);
        }}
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
          style={shift ? { left: shift } : undefined}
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
