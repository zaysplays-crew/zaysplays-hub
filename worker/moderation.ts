/**
 * Swearing and abuse check (server only, so the word list never ships to browsers).
 * Uses the `obscenity` library, which sees through tricks like "fuuuck" and look-alike
 * characters, plus a short extra list of common Hindi/Hinglish abuse. We also rejoin letters
 * spelled out one by one ("f.u.c.k", "f u c k").
 * The link / contact / scam rules live in shared/moderation.ts.
 */
import {
  DataSet,
  RegExpMatcher,
  englishDataset,
  englishRecommendedTransformers,
  pattern,
} from "obscenity";
import { explainProblem } from "../shared/moderation";
import type { NewQuestInput, ProfileInput } from "../shared/types";

// Only strong, unambiguous words, and only the longer ones to avoid catching normal words.
const EXTRA_WORDS = [
  "madarchod",
  "maderchod",
  "bhenchod",
  "behenchod",
  "bhosdike",
  "bhosdi",
  "chutiya",
  "chutiye",
  "gandu",
  "randi",
  "lauda",
  "harami",
  "kamina",
  "kutiya",
  "bsdk",
];

const dataset = new DataSet<{ originalWord: string }>().addAll(englishDataset);
for (const word of EXTRA_WORDS) {
  dataset.addPhrase((phrase) =>
    phrase.setMetadata({ originalWord: word }).addPattern(pattern`${word}`),
  );
}

const matcher = new RegExpMatcher({ ...dataset.build(), ...englishRecommendedTransformers });

/** "f.u.c.k" and "f u c k" → "fuck". Only joins runs of single letters, so normal words stay apart. */
function joinSpelledOut(text: string): string {
  return text.replace(/\b(?:[\p{L}\p{N}][ .\-_*]){2,}[\p{L}\p{N}]\b/gu, (run) =>
    run.replace(/[ .\-_*]/g, ""),
  );
}

export function hasProfanity(text: string): boolean {
  return matcher.hasMatch(text) || matcher.hasMatch(joinSpelledOut(text));
}

function firstBadField(fields: { label: string; text: string }[]): string | null {
  for (const f of fields) {
    if (hasProfanity(f.text)) return explainProblem(f.label, "language");
  }
  return null;
}

/** Returns an error message, or null when the quest is fine. */
export function moderateQuest(q: NewQuestInput): string | null {
  return firstBadField([
    { label: "title", text: q.title },
    { label: "details", text: q.details },
    { label: "tags", text: q.tags.join(" ") },
    { label: "city", text: q.location ?? "" },
  ]);
}

export function moderateProfile(p: ProfileInput): string | null {
  return firstBadField([{ label: "bio", text: p.bio }]);
}
