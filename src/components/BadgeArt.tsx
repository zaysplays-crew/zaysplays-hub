/** The badge drawings. Colours come from the design tokens. */
import { useId, type ReactNode } from "react";
import { BADGES, type BadgeKey } from "../../shared/badges";
import { Foil } from "./Foil";

const INK = "var(--c-ink)";
const PAPER = "var(--c-paper)";
const RED = "var(--c-red)";
const TAXI = "var(--c-taxi)";
const SEA = "var(--c-sea)";
const PINK = "var(--c-pin)";
const PURPLE = "var(--tier-og-fg)";

/** The usual ink outline. */
const LINE = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Rounded silhouette of the ice cube. */
const ICE =
  "M28.97,18.75 Q32,17 35.03,18.75 L45.47,24.75 Q48.5,26.5 48.5,30 L48.5,42 Q48.5,45.5 45.47,47.25 L35.03,53.25 Q32,55 28.97,53.25 L18.53,47.25 Q15.5,45.5 15.5,42 L15.5,30 Q15.5,26.5 18.53,24.75Z";
/** Scalloped seal. Foil.css masks the shine to this same outline. */
const SEAL =
  "M60.6,32 Q64.7,37.77 58.88,41.78 Q60.75,48.6 53.91,50.38 Q53.34,57.43 46.3,56.77 Q43.36,63.2 36.97,60.17 Q32,65.2 27.03,60.17 Q20.64,63.2 17.7,56.77 Q10.66,57.43 10.09,50.38 Q3.25,48.6 5.12,41.78 Q-0.7,37.77 3.4,32 Q-0.7,26.23 5.12,22.22 Q3.25,15.4 10.09,13.62 Q10.66,6.57 17.7,7.23 Q20.64,0.8 27.03,3.83 Q32,-1.2 36.97,3.83 Q43.36,0.8 46.3,7.23 Q53.34,6.57 53.91,13.62 Q60.75,15.4 58.88,22.22 Q64.7,26.23 60.6,32Z";
const RAYS =
  "M18 47L2 47M19.07 41.64L4.28 35.52M22.1 37.1L10.79 25.79M26.64 34.07L20.52 19.28M32 33L32 17M37.36 34.07L43.48 19.28M41.9 37.1L53.21 25.79M44.93 41.64L59.72 35.52M46 47L62 47";
const AWNING = "M15 11h34l5 11q-3.700 5-7.300 0-3.700 5-7.400 0-3.600 5-7.300 0-3.700 5-7.300 0-3.700 5-7.400 0-3.600 5-7.300 0Z";
const WORM = "M52 29q-4 4 0 6t-1 7";
const GOLD = ["--c-gold-dark", "--c-gold-light", "--c-gold", "--c-gold-shine", "--c-gold-shade"];

/** Gradients and clip paths need ids that are unique on the page. */
function useSvgId(): string {
  return useId().replace(/[^\w-]/g, "");
}

function Disc({ fill }: { fill: string }): ReactNode {
  return <circle cx="32" cy="32" r="30" fill={fill} stroke={INK} strokeWidth="3" />;
}

