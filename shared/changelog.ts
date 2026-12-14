/**
 * What's New: the list of versions shown on the "What's New?" page.
 *
 * WHO THIS IS FOR: members using the board, not developers. Only list things a member would
 * notice or care about (new features, fixes, how something looks or feels). Leave out behind
 * the scenes work (code clean-ups, tooling, database changes, dependency updates).
 * Write in plain, friendly language. No jargon.
 *
 * VERSION NUMBERS look like 1.4.2 → MAJOR.MINOR.PATCH ("semantic versioning"):
 *   - PATCH (1.4.2 → 1.4.3): fixes and tiny tweaks.
 *   - MINOR (1.4.2 → 1.5.0): something new, or a visible improvement. Most releases are this.
 *   - MAJOR (1.4.2 → 2.0.0): a big change to how the board works or looks.
 *   - 0.x.x means "early access": we're testing with trusted members. 1.0.0 is the launch
 *     for the whole server.
 *
 * WHEN TO ADD AN ENTRY: only at release time, in the same commit that is pushed to GitHub.
 * An entry must never appear before its commit is on the remote, so don't pre-write entries
 * for work in progress. Release steps:
 *   1. Make sure the work is finished and `npm run check` passes.
 *   2. Add the entry at the TOP of RELEASES and run
 *        npm version <new version> --no-git-tag-version
 *      so package.json matches (a test checks the two agree and the list is in order).
 *   3. Commit and push straight away.
 */

export type ChangeKind = "new" | "improved" | "fixed";

export interface Change {
  kind: ChangeKind;
  text: string;
  /** A member who reported it, shown as "Thanks to ___ for spotting this." */
  thanks?: { name: string; handle: string };
}

export interface Release {
  version: string;
  /** YYYY-MM-DD */
  date: string;
  /** A short, friendly name for the release. */
  title: string;
  changes: Change[];
}

export const CHANGE_LABELS: Record<ChangeKind, { label: string; emoji: string }> = {
  new: { label: "New", emoji: "✨" },
  improved: { label: "Improved", emoji: "🔧" },
  fixed: { label: "Fixed", emoji: "🐞" },
};

