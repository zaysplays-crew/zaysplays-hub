import type { ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { RULES } from "../../shared/trust";
import { useSession } from "../session/session";
import { JoinDiscordButton } from "./JoinDiscordButton";
import { TRUST_FAQ_PATH } from "./TrustPill";

/** Shown when Discord login bounces back to us with a reason (?login=...). */
const LOGIN_PROBLEMS: Record<string, string> = {
  denied: "You cancelled the Discord login. No worries, you can try again whenever.",
  failed: "The Discord login didn't go through. Please try again.",
  "not-in-server":
    "You need to be a member of the Zaysplays Discord server to use the board. Join the server first, then log in again.",
  "not-configured": "Login isn't set up on this copy of the site yet.",
};

/**
 * Members-only wall. Renders `children` only when the current visitor passes
 * the gate for `need` ("view" or "post"). The server checks again; this is just the friendly part.
 */
export function Gate({ need, children }: { need: "view" | "post"; children: ReactNode }): ReactNode {
  const { mode, loading, me, myTrust, login } = useSession();
  const [params] = useSearchParams();
  const problem = LOGIN_PROBLEMS[params.get("login") ?? ""];

  if (loading) {
    return (
      <section className="panel gate" role="status">
        <p className="gate__emoji" aria-hidden="true">⏳</p>
        <p>Checking who's at the door…</p>
      </section>
    );
  }

  if (!me || !myTrust) {
    return (
      <section className="panel gate" aria-labelledby="gate-title">
        <p className="gate__emoji" aria-hidden="true">🔒</p>
        <h2 id="gate-title">Members only, bhai</h2>
        {problem && (
          <p className="gate__problem" role="alert">
            {problem}
          </p>
        )}
        <p>
          The Side-Quest Board is just for members of the Zaysplays Discord server. Log in with
          Discord and we'll check that you're in the server. We never see your messages.
        </p>
        <button type="button" className="btn btn--taxi" onClick={login}>
          Log in with Discord
        </button>
        <div className="gate__join">
          <p>Not in the server yet?</p>
          <JoinDiscordButton />
        </div>
        {mode === "demo" && (
          <p className="gate__note">
            Demo: this logs you in as a fake member. Switch members in the bar at the top to see
            how different people experience the board.
          </p>
        )}
      </section>
    );
  }

  const ok = need === "view" ? myTrust.gate.canView : myTrust.gate.canPost;
  if (ok) return children;

  return (
    <section className="panel gate" aria-labelledby="gate-title">
      <p className="gate__emoji" aria-hidden="true">{need === "view" ? "🐣" : "📈"}</p>
      <h2 id="gate-title">{need === "view" ? "Almost there!" : "Not yet, but soon!"}</h2>
      {myTrust.gate.blockers.map((b) => (
        <p key={b}>{b}</p>
      ))}
      <p>
        Why? It keeps spam and fake accounts off the board.{" "}
        <Link to={TRUST_FAQ_PATH}>See the rules</Link> (accounts {RULES.minAccountAgeDays}+ days
        old can view, Level {RULES.minLevelToPost}+ can post).
      </p>
      {need === "post" && myTrust.gate.canView && (
        <Link className="btn" to="/quests">
          Browse the board instead
        </Link>
      )}
    </section>
  );
}
