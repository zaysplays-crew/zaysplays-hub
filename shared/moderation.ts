/**
 * Pre-posting checks. Cards and bios are plain text only. We refuse:
 *   - links (any form, including "evil[.]com" or hidden in spaces),
 *   - email addresses, phone numbers and "message me on WhatsApp" style off-platform contact
 *     (people reach each other through Discord DMs),
 *   - phrases that scammers lean on (upfront fees, guaranteed income).
 * Swearing and abuse are checked on the server only (worker/moderation.ts).
 *
 * No images either: there is nothing that uploads one, text is shown as plain text, and the
 * site's Content-Security-Policy only allows our own images and Discord avatars.
 *
 * These are filters, not a perfect wall. Mods can still take any card down.
 */

export type ProblemKind = "link" | "contact" | "scam";

/** Common endings people hide a web address behind. Kept to ones that are usually web addresses. */
const TLDS =
  "com|net|org|io|in|co|me|xyz|app|dev|info|biz|ly|gg|tv|to|us|uk|ai|link|click|top|site|online|store|shop|live|club|cc|ru|cn|tk|ml|ga|cf|gq|ws|vip|work|fun|page|world|zip|mov|so|sh|im|fm|be|eu|de|fr|nl|au|ca|pk|bd|lk|np|ae|sg|gl|tech|cloud|space|website|digital|network|agency|email|support|help|services|solutions|ink|rest|buzz|cyou|monster|today|wiki|art|bio|one|pro|run";

/** Tech names that look like addresses but aren't. */
const NOT_LINKS = /\b(?:asp\.net|vb\.net|\.net|node\.js|next\.js|vue\.js|react\.js|three\.js)\b/g;

/** Make tricks like "evil[.]com", zero-width letters and fullwidth characters easy to spot. */
export function normaliseForScan(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF\u00AD]/g, "")
    .toLowerCase()
    .replace(/\s*[[({<]\s*(?:\.|dot)\s*[\])}>]\s*/g, ".")
    .replace(/\s*[[({<]\s*(?:@|at)\s*[\])}>]\s*/g, "@")
    .replace(/h(?:xx|tt)p/g, "http")
    .replace(NOT_LINKS, " ");
}

const LINK_PATTERNS: RegExp[] = [
  /\b(?:https?|ftps?|file|javascript|data|vbscript|mailto|tel|sms|intent):/,
  /\bwww\s?\./,
  new RegExp(`\\b[a-z0-9][a-z0-9-]*(?:\\.[a-z0-9-]+)*\\.(?:${TLDS})\\b`),
  /\bxn--/, // punycode look-alike domains
  /\b\d{1,3}(?:\.\d{1,3}){3}\b/, // bare IP address
  /\b(?:discord(?:app)?\.com|discord\.gg|t\.me|wa\.me|bit\.ly|tinyurl|goo\.gl)\b/,
  /\/\/[a-z0-9-]+\./, // "//something." left over from a stripped scheme
];

const CONTACT_PATTERNS: RegExp[] = [
  /[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/, // email
  /(?<![\d,.])(?:\+?\d{1,3}[\s-]?)?[6-9]\d{9}(?!\d)/, // 10-digit mobile number
  /(?<!\d)[6-9]\d{4}[\s-]\d{5}(?!\d)/, // 98765 43210
  /\+\d{1,3}[\s-]?\d[\d\s-]{7,}\d/, // international number
  /(?<!\d)\d{10,}(?!\d)/, // any very long digit run
  /\b(?:dm|msg|message|contact|text|ping|call|reach|add)\s+(?:me\s+)?(?:on|at|via|through|in)\s+(?:whats\s?app|telegram|signal|wechat|skype|insta(?:gram)?|snap(?:chat)?)\b/,
  /\b(?:whats\s?app|telegram|signal|insta(?:gram)?|snap(?:chat)?)\s+(?:me|us|only|number|no\b|id|handle)\b/,
  /\bmy\s+(?:whats\s?app|telegram|insta(?:gram)?|snap(?:chat)?)\b/,
];

const SCAM_PATTERNS: RegExp[] = [
  /\b(?:registration|joining|training|security|processing|verification|refundable)\s+(?:fee|fees|deposit|charges?|amount)\b/,
  /\bguaranteed\s+(?:income|returns?|profit|job|placement|salary|money)\b/,
  /\b(?:double|triple|10x)\s+your\s+(?:money|investment|income)\b/,
  /\bearn\s+(?:up\s+to\s+)?[₹$€£]?\s?\d[\d,]*\s*(?:\/|per|a|each)\s*(?:day|hour|hr|week)\b/,
  /\bpay\s+(?:first|upfront|in\s+advance|to\s+(?:join|start|apply))\b/,
];

/** What's wrong with this text, if anything. */
export function findProblem(text: string): ProblemKind | null {
  const t = normaliseForScan(text);
  // Contact first: "me@gmail.com" is an email, not just a web address.
  if (CONTACT_PATTERNS.some((p) => p.test(t))) return "contact";
  if (LINK_PATTERNS.some((p) => p.test(t))) return "link";
  if (SCAM_PATTERNS.some((p) => p.test(t))) return "scam";
  return null;
}

/** A friendly explanation. Never repeats what the person typed. */
export function explainProblem(label: string, kind: ProblemKind | "language"): string {
  switch (kind) {
    case "link":
      return `There seems to be a link in your ${label}. Links aren't allowed in quests or bios, to keep scams and phishing off the board. (Put a portfolio link on your “My card” page instead. If it was just a full stop with no space after it, add a space.)`;
    case "contact":
      return `There seems to be an email, phone number or "message me on…" contact in your ${label}. Keep contact details out: people reach you through a Discord DM.`;
    case "scam":
      return `What's in your ${label} sounds like an offer scammers use (upfront fees or guaranteed income), so we can't post it. If it's genuine, rephrase it and sort payment out in the DMs.`;
    case "language":
      return `There's language in your ${label} that we don't allow here. Please keep it friendly and try again.`;
  }
}

/** Check several fields at once. Returns the first problem's message, or null when all is fine. */
export function scanFields(fields: { label: string; text: string }[]): string | null {
  for (const f of fields) {
    const kind = findProblem(f.text);
    if (kind) return explainProblem(f.label, kind);
  }
  return null;
}
