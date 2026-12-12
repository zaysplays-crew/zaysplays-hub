import type { ReactNode } from "react";
import { Link } from "react-router";
import { JoinDiscordButton } from "../components/JoinDiscordButton";

/** The SideQuests Board is open; the rest of the site is still being built. */
export function Home(): ReactNode {
	return (
		<section className="home">
			<Link to="/quests" className="home__door">
				<span className="home__door-badge">Open now!!🎉</span>
				<h1 className="home__door-title">📜 The SideQuests Board</h1>
				<span>
					Find work, find help, find your co-op partner, vouched for by the
					server. Go in →
				</span>
			</Link>

			<div className="home__join">
				<p>
					<strong>👋 New here?</strong> The board is for members of the
					Zaysplays Discord server. Hop in and then log in.
				</p>
				<JoinDiscordButton />
			</div>

			<aside className="home__sign" aria-labelledby="home-sign-title">
				<div className="home__sign-stripe stripes" aria-hidden="true" />
				<p className="home__eyebrow">
					🚧 Rest of the site: under construction
				</p>
				<h2 id="home-sign-title">More is on the way.</h2>
				<p>
					The SideQuests Board above is live and ready to use. The other
					pages on this site are still being built. Check back soon.
				</p>
				<div className="home__sign-stripe stripes" aria-hidden="true" />
			</aside>
		</section>
	);
}
