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

/** Yin and yang in the board's two quest colours: looking and hiring. */
function BothSides(): ReactNode {
  return (
    <>
      <circle cx="32" cy="32" r="30" fill={RED} />
      <path d="M32 2A30 30 0 0 1 32 62A15 15 0 0 1 32 32A15 15 0 0 0 32 2Z" fill={SEA} />
      <path d="M32 62A15 15 0 0 1 32 32A15 15 0 0 0 32 2" fill="none" stroke={INK} strokeWidth="2.2" />
      <circle cx="32" cy="32" r="30" fill="none" stroke={INK} strokeWidth="3" />
      <circle cx="32" cy="17" r="5" fill={SEA} stroke={PAPER} strokeWidth="2.4" />
      <circle cx="32" cy="47" r="5" fill={RED} stroke={PAPER} strokeWidth="2.4" />
    </>
  );
}

/** A tapri glass of cutting chai, filled right to the bottom. */
function CuttingChai(): ReactNode {
  const body = "M19 25h26l-4.160 30H23.160Z";
  const steam = { fill: "none", stroke: "var(--tier-regular-fg)", strokeLinecap: "round" } as const;
  return (
    <>
      <Disc fill="var(--tier-regular-bg)" />
      {/* Two wisps of steam, one big and one small. */}
      <path d="M28 21q-3.500-3.500 0-7t0-7" strokeWidth="2.800" {...steam} />
      <path d="M37 21q-2.500-2.500 0-5t0-5" strokeWidth="2.200" {...steam} />
      <path d={body} fill={PAPER} />
      <path d="M19.830 31h24.340L40.840 55H23.160Z" fill="var(--c-art-chai)" />
      <path d="M19.830 31h24.340l-.400 3.500H20.230Z" fill="var(--c-art-foam)" />
      {/* The ribs of the glass. */}
      <path
        d="M25 41.500 23.800 51M29.600 41.500 29.200 51M34.400 41.500l.400 9.500M39 41.500 40.200 51"
        stroke="var(--c-white)"
        strokeWidth="1.600"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path d={body} fill="none" {...LINE} />
    </>
  );
}

/** A takeaway coffee with the order on its sleeve. */
function RegularCustomer(): ReactNode {
  return (
    <>
      <Disc fill={SEA} />
      <path d="M18.500 18.500h27L42 56H22Z" fill="var(--c-white)" {...LINE} />
      <path d="M18.500 27h27L44 45H20Z" fill="var(--c-art-sleeve)" {...LINE} />
      {/* "LATTE", drawn as lines so it looks the same everywhere. */}
      <path
        d="M21.100 32.500v7h3M25.800 39.500l1.500-7 1.500 7M26.400 37.050h1.800M30.500 32.500h3M32 32.500v7M35.200 32.500h3M36.700 32.500v7M42.900 32.500h-3v7h3M39.900 36h2.400"
        fill="none"
        stroke="var(--c-white)"
        strokeWidth="1.600"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* The lid. */}
      <rect x="21" y="8" width="22" height="5" rx="2" fill={INK} {...LINE} />
      <rect x="16.500" y="12.500" width="31" height="6" rx="2.500" fill={INK} {...LINE} />
      <path d="M20 15h12" stroke="var(--c-white)" strokeWidth="1.200" strokeLinecap="round" opacity="0.5" />
    </>
  );
}

