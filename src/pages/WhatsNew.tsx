import type { ReactNode } from "react";
import { CHANGE_LABELS, RELEASES, type ChangeKind, type Release } from "../../shared/changelog";
import { BadgeArt } from "../components/BadgeArt";
import "./whats-new.css";

const KIND_ORDER: ChangeKind[] = ["new", "improved", "fixed"];

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** The newest release is open. Older ones are folded up until tapped. */
function ReleaseCard({ release, latest }: { release: Release; latest: boolean }): ReactNode {
  const earlyAccess = release.version.startsWith("0.");
  const head = (
    <>
      <h2 id={`v-${release.version}`} className="release__version">
        <span className="release__v" aria-hidden="true">v</span>
        {release.version}
      </h2>
      <span className="release__badges">
        {latest && <span className="release__badge release__badge--latest">Latest</span>}
        {earlyAccess && <span className="release__badge">Early access</span>}
      </span>
      <time className="release__date" dateTime={release.date}>
        {formatDate(release.date)}
      </time>
    </>
  );
  const groups = KIND_ORDER.map((kind) => {
    const items = release.changes.filter((c) => c.kind === kind);
    if (items.length === 0) return null;
    const { label, emoji } = CHANGE_LABELS[kind];
    return (
      <section key={kind} className="release__group" data-kind={kind}>
        <h3>
          <span aria-hidden="true">{emoji}</span> {label}
        </h3>
        <ul>
          {items.map((c) => (
            <li key={c.text}>
              {c.text}
              {c.thanks && (
                <>
                  {" "}
                  Thanks to{" "}
                  <span className="release__credit">
                    <BadgeArt badge="bug-bounty" size={20} />
                    <strong>{c.thanks.name}</strong>
                    <span className="release__handle">@{c.thanks.handle}</span>
                  </span>{" "}
                  for spotting this.
                </>
              )}
            </li>
          ))}
        </ul>
      </section>
    );
  });
  return (
    <li>
      <article className="release panel" data-latest={latest} aria-labelledby={`v-${release.version}`}>
        {latest ? (
          <>
            <header className="release__head">{head}</header>
            <p className="release__title">{release.title}</p>
            {groups}
          </>
        ) : (
          <details className="release__fold">
            <summary className="release__head">
              {head}
              <svg className="release__chevron" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                <path d="m6 9 6 6 6-6" />
              </svg>
              <span className="release__title">{release.title}</span>
            </summary>
            <div className="release__body">{groups}</div>
          </details>
        )}
      </article>
    </li>
  );
}

export function WhatsNew(): ReactNode {
  return (
    <div className="whats-new">
      <h1>What's New?</h1>
      <p className="whats-new__lede">
        Everything that's changed on the SideQuests Board that you'll notice, newest first.
      </p>

      <details className="panel whats-new__how">
        <summary>How do version numbers work?</summary>
        <p>
          Each release has a number like <strong>1.4.2</strong>. Reading left to right:
        </p>
        <ul>
          <li>
            <strong>Last number</strong> goes up for fixes and small tweaks.
          </li>
          <li>
            <strong>Middle number</strong> goes up when something new arrives.
          </li>
          <li>
            <strong>First number</strong> goes up for a big change in how the board works or
            looks.
          </li>
        </ul>
        <p>
          Right now we're in <strong>early access</strong> (versions starting with 0). We're testing
          with trusted members and fixing things fast. Version <strong>1.0.0</strong> will be the
          launch for the whole server.
        </p>
      </details>

      <ol className="whats-new__list">
        {RELEASES.map((r, i) => (
          <ReleaseCard key={r.version} release={r} latest={i === 0} />
        ))}
      </ol>
    </div>
  );
}
