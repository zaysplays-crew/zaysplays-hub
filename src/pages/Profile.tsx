import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { scanFields } from "../../shared/moderation";
import { LIMITS } from "../../shared/types";
import { cleanPortfolioUrl } from "../../shared/validate";
import { BadgeShelf } from "../components/BadgeShelf";
import { CardBack } from "../components/CardBack";
import { useConfirm } from "../components/ConfirmDialog";
import { Gate } from "../components/Gate";
import { useToast } from "../components/Toast";
import { useSession } from "../session/session";

export function Profile(): ReactNode {
  return (
    <Gate need="view">
      <ProfileForm />
    </Gate>
  );
}

function ProfileForm(): ReactNode {
  const { me, myTrust, mode, saveProfile, deleteAccount, syncWithDiscord } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const confirm = useConfirm();
  const previewRef = useRef<HTMLElement>(null);
  const uid = useId();
  const [bio, setBio] = useState(me?.bio ?? "");
  const [portfolio, setPortfolio] = useState(me?.portfolioUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Sent here by "Show me on My card": bring the card into view.
  const reveal = (location.state as { showCard?: boolean } | null)?.showCard === true;
  useEffect(() => {
    if (!reveal) return;
    const preview = previewRef.current;
    preview?.scrollIntoView({ block: "start" });
    preview?.focus({ preventScroll: true });
  }, [reveal, location.key]);

  if (!me || !myTrust) return null;
  const bioProblem = scanFields([{ label: "bio", text: bio }]);

  const onSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setSaving(true);
    const problem = await saveProfile({ bio, portfolioUrl: portfolio });
    setSaving(false);
    setError(problem);
    if (!problem) toast("Card saved! Looking sharp.", { tone: "saved", detail: "Your card's back side is updated." });
  };

  const unsaved = bio !== me.bio || portfolio !== (me.portfolioUrl ?? "");
  const onSync = async (): Promise<void> => {
    if (unsaved) {
      const sure = await confirm({
        title: "Sync without saving?",
        message: "The page reloads after syncing, so your unsaved changes will be lost.",
        confirmLabel: "Yes, sync anyway",
        cancelLabel: "Stay here",
      });
      if (!sure) return;
    }
    syncWithDiscord();
  };

  /** The card as it would look if you saved right now. */
  const preview = { ...me, bio: bio.trim(), portfolioUrl: cleanPortfolioUrl(portfolio) || undefined };

  const onDelete = async (): Promise<void> => {
    const sure = await confirm({
      title: "Delete all your data?",
      message: (
        <>
          <p>This permanently removes:</p>
          <ul>
            <li>your profile (bio and portfolio link)</li>
            <li>every quest you've posted</li>
            <li>your badges and notifications</li>
            <li>all your logins on the board</li>
          </ul>
          <p>
            <strong>This can't be undone.</strong> You can always come back by logging in again,
            but nothing will be restored.
          </p>
        </>
      ),
      confirmLabel: "Yes, delete everything",
      cancelLabel: "Keep my data",
      tone: "danger",
    });
    if (!sure) return;
    const problem = await deleteAccount();
    if (problem) setError(problem);
    else navigate("/");
  };

  return (
    <div className="mycard">
      <form className="panel compose__form" onSubmit={(e) => void onSubmit(e)}>
        <h1 className="compose__title">My card</h1>
        <p>
          This is the back of your cards, what people see when they tap “Who's this?”. Your name,
          avatar and roles come from Discord automatically each time you log in.
        </p>
        {mode === "live" && (
          <div className="mycard__sync">
            <button type="button" className="btn btn--discord-shadow" onClick={() => void onSync()}>
              <span aria-hidden="true">↻</span> Sync with Discord
            </button>
            <small>Got a new role or level? Pull it in without logging out.</small>
          </div>
        )}

        <div className="field">
          <label htmlFor={`${uid}-bio`}>Short bio</label>
          <textarea
            id={`${uid}-bio`}
            aria-describedby={`${uid}-bio-hint`}
            rows={4}
            maxLength={LIMITS.bio}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="What you do, what you're into, how you like to work."
          />
          <small id={`${uid}-bio-hint`}>
            {bio.length}/{LIMITS.bio}. Plain text only: no links, emails or phone numbers.
          </small>
        </div>

        <div className="field">
          <label htmlFor={`${uid}-site`}>Portfolio or website (optional)</label>
          <input
            id={`${uid}-site`}
            type="text"
            inputMode="url"
            maxLength={LIMITS.portfolioUrl}
            value={portfolio}
            onChange={(e) => setPortfolio(e.target.value)}
            placeholder="https://your-site.com"
          />
        </div>

        {bioProblem && (
          <p className="form-error" role="status">
            {bioProblem}
          </p>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn--taxi" disabled={saving || bioProblem !== null}>
          {saving ? "Saving…" : "Save my card"}
        </button>
      </form>

      <div className="mycard__side">
        <aside className="compose__preview" aria-label="Live preview of your card's back" ref={previewRef} tabIndex={-1}>
          <div className="preview-head">
            <span className="preview-head__pill">
              <span className="preview-head__dot" aria-hidden="true" />
              Live preview
            </span>
            <p className="preview-head__hint">What people see when they tap “Who's this?”.</p>
          </div>
          {/* A new key per visit from a badge pop-up, so the flip plays again. */}
          <article key={reveal ? location.key : "still"} className="quest quest--still" data-kind="looking" data-reveal={reveal}>
            <div className="quest__face quest__face--back">
              <CardBack author={preview} trust={myTrust} />
            </div>
          </article>
        </aside>
        <BadgeShelf />
      </div>

      {mode === "live" && (
        <section className="panel profile__danger" aria-labelledby={`${uid}-danger`}>
          <h2 id={`${uid}-danger`}>Delete my data</h2>
          <p>
            Removes your profile, badges, all your quests and your logins from the board. You can come back
            any time by logging in again.
          </p>
          <button type="button" className="btn btn--danger-outline" onClick={() => void onDelete()}>
            Delete my data
          </button>
        </section>
      )}
    </div>
  );
}