/** A price tag reading ₹150: "dedh sau". */
function PriceTag(): ReactNode {
  const string = { fill: "none", stroke: TAXI, strokeWidth: 2.4, strokeLinecap: "round" } as const;
  return (
    <>
      <Disc fill={RED} />
      <g transform="rotate(-14 32 32)">
        {/* The loose end of the string goes first, so the tag covers it. */}
        <path d="M7 23C5.500 17 10 13.500 15 14.500S21 20 21 24" {...string} />
        <path d="M6 32 17 18h35a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H17Z" fill={PAPER} {...LINE} />
        <circle cx="15" cy="32" r="3" fill={INK} />
        {/* The end that comes out of the hole lies on top. */}
        <path d="M15 32C11 29 8 26.500 7 23" {...string} />
        <g fill="none" stroke={INK} strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round">
          {/* The rupee stands a little taller than the figures, on the same baseline. */}
          <path d="M22 25h7.500M22 28.500h7.500M24 25c5 0 5 7.500 0 7.500h-2l6 4.500" />
          <path d="M32 29l2.500-2v10" />
          <path d="M43 27h-5l-.500 4.500c4-1.500 6 .500 5.500 2.800-.500 3-4 3.400-6 1.700" />
          <path d="M49 27c-4.300 0-4.300 10 0 10s4.300-10 0-10Z" />
        </g>
      </g>
    </>
  );
}

/** A newspaper held up with a push pin. */
function FrontPage(): ReactNode {
  return (
    <>
      <Disc fill="var(--c-art-orange)" />
      <g transform="rotate(-5 32 34)">
        <rect x="14" y="18" width="36" height="37" rx="3" fill={PAPER} {...LINE} />
        <path d="M20 28h18" stroke={INK} strokeWidth="4.500" strokeLinecap="round" />
        <rect x="19" y="34" width="13" height="11" rx="1" fill={SEA} stroke={INK} strokeWidth="1.6" />
        <path d="M36 35h9M36 39.500h9M36 44h9M19 50h26" stroke={INK} strokeWidth="2.200" strokeLinecap="round" />
      </g>
      {/* Seen from the side and stuck in at an angle: needle, waist, base and cap. */}
      <g transform="translate(43 21) rotate(38)">
        <path d="M0 1v6" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        <path d="M-3.500-9h7l1.500 7h-10Z" fill={RED} {...LINE} />
        <rect x="-7.500" y="-3" width="15" height="4.500" rx="2" fill={RED} {...LINE} />
        <rect x="-6" y="-13" width="12" height="5" rx="2" fill={RED} {...LINE} />
        <path d="M-2-7.500-2.600-3.500" stroke={PAPER} strokeWidth="1.6" strokeLinecap="round" />
      </g>
    </>
  );
}

/** A local at full speed, side on, with the city behind it. */
function LocalExpress(): ReactNode {
  const id = useSvgId();
  return (
    <>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--c-art-sky)" }} />
          <stop offset="0.8" style={{ stopColor: "var(--c-art-sky-low)" }} />
        </linearGradient>
        <clipPath id={`${id}in`}>
          <circle cx="32" cy="32" r="30" />
        </clipPath>
      </defs>
      <circle cx="32" cy="32" r="30" fill={`url(#${id}sky)`} />
      <g clipPath={`url(#${id}in)`}>
        <path d="M0 30h7v-7h6v7h5V17h7v13h8v-9h6v9h7v-6h5v-5h6v11h7v24H0Z" fill="var(--c-art-city)" />
        {/* Overhead wire and the arm that reaches up to it, then a couple of speed lines. */}
        <path d="M0 12h64M20 12h16M26 21l7-4.500-6-4.500" fill="none" stroke={INK} strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 17h9M46 8h9" stroke={PAPER} strokeWidth="1.800" strokeLinecap="round" />
        <path d="M0 53h64v11H0Z" fill="var(--c-art-ballast)" />
        {/* The coach, with its whole front in view. */}
        <path d="M-4 21H40Q53 22 55.500 40V45Q55.500 47 53 47H-4Z" fill="var(--c-white)" {...LINE} />
        <path d="M-4 38h59l.500 2v4H-4Z" fill="var(--c-pin)" />
        <path d="M43 21.500Q53 24 55.500 40V45Q55.500 47 53 47H43Z" fill={TAXI} {...LINE} />
        <path d="M46 26q6 2 7.500 11H46Z" fill="var(--c-ice-right)" stroke={INK} strokeWidth="1.400" strokeLinejoin="round" />
        <circle cx="51.500" cy="42.500" r="1.800" fill={PAPER} stroke={INK} strokeWidth="1.200" />
        <rect x="4" y="25" width="9" height="10" rx="1.500" fill={INK} />
        <rect x="16" y="24" width="10" height="23" fill="var(--c-pin)" stroke={INK} strokeWidth="1.400" />
        <rect x="18.200" y="26.500" width="5.600" height="20.500" fill={INK} />
        <rect x="29" y="25" width="11" height="10" rx="1.500" fill={INK} />
        <path d="M7 25v10M10 25v10M32 25v10M35 25v10M38 25v10" stroke="var(--c-white)" strokeWidth="0.900" />
        {/* "WR", for the Western line. */}
        <path
          d="M28.500 39.500l1.500 4 1.500-2.500 1.500 2.500 1.500-4M36 43.500v-4h2.500q2.500 1 0 2.200H36m2 0 1.500 1.800"
          fill="none"
          stroke="var(--c-white)"
          strokeWidth="1.200"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Wheels sit right on the rail. */}
        {[8, 17, 36, 46].map((x) => (
          <circle key={x} cx={x} cy="49" r="3.500" fill={INK} />
        ))}
        <path d="M0 53h64" stroke={INK} strokeWidth="2" />
        <path d="M5 57.500h6M17 57.500h6M29 57.500h6M41 57.500h6M52 57.500h6" stroke={INK} strokeWidth="2.400" strokeLinecap="round" />
      </g>
      <circle cx="32" cy="32" r="30" fill="none" stroke={INK} strokeWidth="3" />
    </>
  );
}

