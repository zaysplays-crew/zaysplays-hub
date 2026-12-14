import type { ReactNode } from "react";
import { Link } from "react-router";
import { REPO_URL } from "../../shared/links";
import { RULES } from "../../shared/trust";
import { LIMITS, QUEST_LIFETIME_DAYS } from "../../shared/types";
import { JoinDiscordButton } from "../components/JoinDiscordButton";
import { TRUST_FAQ_PATH } from "../components/TrustPill";

export const ABOUT_PATH = "/about";

function Q({ q, children }: { q: string; children: ReactNode }): ReactNode {
  return (
    <details className="qa__item">
      <summary>{q}</summary>
      <div className="qa__answer">{children}</div>
    </details>
  );
}

/** Quick answers plus a plain-English privacy notice. Keep it true to what the code really does. */
export function AboutPrivacy(): ReactNode {
  return (
    <article className="faq">
      <h1>Questions &amp; privacy</h1>
      <p className="faq__lede">
        Short answers to what people ask most, and a plain-English account of what we do with your
        information. Last updated 15 December 2026.
      </p>
      <p>
        <Link className="btn" to={TRUST_FAQ_PATH}>
          How trust pills work →
        </Link>
      </p>

      <section className="panel">
        <h2>Quick answers</h2>
        <div className="qa">
          <Q q="What is the SideQuests Board?">
            <p>
              A members-only noticeboard for the Zaysplays Discord server. People looking for work,
              and people hiring or needing help, pin cards to it. Flip a card to see who posted it
              and how long they've been part of the server.
            </p>
          </Q>
          <Q q="Who can see the board, and who can post?">
            <p>
              <strong>See it:</strong> you're in the server and your Discord account is at least{" "}
              {RULES.minAccountAgeDays} days old. <strong>Post:</strong> the same, plus Arcane Level{" "}
              {RULES.minLevelToPost} or higher.
            </p>
            <p>
              Not in the server yet? <JoinDiscordButton />
            </p>
          </Q>
          <Q q="Is this official?">
            <p>
              No. It's an unofficial fan community project, built by members of the Zaysplays
              Discord community. It isn't affiliated with José Covaco.
            </p>
          </Q>
          <Q q="Why does everyone have a coloured pill?">
            <p>
              It shows how long and how deeply someone has been part of the server, not how good
              they are. <Link to={TRUST_FAQ_PATH}>Here's how each one is decided.</Link>
            </p>
          </Q>
          <Q q="Why can't I add links, emails or phone numbers to a quest?">
            <p>
              To keep everyone safe from scams and spam. Say what you do or need, and let people
              reach you with the Discord message button on your card. You can add one portfolio
              link on your “My card” page. Whoever taps it sees the full address and is asked to
              confirm before leaving the board.
            </p>
          </Q>
          <Q q={`Why only ${LIMITS.activeQuestsPerMember} quests at a time, and why do they expire?`}>
            <p>
              Each member can have {LIMITS.activeQuestsPerMember} live cards, and each card stays
              up for {QUEST_LIFETIME_DAYS} days. That keeps the board fresh and stops any one
              person filling it.
            </p>
          </Q>
          <Q q="Can I edit a quest after posting it?">
            <p>
              Not yet. Take it down with the bin button on your card, then post it again.
            </p>
          </Q>
          <Q q="Someone's being sketchy. What do I do?">
            <p>
              Tell a mod in the server: they have the Crew pill. Crew members can take down any
              card. And never pay a stranger the full amount up front.
            </p>
          </Q>
          <Q q="Can I see how it works?">
            <p>
              Yes. The whole thing is open source. You can read the code, and suggest or make
              changes, <a href={REPO_URL} target="_blank" rel="noopener noreferrer">on GitHub</a>.
            </p>
          </Q>
        </div>
      </section>

      <section className="panel">
        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>From Discord, when you log in:</strong> your username, display name, picture,
            your roles and level in this server, when you joined it, and when your Discord account
            was made (worked out from your Discord ID). This is how your pill is decided, and it's
            refreshed at every login.
          </li>
          <li>
            <strong>What you write:</strong> your bio, portfolio link and quests.
          </li>
          <li>
            <strong>Badges and notifications:</strong> which badges you've earned, when we told you,
            and whether you've read it. A role badge follows your Discord role. For the posting
            badges we also count how many different days you've posted on.
          </li>
          <li>
            <strong>A login cookie:</strong> it keeps you logged in for 7 days. We store only a
            scrambled copy of it, never the cookie itself.
          </li>
          <li>
            <strong>Anti-abuse counters:</strong> to stop spam and floods, we briefly count
            requests using a scrambled version of your internet address, for a few minutes at a
            time. We don't keep it.
          </li>
        </ul>
      </section>

      <section className="panel">
        <h2>What we never do</h2>
        <ul>
          <li>
            Read your messages, DMs, email, friends or other servers. Discord only gives us the
            two permissions you see when you log in.
          </li>
          <li>
            Keep your Discord access key. It's used for a few seconds while you log in, then
            cancelled straight away.
          </li>
          <li>Run ads, tracking or analytics, or sell or share your information.</li>
        </ul>
        <p>
          The site runs on Cloudflare, who handle your connection like any web host does when
          sending you a page.
        </p>
      </section>

      <section className="panel">
        <h2>Who can see what</h2>
        <p>
          Members who pass the gate can see your display name, @username, picture, pill, level,
          time in the server, account age, badges, bio, portfolio link and your live quests. Nobody else
          can see the board at all.
        </p>
      </section>

      <section className="panel">
        <h2>Your choices</h2>
        <ul>
          <li>
            <strong>Delete everything:</strong> “Delete my data” on the “My card” page removes your
            profile, badges, quests and logins from our database straight away.
          </li>
          <li>
            <strong>Take a quest down</strong> any time, or let it expire after {QUEST_LIFETIME_DAYS} days.
          </li>
          <li>
            <strong>Cut off access:</strong> remove this app under “Authorized Apps” in your
            Discord settings.
          </li>
        </ul>
        <p>
          Questions or worries? Message a mod in the server. If you ever notice something here
          that doesn't match what the site does, please tell us.
        </p>
      </section>

      <p>
        <Link className="btn btn--taxi" to="/quests">
          ← Back to the board
        </Link>
      </p>
    </article>
  );
}
