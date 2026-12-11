import type { ReactNode } from "react";
import { Link } from "react-router";

/** The Side-Quest Board is open; the rest of the site is still being built. */
export function Home(): ReactNode {
  return (
    <section className="home">
      <Link to="/quests" className="home__door">
        <span className="home__door-badge">Open now</span>
        <span className="home__door-emoji" aria-hidden="true">📜</span>
        <h1 className="home__door-title">The Side-Quest Board</h1>
        <span>
          Find work, find help, find your co-op partner, vouched for by the server. Go in →
        </span>
      </Link>

      <aside className="home__sign" aria-labelledby="home-sign-title">
        <div className="home__sign-stripe stripes" aria-hidden="true" />
        <p className="home__eyebrow">🚧 Rest of the site: under construction</p>
        <h2 id="home-sign-title">More is on the way.</h2>
        <p>
          The Side-Quest Board above is live and ready to use. The other pages on this site are
          still being built. Pardon the dust (and the chai stains).
        </p>
        <div className="home__sign-stripe stripes" aria-hidden="true" />
      </aside>
    </section>
  );
}