/** A learner's car head on, with a big "L" in the top corner of the windscreen. */
function LearnersLicence(): ReactNode {
  const clip = useSvgId();
  const thin = { stroke: INK, strokeWidth: 1.3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  return (
    <>
      <Disc fill="var(--c-art-sky)" />
      <clipPath id={clip}>
        <circle cx="32" cy="32" r="28.500" />
      </clipPath>
      {/* The car is wider than the badge, so it's trimmed to the circle. */}
      <g clipPath={`url(#${clip})`}>
        <path d="M0 47h64v17H0Z" fill="var(--c-art-ballast)" />
        <path d="M15 17q17-4 34 0l7 22H8Z" fill={SEA} {...LINE} />
        <path d="M17.500 20q14.500-3 29 0l5 16h-39Z" fill="var(--c-art-sky-low)" {...thin} />
        <path d="M19 33l8-11M24 35l5-7" stroke="var(--c-white)" strokeWidth="2" strokeLinecap="round" />
        <path d="M17 36l13-6M34 36l13-6" stroke={INK} strokeWidth="1.600" strokeLinecap="round" />
        <path d="M5 39h54q2 0 2 3v10q0 3-3 3H6q-3 0-3-3V42q0-3 2-3Z" fill={SEA} {...LINE} />
        <circle cx="12" cy="46" r="3.500" fill={TAXI} {...thin} />
        <circle cx="52" cy="46" r="3.500" fill={TAXI} {...thin} />
        <rect x="23" y="44" width="18" height="6" rx="2" fill={INK} />
      </g>
      {/* The learner plate. */}
      <rect x="33.500" y="15.500" width="17" height="17" rx="2" fill="var(--c-white)" {...LINE} strokeWidth="1.800" />
      <path d="M37.300 18.500h4.400v7.800h5.300v4.200h-9.700Z" fill={RED} />
      <circle cx="32" cy="32" r="30" fill="none" stroke={INK} strokeWidth="3" />
    </>
  );
}

/** Dressed for the video call on top, pyjamas and bunny slippers below the desk. */
function PyjamaShift(): ReactNode {
  return (
    <>
      <Disc fill="var(--tier-og-bg)" />
      {/* Sleepy eyes. */}
      <circle cx="32" cy="14" r="8" fill={TAXI} {...LINE} />
      <path d="M27.500 13.500h3M33.500 13.500h3M30 17.500q2 1.500 4 0" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
      {/* Very serious shirt, collar and tie: small knot on top, wide end pointing down. */}
      <path d="M20 33q0-11 12-11t12 11Z" fill={PAPER} {...LINE} />
      <path d="M30 23h4l-1 3h-2Z M31 26h2l2.500 4.500-3.500 3-3.500-3Z" fill={RED} stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M26.500 23.500 29 26l3-3 3 3 2.500-2.500" fill="none" stroke={INK} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      {/* A mug of something. */}
      <path d="M50 27.500q4 0 3.500 2.500t-3.500 2" fill="none" stroke={INK} strokeWidth="1.8" />
      <rect x="44" y="26" width="6.500" height="8" rx="1" fill={PAPER} stroke={INK} strokeWidth="1.8" />
      {/* The desk, and everything the camera doesn't see. */}
      <path d="M19 37h26l2.500 15h-11L32 43l-4.500 9h-11Z" fill="var(--c-art-bird)" {...LINE} />
      <path
        d="M23 41v.100M29 40.500v.100M35 40.500v.100M41 41v.100M21.500 47v.100M26.500 45.500v.100M37.500 45.500v.100M42.500 47v.100"
        stroke={PAPER}
        strokeWidth="2.800"
        strokeLinecap="round"
      />
      {/* Slim desk legs at the far edges, clear of the pyjamas and slippers. */}
      <path d="M12 38v14M52 38v14" stroke={INK} strokeWidth="2.200" strokeLinecap="round" />
      <rect x="8" y="33" width="48" height="5" rx="2" fill="var(--c-art-orange)" {...LINE} />
      {[22.5, 41.5].map((x) => (
        <g key={x} transform={`translate(${x} 54)`}>
          <ellipse cx="-2.200" cy="-3.800" rx="1.300" ry="2.900" transform="rotate(-18 -2.200 -3.800)" fill="var(--c-art-worm)" stroke={INK} strokeWidth="1.3" />
          <ellipse cx="2.200" cy="-3.800" rx="1.300" ry="2.900" transform="rotate(18 2.200 -3.800)" fill="var(--c-art-worm)" stroke={INK} strokeWidth="1.3" />
          <ellipse rx="5.200" ry="3.300" fill="var(--c-art-worm)" stroke={INK} strokeWidth="1.6" />
          <path d="M-1.800-.300v.100M1.800-.300v.100" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      ))}
    </>
  );
}

/** Fifty up: the bat, the ball with its double seam, and the number. */
function HalfCentury(): ReactNode {
  const seam = { fill: "none", stroke: PAPER, strokeWidth: 1.3, strokeLinecap: "round", strokeDasharray: "0.1 2.3" } as const;
  return (
    <>
      <Disc fill="var(--c-art-field)" />
      <g transform="translate(25 31) rotate(24) scale(0.95)">
        <rect x="-2.600" y="8" width="5.200" height="17" rx="2" fill={INK} />
        <path d="M-2 13l4-2M-2 17l4-2M-2 21l4-2" stroke="var(--c-white)" strokeWidth="1" strokeLinecap="round" />
        <path d="M-6-28q6-4 12 0v33q0 3-3 5h-6q-3-2-3-5Z" fill="var(--c-art-wood)" {...LINE} />
        <path d="M0-27v30" stroke="var(--c-art-wood-dark)" strokeWidth="1.800" strokeLinecap="round" />
      </g>
      <circle cx="47.500" cy="17.500" r="7.500" fill={RED} stroke={INK} strokeWidth="1.600" />
      {/* Two rows of stitches, one either side of the seam. */}
      <path d="M43.800 11.500q5 6 1.200 12.800" {...seam} />
      <path d="M47.200 10.600q5 6.500 1.200 13.800" {...seam} />
      <path
        transform="translate(30 35) scale(1.050)"
        d="M9 0H1L0 7c5-2 10 0 9 4.500C8 16 3 16 0 14M18 0c-7 0-7 15 0 15s7-15 0-15Z"
        fill="none"
        stroke={PAPER}
        strokeWidth="3.200"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

const CLOUD = "M0 0q0-5 5-4 2-6 8-3 6-1 5 7Z";

/** An idea taking off: a light bulb that is also a hot-air balloon. */
function BrightIdea(): ReactNode {
  return (
    <>
      <Disc fill="var(--c-art-sky)" />
      {[
        [6, 40, 0.8],
        [43, 49, 0.85],
        [46, 19, 0.6],
      ].map(([x, y, s]) => (
        <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d={CLOUD} fill="var(--c-white)" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
      ))}
      <path d="M19 25a13 13 0 1 1 26 0c0 8-8 11-9 16h-8c-1-5-9-8-9-16Z" fill={TAXI} {...LINE} />
      {/* The filament: two thin wires up from the neck and a coil between them. */}
      <path
        d="M30 40 28.500 27M34 40 35.500 27M28.500 27q.800-4 2.600-1.600t1.800 0 1.800 0 .800 1.600"
        fill="none"
        stroke={INK}
        strokeWidth="1.500"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M22.500 21q1-6 7-7.500" fill="none" stroke="var(--c-white)" strokeWidth="2" strokeLinecap="round" />
      {/* The collar, the ropes and the basket. */}
      <rect x="27.500" y="41" width="9" height="3.500" fill="var(--c-art-silver)" stroke={INK} strokeWidth="1.300" />
      <path d="M28.500 45l1 5M35.500 45l-1 5" stroke={INK} strokeWidth="1.300" strokeLinecap="round" />
      <path d="M27.500 50h9l-1 7h-7Z" fill="var(--c-art-wood)" {...LINE} />
      <path d="M28.500 53.500h7" stroke="var(--c-art-wood-dark)" strokeWidth="1.400" strokeLinecap="round" />
    </>
  );
}

/* The two arrows of a reverse card: each a hooked, S-bent band, one the other turned half round. */
const ARROW_UP = "M362 135H603L572 370 505 318 298 492C270 455 236 420 242 385C252 330 340 270 408 210Z";
const ARROW_DOWN = "M445 393C470 428 500 460 495 505C485 570 415 625 340 685L392 757H142L165 520 232 578Z";

/** The pair of arrows, centred on x,y, with the black drop shadow down and to the left. */
function Arrows({ x, y, scale, shadow }: { x: number; y: number; scale: number; shadow?: boolean }): ReactNode {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) translate(-372 -447)`} stroke={INK} strokeLinejoin="round">
      {shadow && (
        <g transform="translate(-48 36)" fill={INK} strokeWidth="40">
          <path d={ARROW_UP} />
          <path d={ARROW_DOWN} />
        </g>
      )}
      <g fill={TAXI} strokeWidth={shadow ? 30 : 60}>
        <path d={ARROW_UP} />
        <path d={ARROW_DOWN} />
      </g>
    </g>
  );
}

/** A reverse card. You had to look again. */
function DoubleTake(): ReactNode {
  const clip = useSvgId();
  return (
    <>
      <Disc fill={SEA} />
      <g transform="rotate(-10 32 32)">
        <rect x="15" y="8" width="34" height="48" rx="5" fill={PAPER} {...LINE} />
        <clipPath id={clip}>
          <rect x="17.500" y="10.500" width="29" height="43" rx="3" />
        </clipPath>
        <rect x="17.500" y="10.500" width="29" height="43" rx="3" fill={RED} />
        <g clipPath={`url(#${clip})`}>
          <ellipse cx="32" cy="32" rx="13" ry="23" transform="rotate(35 32 32)" fill="none" stroke={PAPER} strokeWidth="1.800" />
        </g>
        <Arrows x={32.500} y={31.500} scale={0.034} shadow />
        <Arrows x={22} y={16} scale={0.0085} />
        <Arrows x={42} y={48} scale={0.0085} />
      </g>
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
  "both-sides": BothSides,
  "cutting-chai": CuttingChai,
  "regular-customer": RegularCustomer,
  "price-tag": PriceTag,
  "front-page": FrontPage,
  "local-express": LocalExpress,
  "pyjama-shift": PyjamaShift,
  "l-plate": LearnersLicence,
  "half-century": HalfCentury,
  "bright-idea": BrightIdea,
  "double-take": DoubleTake,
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
