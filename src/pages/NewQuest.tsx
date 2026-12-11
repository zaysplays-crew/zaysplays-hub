import { useId, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router";
import {
  ENGAGEMENTS,
  LIMITS,
  QUEST_KINDS,
  QUEST_LIFETIME_DAYS,
  WORK_MODES,
  type Engagement,
  type Quest,
  type QuestKind,
  type WorkMode,
} from "../../shared/types";
import { Gate } from "../components/Gate";
import { QuestCard } from "../components/QuestCard";
import { useSession } from "../session/session";
import { scanFields } from "../../shared/moderation";
import { parseTags } from "../../shared/validate";

export function NewQuest(): ReactNode {
  return (
    <Gate need="post">
      <NewQuestForm />
    </Gate>
  );
}

function NewQuestForm(): ReactNode {
  const { me, myTrust, quests, addQuest } = useSession();
  const navigate = useNavigate();
  const uid = useId();
  const [kind, setKind] = useState<QuestKind>("looking");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [tagsRaw, setTagsRaw] = useState("");
  const [engagement, setEngagement] = useState<Engagement>("Freelance");
  const [workMode, setWorkMode] = useState<WorkMode>("Remote");
  const [location, setLocation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!me || !myTrust) return null;

  const liveMine = quests.filter((q) => q.authorId === me.id).length;
  const full = liveMine >= LIMITS.activeQuestsPerMember;
  // Same rules the server applies (links, contact details, scam phrasing), shown as you type.
  const textProblem = scanFields([
    { label: "title", text: title },
    { label: "details", text: details },
    { label: "tags", text: tagsRaw },
    { label: "city", text: location },
  ]);

  const now = new Date();
  const draft: Quest = {
    id: "draft",
    kind,
    authorId: me.id,
    title: title.trim() || "Your quest title shows up here",
    details: details.trim() || "Describe the work, what you bring or need, and any timelines.",
    tags: parseTags(tagsRaw),
    engagement,
    workMode,
    location: location.trim() || undefined,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + QUEST_LIFETIME_DAYS * 86_400_000).toISOString(),
  };

  const onSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const problem = await addQuest({
      kind,
      title: title.trim(),
      details: details.trim(),
      tags: parseTags(tagsRaw),
      engagement,
      workMode,
      ...(location.trim() ? { location: location.trim() } : {}),
    });
    setSaving(false);
    if (problem) setError(problem);
    else navigate("/quests", { state: { posted: true } });
  };

  return (
    <div className="compose">
      <form className="panel compose__form" onSubmit={(e) => void onSubmit(e)}>
        <h1 className="compose__title">Post a quest</h1>

        <fieldset className="kind-picker">
          <legend>What kind of quest?</legend>
          {(Object.keys(QUEST_KINDS) as QuestKind[]).map((k) => (
            <label key={k} data-checked={kind === k}>
              <input
                type="radio"
                name="kind"
                value={k}
                checked={kind === k}
                onChange={() => setKind(k)}
              />
              <span aria-hidden="true">{QUEST_KINDS[k].emoji}</span> {QUEST_KINDS[k].label}
            </label>
          ))}
        </fieldset>

        <div className="field">
          <label htmlFor={`${uid}-title`}>Title</label>
          <input
            id={`${uid}-title`}
            aria-describedby={`${uid}-title-hint`}
            required
            maxLength={LIMITS.title}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              kind === "looking"
                ? "e.g. Junior React dev looking for a first full-time role"
                : "e.g. Need a video editor for a 6-episode series"
            }
          />
          <small id={`${uid}-title-hint`}>
            {title.length}/{LIMITS.title}
          </small>
        </div>

        <div className="field">
          <label htmlFor={`${uid}-details`}>Details</label>
          <textarea
            id={`${uid}-details`}
            aria-describedby={`${uid}-details-hint`}
            required
            rows={5}
            maxLength={LIMITS.details}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
          <small id={`${uid}-details-hint`}>
            {details.length}/{LIMITS.details}. No links, phone numbers or emails: people reach you via
            Discord DM.
          </small>
        </div>

        <label className="field">
          <span>Tags (comma separated, up to {LIMITS.tags})</span>
          <input value={tagsRaw} onChange={(e) => setTagsRaw(e.target.value)} placeholder="react, design, editing" />
        </label>

        <div className="field-row">
          <label className="field">
            <span>Type</span>
            <select value={engagement} onChange={(e) => setEngagement(e.target.value as Engagement)}>
              {ENGAGEMENTS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Where</span>
            <select value={workMode} onChange={(e) => setWorkMode(e.target.value as WorkMode)}>
              {WORK_MODES.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <span>City (optional)</span>
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Mumbai" maxLength={LIMITS.location} />
        </label>

        <p className="compose__note">
          Your card stays up for {QUEST_LIFETIME_DAYS} days, then quietly expires so the board stays
          fresh.
        </p>
        {textProblem && (
          <p className="form-error" role="status">
            {textProblem}
          </p>
        )}
        {full && (
          <p className="form-error" role="status">
            You already have {liveMine} of {LIMITS.activeQuestsPerMember} live quests. Take one down
            from the board to post a new one.
          </p>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn--taxi" disabled={saving || full || textProblem !== null}>
          {saving ? "Pinning…" : "Pin it to the board 📌"}
        </button>
      </form>

      <aside className="compose__preview" aria-label="Live preview">
        <div className="preview-head">
          <span className="preview-head__pill">
            <span className="preview-head__dot" aria-hidden="true" />
            Live preview
          </span>
          <p className="preview-head__hint">
            <span className="preview-head__icon" aria-hidden="true">↻</span>
            Tap “Who's this?” on the card to peek at your back side.
          </p>
        </div>
        <QuestCard quest={draft} author={me} trust={myTrust} />
      </aside>
    </div>
  );
}
