import type { ReactNode } from "react";
import { Link } from "react-router";
import { TRUST_ROLES, type TrustRoleKey } from "../../shared/discord-config";
import { RULES, TIER_ORDER, TIERS } from "../../shared/trust";
import { QUEST_LIFETIME_DAYS } from "../../shared/types";
import { JoinDiscordButton } from "../components/JoinDiscordButton";
import { TierBadge } from "../components/TrustPill";
import { ABOUT_PATH } from "./AboutPrivacy";

/** Everything here is generated from shared/trust.ts, so it can't drift from the real rules. */
export function TrustFaq(): ReactNode {
  return (
    <article className="faq">
      <h1>How trust pills work</h1>
      <p className="faq__lede">
        Every card shows a coloured pill next to the poster's name. It tells you how long and how
        deeply someone's been part of the server, based on their Discord roles, so you know who
        you're dealing with before you DM.
      </p>
      <p>
        <Link className="btn" to={ABOUT_PATH}>
          Questions &amp; privacy →
        </Link>
      </p>

      <section className="panel">
        <h2>The tiers</h2>
        <p>Everyone gets the <strong>highest</strong> tier they qualify for.</p>
        <table className="tier-table">
          <thead>
            <tr>
              <th scope="col">Pill</th>
              <th scope="col">Who gets it</th>
            </tr>
          </thead>
          <tbody>
            {TIER_ORDER.map((k) => (
              <tr key={k}>
                <td>
                  <TierBadge tier={TIERS[k]} />
                </td>
                <td>{TIERS[k].rule}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h2>Is it a rating of how good someone is?</h2>
        <p>
          Nope. A pill shows <em>time and involvement in the server</em>, not skill. A{" "}
          <TierBadge tier={TIERS.new} /> member might be the best editor you'll ever hire. Still
          do your own checks: ask for samples, agree on the details in writing, and{" "}
          <strong>never pay a stranger the full amount up front</strong>.
        </p>
        <p>
          Something sketchy? Tell a mod (<TierBadge tier={TIERS.crew} />) in the server.
        </p>
      </section>

      <section className="panel">
        <h2>Who can see and post</h2>
        <ul>
          <li>
            <strong>See the board:</strong> you're in the Zaysplays Discord server and your Discord
            account is at least {RULES.minAccountAgeDays} days old. This keeps bots and throwaway
            accounts out.
          </li>
          <li>
            <strong>Post a quest:</strong> all of the above, plus Arcane Level{" "}
            {RULES.minLevelToPost} or higher.
          </li>
          <li>
            Cards expire after {QUEST_LIFETIME_DAYS} days so the board never fills up with stale
            posts.
          </li>
        </ul>
        <p>
          Not in the server yet? <JoinDiscordButton />
        </p>
      </section>

      <section className="panel">
        <h2>What we read from Discord</h2>
        <p>
          When you log in, Discord asks your permission to share your <strong>username and
          avatar</strong> and your <strong>roles and join date in this one server</strong>. We work
          out your account's age from your Discord ID.
        </p>
        <p>
          That's it. We <strong>never</strong> see your messages, DMs, email, friends or other
          servers. Your pill updates every time you log in.
        </p>
      </section>

      <section className="panel">
        <h2>The roles that count</h2>
        <dl className="role-list">
          {(Object.keys(TRUST_ROLES) as TrustRoleKey[]).map((k) => (
            <div key={k}>
              <dt>{TRUST_ROLES[k].name}</dt>
              <dd>{TRUST_ROLES[k].meaning}</dd>
            </div>
          ))}
          <div>
            <dt>Arcane level roles</dt>
            <dd>Your level comes from your highest Arcane level role.</dd>
          </div>
        </dl>
      </section>

      <p>
        <Link className="btn btn--taxi" to="/quests">
          ← Back to the board
        </Link>
      </p>
    </article>
  );
}
