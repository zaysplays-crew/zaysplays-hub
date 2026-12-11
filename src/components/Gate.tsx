import type { ReactNode } from "react";
import { Link } from "react-router";
import { RULES } from "../../shared/trust";
import { useDemo } from "../demo/demo-session";
import { TRUST_FAQ_PATH } from "./TrustPill";

/**
 * Members-only wall. Renders `children` only when the current visitor passes
 * the gate for `need` ("view" or "post").
 */
export function Gate({ need, children }: { need: "view" | "post"; children: ReactNode }): ReactNode {
  const { me, myTrust, setMeId } = useDemo();

  if (!me || !myTrust) {
    return (
      <section className="panel gate" aria-labelledby="gate-title">
        <p className="gate__emoji" aria-hidden="true">🔒</p>
        <h2 id="gate-title">Members only, bhai</h2>
        <p>
          The Side-Quest Board is just for members of the Zaysplays Discord server. Log in with
          Discord and we'll check that you're in the server. We never see your messages.
        </p>
        <button type="button" className="btn btn--taxi" onClick={() => setMeId("demo-lofi")}>
          Log in with Discord
        </button>
        <p className="gate__note">
          Demo: this logs you in as a fake member. Switch members in the bar at the top to see
          how different people experience the board.
        </p>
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
