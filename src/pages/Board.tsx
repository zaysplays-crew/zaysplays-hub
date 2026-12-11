import { useMemo, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { ENGAGEMENTS, QUEST_KINDS, WORK_MODES, type Engagement, type QuestKind } from "../../shared/types";
import { cityOptions, matchesLocation, matchesSearch } from "../../shared/board-filter";
import { TIER_ORDER, TIERS, type TierKey } from "../../shared/trust";
import { useConfirm } from "../components/ConfirmDialog";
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
  const { quests, questsLoaded, questsError, me, myTrust, memberById, trustOf, removeQuest, mode } =
    useSession();
  const location = useLocation();
  const justPosted = (location.state as { posted?: boolean } | null)?.posted === true;
  const [kind, setKind] = useState<KindFilter>("all");
  const [query, setQuery] = useState("");
  const [minTier, setMinTier] = useState<TierKey>("new");
  const [engagement, setEngagement] = useState<"any" | Engagement>("any");
  const [where, setWhere] = useState("any");
  const [removeError, setRemoveError] = useState<string | null>(null);
  const confirm = useConfirm();

  const takeDown = async (id: string): Promise<void> => {
    const sure = await confirm({
      title: "Take this quest down?",
      message: "It will disappear from the board for everyone. This can't be undone.",
      confirmLabel: "Yes, take it down",
      cancelLabel: "Keep it",
      tone: "danger",
    });
    if (sure) setRemoveError(await removeQuest(id));
  };
  const isStaff = myTrust?.tier.key === "crew";

  const cities = useMemo(() => cityOptions(quests), [quests]);
  const filtersActive =
    kind !== "all" || query.trim() !== "" || minTier !== "new" || engagement !== "any" || where !== "any";
  const clearFilters = (): void => {
    setKind("all");
    setQuery("");
    setMinTier("new");
    setEngagement("any");
    setWhere("any");
  };

  const rows = useMemo(() => {
    return quests
      .map((quest) => {
        const author = memberById(quest.authorId);
        return author ? { quest, author, trust: trustOf(author) } : null;
      })
      .filter((r): r is NonNullable<typeof r> => r !== null)
      .filter((r) => kind === "all" || r.quest.kind === kind)
      .filter((r) => engagement === "any" || r.quest.engagement === engagement)
      .filter((r) => matchesLocation(r.quest, where))
      .filter((r) => r.trust.tier.rank <= TIERS[minTier].rank)
      .filter((r) => matchesSearch(r.quest, r.author, query))
      .sort((a, b) => b.quest.createdAt.localeCompare(a.quest.createdAt));
  }, [quests, memberById, trustOf, kind, query, minTier, engagement, where]);

  const tabs: { key: KindFilter; label: string }[] = [
    { key: "all", label: "All quests" },
    { key: "looking", label: `${QUEST_KINDS.looking.emoji} ${QUEST_KINDS.looking.label}` },
    { key: "hiring", label: `${QUEST_KINDS.hiring.emoji} ${QUEST_KINDS.hiring.label}` },
  ];

  return (
    <>
      <section className="board-hero">
        <div>
          <h1>Side-Quest Board</h1>
          <p>
            Find work, find help, find your co-op partner, vouched for by the server, not an
            algorithm. Tap a card to meet the person behind it.
          </p>
        </div>
        <Link className="btn btn--taxi" to="/quests/new">
          ＋ Post a quest
        </Link>
      </section>

      {justPosted && (
        <p className="toast" role="status">
          🎉 Quest posted!{mode === "demo" && " (Demo: it disappears when you refresh.)"}
        </p>
      )}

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
        </div>
      </div>

      {removeError && (
        <p className="form-error" role="alert">
          {removeError}
        </p>
      )}
      {questsError && (
        <p className="form-error" role="alert">
          {questsError}
        </p>
      )}

      <p className="board-count" aria-live="polite">
        {questsLoaded
          ? `${rows.length} ${rows.length === 1 ? "quest" : "quests"} ${filtersActive ? "match" : "on the board"}`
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
          <h2>{filtersActive ? "No quests match that" : "Nothing here… yet"}</h2>
          <p>
            {filtersActive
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
        <div className="board-grid">
          {rows.map((r) => (
            <QuestCard
              key={r.quest.id}
              quest={r.quest}
              author={r.author}
              trust={r.trust}
              onRemove={
                me && (r.author.id === me.id || isStaff) ? () => void takeDown(r.quest.id) : undefined
              }
            />
          ))}
        </div>
      )}
    </>
  );
}
