/** The real thing: Discord login, with the board stored in the database via /api. */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Member, NewQuestInput, ProfileInput, Quest } from "../../shared/types";
import { SessionContext, trustFor, type Session } from "./session";

/** Calls our own API. Returns data, or a friendly error message. */
async function api<T>(
  path: string,
  init?: { method?: string; body?: unknown },
): Promise<{ data: T } | { error: string }> {
  try {
    const res = await fetch(path, {
      method: init?.method ?? "GET",
      headers: init?.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
    const json = (await res.json().catch(() => null)) as { error?: string } | null;
    if (!res.ok) return { error: json?.error ?? "Something went wrong. Try again in a moment." };
    return { data: json as T };
  } catch {
    return { error: "Couldn't reach the server. Check your connection and try again." };
  }
}

export function LiveSessionProvider({ children }: { children: ReactNode }): ReactNode {
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState<Member | null>(null);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [authors, setAuthors] = useState<Member[]>([]);
  const [questsError, setQuestsError] = useState<string | null>(null);
  const [questsLoaded, setQuestsLoaded] = useState(false);

  const myTrust = useMemo(() => (me ? trustFor(me) : null), [me]);
  const canView = myTrust?.gate.canView === true;

  const loadQuests = useCallback(async (): Promise<void> => {
    const r = await api<{ quests: Quest[]; members: Member[] }>("/api/quests");
    setQuestsLoaded(true);
    if ("error" in r) {
      setQuestsError(r.error);
      return;
    }
    setQuestsError(null);
    setQuests(r.data.quests);
    setAuthors(r.data.members);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void api<{ member: Member | null }>("/api/me").then((r) => {
      if (cancelled) return;
      if ("data" in r) setMe(r.data.member);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (canView) void loadQuests();
  }, [canView, loadQuests]);

  const memberMap = useMemo(() => {
    const map = new Map(authors.map((m) => [m.id, m]));
    if (me) map.set(me.id, me);
    return map;
  }, [authors, me]);

  const value: Session = {
    mode: "live",
    loading,
    me,
    myTrust,
    quests,
    questsLoaded,
    questsError,
    memberById: (id) => memberMap.get(id),
    trustOf: trustFor,
    login: () => window.location.assign("/api/auth/login"),
    logout: async () => {
      await api("/api/auth/logout", { method: "POST" });
      setMe(null);
      setQuests([]);
      setAuthors([]);
      setQuestsLoaded(false);
    },
    addQuest: async (input: NewQuestInput) => {
      const r = await api<{ quest: Quest }>("/api/quests", { method: "POST", body: input });
      if ("error" in r) return r.error;
      await loadQuests();
      return null;
    },
    removeQuest: async (id) => {
      const r = await api(`/api/quests/${encodeURIComponent(id)}`, { method: "DELETE" });
      if ("error" in r) return r.error;
      await loadQuests();
      return null;
    },
    saveProfile: async (input: ProfileInput) => {
      const r = await api<{ member: Member | null }>("/api/me/profile", { method: "PUT", body: input });
      if ("error" in r) return r.error;
      setMe(r.data.member);
      await loadQuests();
      return null;
    },
    deleteAccount: async () => {
      const r = await api("/api/me", { method: "DELETE" });
      if ("error" in r) return r.error;
      setMe(null);
      setQuests([]);
      setAuthors([]);
      return null;
    },
    demo: null,
  };
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
