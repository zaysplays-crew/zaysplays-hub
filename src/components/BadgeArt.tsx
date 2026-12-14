/** The badge drawings. Colours come from the design tokens. */
import type { ReactNode } from "react";
import type { BadgeKey } from "../../shared/badges";

const INK = "var(--c-ink)";
const PAPER = "var(--c-paper)";
const RED = "var(--c-red)";
const TAXI = "var(--c-taxi)";

/** A beetle caught in the crosshairs. */
function BugBounty(): ReactNode {
  return (
    <>
      <circle cx="32" cy="32" r="30" fill={RED} stroke={INK} strokeWidth="3" />
      <circle cx="32" cy="32" r="20" fill={PAPER} stroke={INK} strokeWidth="2.5" />
      <path d="M32 6V16M32 48V58M6 32H16M48 32H58" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(32 33) scale(0.82)">
        <path
          d="M-6-3L-12-7M-7 3H-13M-6 8L-11 13M6-3L12-7M7 3H13M6 8L11 13M-2-12L-6-16M2-12L6-16"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cy="-9" r="4.6" fill={INK} />
        <ellipse cy="3" rx="8" ry="10" fill={INK} />
        <path d="M0-4V13M-7.6-1.5Q0-5 7.6-1.5" fill="none" stroke={RED} strokeWidth="1.6" />
        <circle cx="-3.6" cy="3" r="1.7" fill={RED} />
        <circle cx="3.6" cy="3" r="1.7" fill={RED} />
        <circle cx="-2.8" cy="8.5" r="1.4" fill={RED} />
        <circle cx="2.8" cy="8.5" r="1.4" fill={RED} />
      </g>
    </>
  );
}

/** An ice cube seen corner-on, cracking down the middle. */
function IceBreaker(): ReactNode {
  return (
    <>
      <circle cx="32" cy="32" r="30" fill="var(--tier-regular-fg)" stroke={INK} strokeWidth="3" />
      {/* Three faces, lightest on top, so it reads as a solid block. */}
      <g stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
        <path d="M32 17 48.5 26.5 32 36 15.5 26.5Z" fill="var(--c-ice-top)" />
        <path d="M15.5 26.5 32 36V55L15.5 45.5Z" fill="var(--c-ice-left)" />
        <path d="M48.5 26.5V45.5L32 55V36Z" fill="var(--c-ice-right)" />
      </g>
      {/* Glints */}
      <path d="M19.5 33v8M23.5 35.5v3" stroke="var(--c-ice-top)" strokeWidth="2" strokeLinecap="round" />
      {/* The crack: across the top, then down the front. */}
      <path
        d="M37 20 30.5 25 36 29.5 32 36 37.5 40.5 30.5 46.5 32 54"
        fill="none"
        stroke={INK}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M32 6v7M19 9.5l4 6M45 9.5l-4 6" stroke={TAXI} strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

const ART: Record<BadgeKey, () => ReactNode> = {
  "bug-bounty": BugBounty,
  "first-post": IceBreaker,
};

/** Decorative on its own: whatever wraps it says which badge it is. */
export function BadgeArt({ badge, size }: { badge: BadgeKey; size: number }): ReactNode {
  const Art = ART[badge];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false">
      <Art />
    </svg>
  );
}