/** A beetle caught in the crosshairs. */
function BugBounty(): ReactNode {
  return (
    <>
      <Disc fill={RED} />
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

/** An ice cube seen corner-on, cracking down the middle. The crack is its only dark line. */
function IceBreaker(): ReactNode {
  const clip = useSvgId();
  return (
    <>
      <clipPath id={clip}>
        <path d={ICE} />
      </clipPath>
      <Disc fill="var(--tier-regular-fg)" />
      {/* Three faces, lightest on top, so it reads as a solid block. */}
      <g clipPath={`url(#${clip})`}>
        <path d="M32 17 48.5 26.5 32 36 15.5 26.5Z" fill="var(--c-ice-top)" />
        <path d="M15.5 26.5 32 36V55L15.5 45.5Z" fill="var(--c-ice-left)" />
        <path d="M32 36 48.5 26.5V45.5L32 55Z" fill="var(--c-ice-right)" />
        <path d="M15.5 26.5 32 36 48.5 26.5M32 36V55" fill="none" stroke="var(--c-ice-seam)" strokeWidth="1.6" />
      </g>
      <path d={ICE} fill="none" stroke="var(--c-ice-edge)" strokeWidth="1.8" />
      {/* Glints */}
      <path d="M19.5 33v8M23.5 35.5v3" stroke={PAPER} strokeWidth="2" strokeLinecap="round" />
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

/** A taxi meter with its flag just turned down. */
function MeterDown(): ReactNode {
  return (
    <>
      <Disc fill={TAXI} />
      <path
        d="M40 13q12 2 13 17M48.5 27.5 53 32l3.5-5.5"
        fill="none"
        stroke={INK}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="10" y="20" width="31" height="31" rx="6" fill={INK} />
      <rect x="14" y="25" width="23" height="13" rx="2.5" fill="var(--tier-trusted-bg)" />
      <path d="M18 29v5M23 29v5M28.5 33.5v.5M33 29v5" stroke={SEA} strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="18" cy="45" r="2.3" fill={PAPER} />
      <circle cx="25.5" cy="45" r="2.3" fill={PAPER} />
      <circle cx="33" cy="45" r="2.3" fill={TAXI} />
      <path d="M41 37l8 7" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <circle cx="41" cy="37" r="3" fill={PAPER} {...LINE} />
      <g transform="rotate(40 49 47)">
        <rect x="42" y="42" width="15" height="11" rx="2" fill={RED} {...LINE} />
        <path d="M46 47.5h7" stroke={PAPER} strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </>
  );
}

/** A shop with its rolling shutter going up. */
function ShutterUp(): ReactNode {
  return (
    <>
      <Disc fill={SEA} />
      <rect x="15" y="21" width="34" height="33" rx="2" fill={INK} />
      <rect x="18" y="35" width="28" height="19" fill={TAXI} />
      <rect x="18" y="23" width="28" height="13" fill="var(--c-paper-2)" />
      <path d="M18 27h28M18 31h28" stroke={INK} strokeWidth="1.3" opacity="0.55" />
      <rect x="16.5" y="35" width="31" height="3.5" rx="1.5" fill={INK} />
      <path
        d="M26 49l6-6 6 6"
        fill="none"
        stroke={INK}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d={AWNING} fill={PAPER} {...LINE} />
      <path d="M22 12l-2.5 10M32 12v10M42 12l2.5 10" stroke={PINK} strokeWidth="5" />
      <path d={AWNING} fill="none" {...LINE} />
    </>
  );
}

/** A name tag on a lanyard. */
function NiceToMeetYou(): ReactNode {
  return (
    <>
      <Disc fill={PURPLE} />
      <path d="M20 5l10 16M44 5 34 21" stroke={TAXI} strokeWidth="4" strokeLinecap="round" />
      <rect x="14" y="20" width="36" height="34" rx="5" fill={PAPER} {...LINE} />
      <path d="M14 29v-4a5 5 0 0 1 5-5h26a5 5 0 0 1 5 5v4Z" fill={PINK} {...LINE} />
      <rect x="27.5" y="17" width="9" height="6" rx="2" fill={PAPER} {...LINE} />
      <circle cx="32" cy="38.5" r="7" fill={TAXI} {...LINE} />
      <circle cx="29.5" cy="37" r="1.2" fill={INK} />
      <circle cx="34.5" cy="37" r="1.2" fill={INK} />
      <path d="M28.8 40.5q3.2 3.2 6.4 0" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M23 49.5h18" stroke={INK} strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
    </>
  );
}

/** A painting on an easel. */
function ShowDontTell(): ReactNode {
  return (
    <>
      <Disc fill={PINK} />
      <path d="M32 9v7M22 44l-6 13M42 44l6 13M32 44v11" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
      <rect x="13" y="16" width="38" height="29" rx="3" fill={PAPER} {...LINE} />
      <rect x="17" y="20" width="30" height="21" fill="var(--c-ice-left)" />
      <circle cx="39" cy="27" r="4" fill={TAXI} stroke={INK} strokeWidth="1.5" />
      <path d="M17 41 27 28l8 13Z" fill={SEA} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M29 41 38 32l9 9Z" fill="var(--c-art-green)" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="17" y="20" width="30" height="21" fill="none" stroke={INK} strokeWidth="2" />
      <path
        d="M51 8l1.6 4.4L57 14l-4.4 1.6L51 20l-1.6-4.4L45 14l4.4-1.6Z"
        fill={TAXI}
        stroke={INK}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </>
  );
}

/** A bird with its worm at sunrise, on a gold seal. */
function EarlyBird(): ReactNode {
  const id = useSvgId();
  return (
    <>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: PURPLE }} />
          <stop offset="0.55" style={{ stopColor: PINK }} />
          <stop offset="1" style={{ stopColor: "var(--c-art-orange)" }} />
        </linearGradient>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="1" y2="1">
          {GOLD.map((token, i) => (
            <stop key={token} offset={i / (GOLD.length - 1)} style={{ stopColor: `var(${token})` }} />
          ))}
        </linearGradient>
        <clipPath id={`${id}in`}>
          <circle cx="32" cy="32" r="24" />
        </clipPath>
      </defs>
      <path d={SEAL} fill={`url(#${id}rim)`} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="32" cy="32" r="24" fill={`url(#${id}sky)`} />
      <g clipPath={`url(#${id}in)`}>
        <path d={RAYS} stroke={TAXI} strokeWidth="2.4" opacity="0.55" strokeLinecap="round" />
        <circle cx="32" cy="47" r="12" fill={TAXI} />
        <path d="M4 50q14-7 28 0t28 0v12H4Z" fill="var(--tier-trusted-fg)" {...LINE} />
        <path d="M17 36 8 31l3 7-6 3 11 2Z" fill="var(--c-art-wing)" {...LINE} />
        <path d="M29 46v6M36 45v7M26 52h6M33 52h6" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        <path
          d="M14 39c0-9 8-12 15-11 0-7 4-11 10-11s9 4 9 10c0 12-7 20-18 20-9 0-16-3-16-8Z"
          fill="var(--c-art-bird)"
          {...LINE}
        />
        <path d="M24 46c4 2 14 1 18-8-3 3-12 2-18 8Z" fill="var(--c-ice-top)" />
        <path d="M20 37q8-7 15 0-3 8-10 6-4-2-5-6Z" fill="var(--c-art-wing)" {...LINE} />
        <circle cx="40" cy="25" r="3.4" fill={PAPER} stroke={INK} strokeWidth="1.5" />
        <circle cx="40.8" cy="25.3" r="1.9" fill={INK} />
        <circle cx="41.5" cy="24.4" r="0.7" fill={PAPER} />
        <path d="M47 24l9 4-9 3Z" fill="var(--c-art-beak)" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <path d={WORM} fill="none" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
        <path d={WORM} fill="none" stroke="var(--c-art-worm)" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <circle cx="32" cy="32" r="24" fill="none" stroke={INK} strokeWidth="2" />
    </>
  );
}

const ART: Record<BadgeKey, () => ReactNode> = {
  "bug-bounty": BugBounty,
  "first-post": IceBreaker,
  "meter-down": MeterDown,
  "shutter-up": ShutterUp,
  "nice-to-meet-you": NiceToMeetYou,
  "show-dont-tell": ShowDontTell,
  "early-bird": EarlyBird,
};

/** Decorative on its own: whatever wraps it says which badge it is. */
export function BadgeArt({
  badge,
  size,
  plain = false,
  autoPlay = false,
}: {
  badge: BadgeKey;
  size: number;
  /** Switches off the special finish (for badges not earned yet). */
  plain?: boolean;
  /** Shows off the finish once when it appears. */
  autoPlay?: boolean;
}): ReactNode {
  const Art = ART[badge];
  const svg = (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" focusable="false">
      <Art />
    </svg>
  );
  return BADGES[badge].finish === "foil" && !plain ? <Foil autoPlay={autoPlay}>{svg}</Foil> : svg;
}
