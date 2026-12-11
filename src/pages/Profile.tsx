import { useId, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { scanFields } from "../../shared/moderation";
import { LIMITS } from "../../shared/types";
import { useConfirm } from "../components/ConfirmDialog";
import { Gate } from "../components/Gate";
import { useSession } from "../session/session";

export function Profile(): ReactNode {
  return (
    <Gate need="view">
      <ProfileForm />
    </Gate>
  );
}

function ProfileForm(): ReactNode {
  const { me, mode, saveProfile, deleteAccount } = useSession();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const uid = useId();
  const [bio, setBio] = useState(me?.bio ?? "");
  const [portfolio, setPortfolio] = useState(me?.portfolioUrl ?? "");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  if (!me) return null;
  const bioProblem = scanFields([{ label: "bio", text: bio }]);

  const onSubmit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    setSaving(true);
    const problem = await saveProfile({ bio, portfolioUrl: portfolio });
    setSaving(false);
    setMessage(problem ? { ok: false, text: problem } : { ok: true, text: "Saved! Your card's back side is updated." });
  };

  const onDelete = async (): Promise<void> => {
    const sure = await confirm({
      title: "Delete all your data?",
      message: (
        <>
          <p>This permanently removes:</p>
          <ul>
            <li>your profile (bio and portfolio link)</li>
            <li>every quest you've posted</li>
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
    if (problem) setMessage({ ok: false, text: problem });
    else navigate("/");
  };

  return (
    <div className="profile">
      <form className="panel compose__form" onSubmit={(e) => void onSubmit(e)}>
        <h1 className="compose__title">My card</h1>
        <p>
          This is the back of your cards, what people see when they tap “Who's this?”. Your name,
          avatar and roles come from Discord automatically each time you log in.
        </p>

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
        {message && (
          <p className={message.ok ? "toast" : "form-error"} role={message.ok ? "status" : "alert"}>
            {message.text}
          </p>
        )}
        <button type="submit" className="btn btn--taxi" disabled={saving || bioProblem !== null}>
          {saving ? "Saving…" : "Save my card"}
        </button>
      </form>

      {mode === "live" && (
        <section className="panel profile__danger" aria-labelledby={`${uid}-danger`}>
          <h2 id={`${uid}-danger`}>Delete my data</h2>
          <p>
            Removes your profile, all your quests and your logins from the board. You can come back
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
