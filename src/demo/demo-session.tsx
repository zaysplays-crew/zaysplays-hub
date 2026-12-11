/**
 * Demo session: pretend to be any fake member to see how the gate and pills
 * behave. Nothing is saved; refresh and it resets.
 * In the real app this is replaced by Discord login.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { Member, Quest } from "../../shared/types";
import { computeTrust, type TrustResult } from "../../shared/trust";
import { DEMO_MEMBERS, DEMO_QUESTS } from "./mock-data";

interface DemoSession {
  members: Member[];
  quests: Quest[];
  me: Member | null;
  myTrust: TrustResult | null;
  setMeId: (id: string | null) => void;
  addQuest: (q: Quest) => void;
  memberById: (id: string) => Member | undefined;
  trustOf: (m: Member) => TrustResult;
}

const Ctx = createContext<DemoSession | null>(null);

export function trustFor(m: Member): TrustResult {
  return computeTrust({
    accountCreatedAt: new Date(m.accountCreatedAt),
    joinedServerAt: new Date(m.joinedServerAt),
    roleKeys: m.roleKeys,
    level: m.level,
  });
}

export function DemoSessionProvider({ children }: { children: ReactNode }): ReactNode {
  // Demo links can pre-pick a member: /quests?as=demo-chai
  const [meId, setMeId] = useState<string | null>(() => {
    const as = new URLSearchParams(window.location.search).get("as");
    return DEMO_MEMBERS.some((m) => m.id === as) ? as : null;
  });
  const [quests, setQuests] = useState<Quest[]>(DEMO_QUESTS);

  const trustCache = useMemo(() => new Map(DEMO_MEMBERS.map((m) => [m.id, trustFor(m)])), []);
  const trustOf = useCallback(
    (m: Member) => trustCache.get(m.id) ?? trustFor(m),
    [trustCache],
  );
  const memberById = useCallback((id: string) => DEMO_MEMBERS.find((m) => m.id === id), []);
  const addQuest = useCallback((q: Quest) => setQuests((prev) => [q, ...prev]), []);

  const me = meId ? (memberById(meId) ?? null) : null;
  const value: DemoSession = {
    members: DEMO_MEMBERS,
    quests,
    me,
    myTrust: me ? trustOf(me) : null,
    setMeId,
    addQuest,
    memberById,
    trustOf,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDemo(): DemoSession {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDemo must be used inside <DemoSessionProvider>");
  return v;
}