/** Newest first. */
export const RELEASES: Release[] = [
  {
    version: "0.5.3",
    date: "2026-12-15",
    title: "Badges, notifications and price tags",
    changes: [
      {
        kind: "new",
        text: "Badges on the back of your card. Earn them for posting, filling in your card or finding a real bug, plus the shiny gold Early Bird (Foil) for posting during early access. Hover or tap one to see its name.",
      },
      {
        kind: "new",
        text: "Ten more badges to collect: Cutting Chai, Regular Customer, Both Sides of the Counter, Price Tag, Front Page, Local Train, Pyjama Shift, Learner's Licence, Half Century and Bright Idea. And one secret one.",
      },
      {
        kind: "new",
        text: "Your first six badges sit on your card, with a “+” button for the rest. Badges you'd already earned are waiting for you.",
      },
      {
        kind: "improved",
        text: "Your trust pill now sits beside your name on the back of the card.",
      },
      {
        kind: "new",
        text: "A bell at the top keeps your notifications, and a new badge gets its own congratulations pop-up, confetti included.",
      },
      {
        kind: "new",
        text: "A Badge Shelf on “My card” shows what you've earned and what's still to collect. Pick a badge to see it up close, and what it takes to earn it.",
      },
      {
        kind: "new",
        text: "“My card” now has a live preview of the back of your card, so you see it as others will.",
      },
      {
        kind: "new",
        text: "“Sync with Discord” on “My card” picks up new roles and levels without logging out.",
      },
      {
        kind: "new",
        text: "Add your rate or budget in ₹ to a quest. It shows as a price tag on the card.",
      },
      {
        kind: "new",
        text: "A “My quests” button shows just your own cards.",
      },
      {
        kind: "new",
        text: "Crew can pin quests to the top of “All quests”.",
      },
      {
        kind: "improved",
        text: "Taking a quest down is now a bin button on the card.",
      },
      {
        kind: "improved",
        text: "New pop-ups when you post a quest, take one down or save your card.",
      },
      {
        kind: "improved",
        text: "A pulsing dot on “What's New?” tells you when there's something you haven't seen.",
      },
      {
        kind: "improved",
        text: "Older versions on this page are folded up. Tap one to open it.",
      },
      {
        kind: "fixed",
        text: "“Read more” now opens only the card you tap, not the ones beside it.",
        thanks: { name: "kinki", handle: "jain_n_tonic" },
      },
      {
        kind: "fixed",
        text: "Line breaks in quests and bios now show the way you typed them.",
        thanks: { name: "kinki", handle: "jain_n_tonic" },
      },
      {
        kind: "fixed",
        text: "Tags typed without commas were silently dropped. They're kept now.",
        thanks: { name: "Sn", handle: "theonlysn" },
      },
      {
        kind: "fixed",
        text: "No more sideways scrolling on phones.",
      },
    ],
  },
  {
    version: "0.4.3",
    date: "2026-12-12",
    title: "Safer, friendlier board",
    changes: [
      {
        kind: "new",
        text: "A new “Questions & privacy” page with quick answers and a plain-English look at what we do with your information. Find it in the footer and at the top of the trust page.",
      },
      {
        kind: "new",
        text: "Long quests now have a “Read more” button that smoothly opens the card to show everything.",
      },
      {
        kind: "new",
        text: "A friendly welcome pop-up with a 🎉 every time you log in with Discord.",
      },
      {
        kind: "new",
        text: "A “Join the Discord server” button for anyone who isn't in the server yet: on the home page, the login screen, the top bar and the footer.",
      },
      {
        kind: "new",
        text: "This “What's New?” page, so you can see what changed and when.",
      },
      {
        kind: "new",
        text: "Your @username now shows under the poster's name on every card.",
      },
      {
        kind: "new",
        text: "Before a Portfolio link opens, you now see the full address and are asked to confirm, so you always know where you're headed.",
      },
      {
        kind: "new",
        text: "Quests and bios are plain text only: no links, phone numbers, emails or scam-style wording, and no rude language. The form tells you what to change before you post.",
      },
      {
        kind: "new",
        text: "A speed limit on posting, saving and logging in, so nobody can flood the board. If you hit it, a pop-up tells you how long to wait.",
      },
      {
        kind: "improved",
        text: "We now go by SideQuests Board, with a home of its own on the web.",
      },
      {
        kind: "improved",
        text: "Pop-up messages now show a countdown line for 5 seconds. Hover over one to pause the countdown.",
      },
      {
        kind: "improved",
        text: "Logging out now asks you to confirm first.",
      },
      {
        kind: "improved",
        text: "Very long names are shortened with “…” in the top bar and on cards.",
      },
      {
        kind: "improved",
        text: "The preview on “Post a quest” is now the same size as the real cards on the board.",
      },
      {
        kind: "improved",
        text: "Tidier text sizes on the trust page and this page, solid bullet points, and more space between the links in the footer.",
      },
      {
        kind: "improved",
        text: "The Portfolio button is always there. If someone hasn't added a portfolio, tapping it explains why.",
      },
      {
        kind: "fixed",
        text: "The “Year One Fam” date now says the server started on 24 September 2020.",
      },
    ],
  },
  {
    version: "0.3.0",
    date: "2026-12-12",
    title: "Find things faster",
    changes: [
      {
        kind: "new",
        text: "Filter the board by job type (full-time, freelance and so on) and by where: remote, on-site, hybrid, or a specific city.",
      },
      {
        kind: "new",
        text: "A message icon on every card takes you straight to the poster's Discord profile, no flipping needed.",
      },
      {
        kind: "new",
        text: "A “Clear filters” link appears whenever a filter is on.",
      },
      {
        kind: "improved",
        text: "Search now also looks at the city, job type and work style, so searching “mumbai” finds quests in Mumbai.",
      },
      {
        kind: "improved",
        text: "Nicer pop-up confirmations when you take a quest down or delete your data, instead of plain browser boxes.",
      },
      {
        kind: "improved",
        text: "Your Discord picture now shows next to your name in the top bar.",
      },
      {
        kind: "improved",
        text: "Each member can have 2 live quests at a time, which keeps the board fresh.",
      },
      {
        kind: "improved",
        text: "On the trust page, “Is it a rating?” moved up next to the tiers and now shows the real pills.",
      },
      {
        kind: "fixed",
        text: "The “Delete my data” button was hard to see. It's now clearly visible.",
      },
    ],
  },
  {
    version: "0.2.0",
    date: "2026-12-12",
    title: "Log in with Discord",
    changes: [
      {
        kind: "new",
        text: "Log in with your Discord account. We check that you're in the server and read your username, picture and roles. We never see your messages.",
      },
      {
        kind: "new",
        text: "Post your own quests for the whole server to see. Cards stay up for 30 days.",
      },
      {
        kind: "new",
        text: "A “My card” page where you add a short bio and a portfolio link for the back of your cards.",
      },
      {
        kind: "new",
        text: "Take down your own quests any time, and delete all your data in one click.",
      },
      {
        kind: "new",
        text: "Your trust pill and level come from your real server roles.",
      },
    ],
  },
  {
    version: "0.1.0",
    date: "2026-12-11",
    title: "First look",
    changes: [
      {
        kind: "new",
        text: "The Side-Quest Board: post “Looking for work” or “Hiring / needs help” quests as flip cards. The front is the quest, the back is the person.",
      },
      {
        kind: "new",
        text: "Trust pills next to every name show how long and how deeply someone has been part of the server, with a “how is this calculated?” explainer.",
      },
      {
        kind: "new",
        text: "Members-only access: your Discord account needs to be 30+ days old to view, and Level 5+ to post.",
      },
    ],
  },
];

/** The newest version, shown in the footer. */
export const CURRENT_VERSION: string = RELEASES[0]?.version ?? "0.0.0";
