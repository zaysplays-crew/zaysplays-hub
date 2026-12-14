/**
 * Demo session (`npm run dev:demo`): pretend to be any fake member to see how the gate and
 * pills behave. Nothing is saved; refresh and it resets. No Discord or database needed.
 */
import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { badgesForPost, DOUBLE_TAKE_FLIPS, type BadgeKey } from "../../shared/badges";
import type { Member, NewQuestInput, Notice, Quest } from "../../shared/types";
import { QUEST_LIFETIME_DAYS } from "../../shared/types";
import { SessionContext, trustFor, type Session } from "../session/session";
import { DEMO_MEMBERS, DEMO_QUESTS } from "./mock-data";

export function DemoSessionProvider({ children }: { children: ReactNode }): ReactNode {
  // Demo links can pre-pick a member: /quests?as=demo-crew
  const [meId, setMeId] = useState<string | null>(() => {
    const as = new URLSearchParams(window.location.search).get("as");
    return DEMO_MEMBERS.some((m) => m.id === as) ? as : null;
  });
  const [quests, setQuests] = useState<Quest[]>(DEMO_QUESTS);

  const trustCache = useMemo(() => new Map(DEMO_MEMBERS.map((m) => [m.id, trustFor(m)])), []);
  const trustOf = useCallback((m: Member) => trustCache.get(m.id) ?? trustFor(m), [trustCache]);
  const memberById = useCallback((id: string) => DEMO_MEMBERS.find((m) => m.id === id), []);

  const me = meId ? (memberById(meId) ?? null) : null;

  // Each demo member's notifications: their existing badges, already read, plus any earned now.
  const [earned, setEarned] = useState<Record<string, Notice[]>>({});
  const [read, setRead] = useState<string[]>([]);
  const notices: Notice[] = me
    ? [
        ...(earned[me.id] ?? []),
        ...(me.badges ?? []).map((badge) => ({
          id: `${me.id}-${badge}`,
          badge,
          createdAt: me.joinedServerAt,
          readAt: me.joinedServerAt,
        })),
      ].map((n) => (read.includes(n.id) ? { ...n, readAt: n.readAt ?? n.createdAt } : n))
    : [];
  /** Like the real site, badges can be earned (the demo keeps them in the notifications only). */
  const award = (memberId: string, keys: BadgeKey[]): void => {
    setEarned((all) => {
      const mine = all[memberId] ?? [];
      const have = [...(memberById(memberId)?.badges ?? []), ...mine.map((n) => n.badge)];
      const createdAt = new Date().toISOString();
      const fresh = keys
        .filter((badge) => !have.includes(badge))
        .map((badge) => ({ id: `local-${badge}-${memberId}`, badge, createdAt }));
      return { ...all, [memberId]: [...fresh, ...mine] };
    });
  };

  const flips = useRef<Record<string, number>>({});

  const value: Session = {
    mode: "demo",
    loading: false,
    me,
    myTrust: me ? trustOf(me) : null,
    quests,
    questsLoaded: true,
    questsError: null,
    memberById,
    trustOf,
    login: () => setMeId("demo-lofi"),
    logout: async () => setMeId(null),
    syncWithDiscord: () => {},
    notices,
    markRead: async (ids) => setRead((prev) => [...prev, ...ids]),
    noteFlip: () => {
      if (!me) return;
      const turned = (flips.current[me.id] ?? 0) + 1;
      flips.current[me.id] = turned;
      if (turned >= DOUBLE_TAKE_FLIPS) award(me.id, ["double-take"]);
    },
    addQuest: async (input: NewQuestInput) => {
      if (!me) return "Log in first.";
      const now = Date.now();
      setQuests((prev) => [
        {
          ...input,
          id: `local-${now}`,
          authorId: me.id,
          createdAt: new Date(now).toISOString(),
          expiresAt: new Date(now + QUEST_LIFETIME_DAYS * 86_400_000).toISOString(),
        },
        ...prev,
      ]);
      // The demo forgets on refresh, so each quest of yours stands in for a day of posting.
      const days = quests.filter((q) => q.authorId === me.id).length + 1;
      award(me.id, badgesForPost(input, notices.map((n) => n.badge), true, days));
      return null;
    },
    removeQuest: async (id) => {
      setQuests((prev) => prev.filter((q) => q.id !== id));
      return null;
    },
    setPinned: async (id, pinned) => {
      const pinnedAt = pinned ? new Date().toISOString() : undefined;
      setQuests((prev) => prev.map((q) => (q.id === id ? { ...q, pinnedAt } : q)));
      const author = quests.find((q) => q.id === id)?.authorId;
      if (pinned && author) award(author, ["front-page"]);
      return null;
    },
    saveProfile: async () => "Profiles can't be saved in the demo.",
    deleteAccount: async () => "There's nothing to delete in the demo.",
    demo: { members: DEMO_MEMBERS, setMeId },
  };
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
