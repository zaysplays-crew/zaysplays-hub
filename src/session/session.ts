/**
 * What the pages need to know about "who's here and what's on the board".
 * Two providers fill it in: Live (real Discord login + database) and Demo (fake members).
 */
import { createContext, useContext } from "react";
import type { Member, NewQuestInput, Notice, ProfileInput, Quest } from "../../shared/types";
import { computeTrust, type TrustResult } from "../../shared/trust";

export interface Session {
  mode: "live" | "demo";
  /** True until we know whether someone is logged in. */
  loading: boolean;
  me: Member | null;
  myTrust: TrustResult | null;
  quests: Quest[];
  /** False until the first load of the board has finished. */
  questsLoaded: boolean;
  /** Something went wrong loading the board (shown instead of an empty board). */
  questsError: string | null;
  memberById: (id: string) => Member | undefined;
  trustOf: (m: Member) => TrustResult;
  login: () => void;
  logout: () => Promise<void>;
  /** Log in with Discord again to pick up new roles, and come back to My card. */
  syncWithDiscord: () => void;
  /** My notifications, newest first. */
  notices: Notice[];
  markRead: (ids: string[]) => Promise<void>;
  /** Each of these resolves to an error message, or null when it worked. */
  addQuest: (input: NewQuestInput) => Promise<string | null>;
  removeQuest: (id: string) => Promise<string | null>;
  /** A card was turned over to see who posted it. */
  noteFlip: () => void;
  /** Crew only. */
  setPinned: (id: string, pinned: boolean) => Promise<string | null>;
  saveProfile: (input: ProfileInput) => Promise<string | null>;
  deleteAccount: () => Promise<string | null>;
  /** Only in demo mode: the fake members and the "pretend to be" switch. */
  demo: { members: Member[]; setMeId: (id: string | null) => void } | null;
}

export const SessionContext = createContext<Session | null>(null);

export function useSession(): Session {
  const v = useContext(SessionContext);
  if (!v) throw new Error("useSession must be used inside a session provider");
  return v;
}

export function trustFor(m: Member): TrustResult {
  return computeTrust({
    accountCreatedAt: new Date(m.accountCreatedAt),
    joinedServerAt: new Date(m.joinedServerAt),
    roleKeys: m.roleKeys,
    level: m.level,
  });
}
