/** The real thing: Discord login, with the board stored in the database via /api. */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Member, NewQuestInput, Notice, ProfileInput, Quest } from "../../shared/types";
import { useToast } from "../components/Toast";
import { SessionContext, trustFor, type Session } from "./session";

const SYNC_PROBLEMS: Record<string, string> = {
  "not-in-server": "Discord says you're not in the server, so nothing was synced.",
  denied: "Sync cancelled. Nothing changed.",
};

/** Calls our own API. Returns data, or a friendly error message. */
async function api<T>(
  path: string,
  init?: { method?: string; body?: unknown },
): Promise<{ data: T } | { error: string; status: number }> {
  try {
    const res = await fetch(path, {
      method: init?.method ?? "GET",
      headers: init?.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
    const json = (await res.json().catch(() => null)) as { error?: string } | null;
    if (!res.ok) {
      return { error: json?.error ?? "Something went wrong. Try again in a moment.", status: res.status };
    }
    return { data: json as T };
  } catch {
    return { error: "Couldn't reach the server. Check your connection and try again.", status: 0 };
  }
}

export function LiveSessionProvider({ children }: { children: ReactNode }): ReactNode {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState<Member | null>(null);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [authors, setAuthors] = useState<Member[]>([]);
  const [questsError, setQuestsError] = useState<string | null>(null);
  const [questsLoaded, setQuestsLoaded] = useState(false);
  const [notices, setNotices] = useState<Notice[]>([]);
  const arrival = useRef<{ welcome: boolean; synced: string | null } | null>(null);

  /** Like `api`, but pops a toast when the server says "slow down" (HTTP 429). */
  const request = useCallback(
    async <T,>(path: string, init?: { method?: string; body?: unknown }) => {
      const r = await api<T>(path, init);
      if ("error" in r && r.status === 429) toast(r.error);
      return r;
    },
    [toast],
  );

  const myTrust = useMemo(() => (me ? trustFor(me) : null), [me]);
  const canView = myTrust?.gate.canView === true;

  const loadQuests = useCallback(async (): Promise<void> => {
    const r = await request<{ quests: Quest[]; members: Member[] }>("/api/quests");
    setQuestsLoaded(true);
    if ("error" in r) {
      setQuestsError(r.error);
      return;
    }
    setQuestsError(null);
    setQuests(r.data.quests);
    setAuthors(r.data.members);
  }, [request]);

  const loadMe = useCallback(async (): Promise<void> => {
    const r = await request<{ member: Member | null }>("/api/me");
    if ("data" in r) setMe(r.data.member);
  }, [request]);

  const loadNotices = useCallback(async (): Promise<void> => {
    const r = await request<{ notifications: Notice[] }>("/api/me/notifications");
    if ("data" in r) setNotices(r.data.notifications);
  }, [request]);

  useEffect(() => {
    let cancelled = false;
    // Right after Discord we land on /quests?welcome=1 (login) or /profile?synced=… (sync).
    // Say so once, then tidy the address.
    // (Read once and remembered in a ref, because React may run this effect twice in development.)
    if (arrival.current === null) {
      const url = new URL(window.location.href);
      arrival.current = {
        welcome: url.searchParams.get("welcome") === "1",
        synced: url.searchParams.get("synced"),
      };
      if (arrival.current.welcome || arrival.current.synced) {
        url.searchParams.delete("welcome");
        url.searchParams.delete("synced");
        window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
      }
    }
    const { welcome: justLoggedIn, synced } = arrival.current;
    void request<{ member: Member | null }>("/api/me").then((r) => {
      if (cancelled) return;
      if ("data" in r) {
        setMe(r.data.member);
        if (justLoggedIn && r.data.member) {
          const name = r.data.member.displayName;
          const short = name.length > 24 ? `${name.slice(0, 23)}…` : name;
          toast(`You're in, ${short}! Welcome to SideQuests 🎉`, { tone: "discord" });
        }
        if (synced === "ok" && r.data.member) {
          toast("Synced with Discord. Your name, roles and level are up to date.", { tone: "discord" });
        } else if (synced) {
          toast(SYNC_PROBLEMS[synced] ?? "Couldn't sync with Discord. Try again in a moment.");
        }
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!canView) return;
    void loadQuests();
    void loadNotices();
  }, [canView, loadQuests, loadNotices]);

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
    syncWithDiscord: () => window.location.assign("/api/auth/login?next=profile"),
    notices,
    markRead: async (ids) => {
      const now = new Date().toISOString();
      // Show it as read straight away; if saving fails it simply turns up again next visit.
      setNotices((all) => all.map((n) => (ids.includes(n.id) ? { ...n, readAt: n.readAt ?? now } : n)));
      await request("/api/me/notifications/read", { method: "POST", body: { ids } });
    },
    logout: async () => {
      await request("/api/auth/logout", { method: "POST" });
      setMe(null);
      setQuests([]);
      setAuthors([]);
      setQuestsLoaded(false);
      setNotices([]);
    },
    noteFlip: () => {
      if (!me || !canView || me.badges?.includes("double-take")) return;
      // Quietly: a missed count is no reason to interrupt anyone.
      void api<{ earned: boolean }>("/api/me/flips", { method: "POST" }).then((r) => {
        if ("data" in r && r.data.earned) void Promise.all([loadMe(), loadNotices()]);
      });
    },
    addQuest: async (input: NewQuestInput) => {
      const r = await request<{ quest: Quest }>("/api/quests", { method: "POST", body: input });
      if ("error" in r) return r.error;
      // Posting can earn badges, so refresh me and the notifications along with the board.
      await Promise.all([loadQuests(), loadMe(), loadNotices()]);
      return null;
    },
    removeQuest: async (id) => {
      const r = await request(`/api/quests/${encodeURIComponent(id)}`, { method: "DELETE" });
      if ("error" in r) return r.error;
      await loadQuests();
      return null;
    },
    setPinned: async (id, pinned) => {
      const r = await request(`/api/quests/${encodeURIComponent(id)}/pin`, { method: "PUT", body: { pinned } });
      if ("error" in r) return r.error;
      // Crew pinning their own quest earns a badge straight away.
      await Promise.all([loadQuests(), loadMe(), loadNotices()]);
      return null;
    },
    saveProfile: async (input: ProfileInput) => {
      const r = await request<{ member: Member | null }>("/api/me/profile", { method: "PUT", body: input });
      if ("error" in r) return r.error;
      setMe(r.data.member);
      // Filling in the card can earn a badge.
      await Promise.all([loadQuests(), loadNotices()]);
      return null;
    },
    deleteAccount: async () => {
      const r = await request("/api/me", { method: "DELETE" });
      if ("error" in r) return r.error;
      setMe(null);
      setQuests([]);
      setAuthors([]);
      setNotices([]);
      return null;
    },
    demo: null,
  };
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
