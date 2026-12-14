import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router";
import {
  ENGAGEMENTS,
  QUEST_KINDS,
  WORK_MODES,
  type Engagement,
  type Quest,
  type QuestKind,
} from "../../shared/types";
import { boardOrder, cityOptions, matchesLocation, matchesSearch } from "../../shared/board-filter";
import { isStaff, TIER_ORDER, TIERS, type TierKey } from "../../shared/trust";
import { useConfirm } from "../components/ConfirmDialog";
import { useLevelledGrid } from "../components/levelCards";
import { useToast } from "../components/Toast";
import { Gate } from "../components/Gate";
import { QuestCard } from "../components/QuestCard";
import { useSession } from "../session/session";

type KindFilter = "all" | QuestKind;

export function Board(): ReactNode {
  return (
    <Gate need="view">
      <BoardInner />
    </Gate>
  );
}

function BoardInner(): ReactNode {
  const { quests, questsLoaded, questsError, me, myTrust, memberById, trustOf, removeQuest, setPinned } =
    useSession();
  const [kind, setKind] = useState<KindFilter>("all");
  const [query, setQuery] = useState("");
  const [minTier, setMinTier] = useState<TierKey>("new");
  const [engagement, setEngagement] = useState<"any" | Engagement>("any");
  const [where, setWhere] = useState("any");
  const [mineOnly, setMineOnly] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const confirm = useConfirm();
  const toast = useToast();

  const takeDown = async (id: string): Promise<void> => {
    const sure = await confirm({
      title: "Take this quest down?",
      message: "It will disappear from the board for everyone. This can't be undone.",
      confirmLabel: "Yes, take it down",
      cancelLabel: "Keep it",
      tone: "danger",
    });
    if (!sure) return;
    const problem = await removeQuest(id);
    setActionError(problem);
    if (!problem) toast("Quest taken down.", { tone: "removed" });
  };
  const staff = myTrust ? isStaff(myTrust) : false;

  const togglePin = async (quest: Quest): Promise<void> => {
    const pin = !quest.pinnedAt;
    const sure = await confirm({
      title: pin ? "Pin this quest?" : "Unpin this quest?",
      message: pin
        ? `“${quest.title}” will sit at the top of All quests, for everyone, until it is unpinned or expires.`
        : `“${quest.title}” goes back to its usual place, newest first.`,
      confirmLabel: pin ? "Yes, pin it" : "Yes, unpin it",
      cancelLabel: "Not now",
    });
    if (!sure) return;
    const problem = await setPinned(quest.id, pin);
    setActionError(problem);
    if (!problem)
      toast(pin ? "📌 Pinned to the top of All quests." : "Unpinned. It's back in its usual place.", {
        tone: "pin",
      });
  };

  const cities = useMemo(() => cityOptions(quests), [quests]);
  const filtersActive =
    kind !== "all" || query.trim() !== "" || minTier !== "new" || engagement !== "any" || where !== "any" || mineOnly;
  const clearFilters = (): void => {
    setKind("all");
    setQuery("");
    setMinTier("new");
    setEngagement("any");
    setWhere("any");
    setMineOnly(false);
  };

  const rows = useMemo(() => {
    const order = boardOrder(kind === "all");
    return quests
      .map((quest) => {
        const author = memberById(quest.authorId);
        return author ? { quest, author, trust: trustOf(author) } : null;
      })
      .filter((r): r is NonNullable<typeof r> => r !== null)
      .filter((r) => kind === "all" || r.quest.kind === kind)
      .filter((r) => !mineOnly || r.author.id === me?.id)
      .filter((r) => engagement === "any" || r.quest.engagement === engagement)
      .filter((r) => matchesLocation(r.quest, where))
      .filter((r) => r.trust.tier.rank <= TIERS[minTier].rank)
      .filter((r) => matchesSearch(r.quest, r.author, query))
      .sort((a, b) => order(a.quest, b.quest));
  }, [quests, memberById, trustOf, kind, query, minTier, engagement, where, mineOnly, me?.id]);
  const gridRef = useLevelledGrid(rows.map((r) => `${r.quest.id}${r.quest.pinnedAt ?? ""}`).join());
  /** "My quests" is on and I simply haven't posted, as opposed to other filters hiding my cards. */
  const nothingOfMine = mineOnly && !quests.some((q) => q.authorId === me?.id);

  const tabs: { key: KindFilter; label: string }[] = [
    { key: "all", label: "All quests" },
    { key: "looking", label: `${QUEST_KINDS.looking.emoji} ${QUEST_KINDS.looking.label}` },
    { key: "hiring", label: `${QUEST_KINDS.hiring.emoji} ${QUEST_KINDS.hiring.label}` },
  ];

  return (
    <>
      <section className="board-hero">
        <div>
          <h1>SideQuests Board</h1>
          <p>
            Find work, find help, find your co-op partner, vouched for by the server, not an
            algorithm. Tap a card to meet the person behind it.
          </p>
        </div>
        <Link className="btn btn--taxi" to="/quests/new">
          ＋ Post a quest
        </Link>
      </section>

      <div className="filters" role="search">
        <div className="filters__row">
          <div className="filters__tabs" role="group" aria-label="Show">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                aria-pressed={kind === t.key}
                onClick={() => setKind(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <label className="filters__field">
            <span className="visually-hidden">Search quests</span>
            <input
              type="search"
              placeholder="Search: react, editing, mumbai…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>

        <div className="filters__row">
          <label className="filters__select">
            <span>Type</span>
            <select
              value={engagement}
              onChange={(e) => setEngagement(e.target.value as "any" | Engagement)}
            >
              <option value="any">Any type</option>
              {ENGAGEMENTS.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </label>
          <label className="filters__select">
            <span>Where</span>
            <select value={where} onChange={(e) => setWhere(e.target.value)}>
              <option value="any">Anywhere</option>
              <optgroup label="Work style">
                {WORK_MODES.map((m) => (
                  <option key={m} value={`mode:${m}`}>
                    {m}
                  </option>
                ))}
              </optgroup>
              {cities.length > 0 && (
                <optgroup label="City">
                  {cities.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </label>
          <label className="filters__select">
            <span>Trust</span>
            <select value={minTier} onChange={(e) => setMinTier(e.target.value as TierKey)}>
              {TIER_ORDER.map((k) => (
                <option key={k} value={k}>
                  {k === "new" ? "Everyone" : `${TIERS[k].label} and up`}
                </option>
              ))}
            </select>
          </label>
          {me && (
            <button
              type="button"
              className="filters__toggle"
              aria-pressed={mineOnly}
              onClick={() => setMineOnly((on) => !on)}
            >
              My quests
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <p className="form-error" role="alert">
          {actionError}
        </p>
      )}
      {questsError && (
        <p className="form-error" role="alert">
          {questsError}
        </p>
      )}

      <p className="board-count" aria-live="polite">
        {questsLoaded
          ? `${rows.length} ${rows.length === 1 ? "quest" : "quests"} ${filtersActive ? (rows.length === 1 ? "matches" : "match") : "on the board"}`
          : "Loading the board…"}
        {filtersActive && (
          <>
            {" · "}
            <button type="button" className="link-btn" onClick={clearFilters}>
              Clear filters
            </button>
          </>
        )}
      </p>

      {!questsLoaded ? null : rows.length === 0 ? (
        <div className="panel empty">
          <p className="gate__emoji" aria-hidden="true">🦗</p>
          <h2>
            {nothingOfMine ? "You have no quests up" : filtersActive ? "No quests match that" : "Nothing here… yet"}
          </h2>
          <p>
            {nothingOfMine
              ? "Post one and it will show up here."
              : filtersActive
                ? "Try different words or loosen the filters."
                : "Be the first to post one!"}
          </p>
          {filtersActive && (
            <button type="button" className="btn" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="board-grid" ref={gridRef}>
          {rows.map((r) => (
            <QuestCard
              key={r.quest.id}
              quest={r.quest}
              author={r.author}
              trust={r.trust}
              pinned={kind === "all" && Boolean(r.quest.pinnedAt)}
              onTogglePin={
                staff ? () => void togglePin(r.quest) : undefined
              }
              onRemove={
                me && (r.author.id === me.id || staff) ? () => void takeDown(r.quest.id) : undefined
              }
            />
          ))}
        </div>
      )}
    </>
  );
}
