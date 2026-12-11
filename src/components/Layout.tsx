import { useEffect, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { useSession } from "../session/session";
import { Avatar } from "./Avatar";
import { TRUST_FAQ_PATH } from "./TrustPill";
import "./Layout.css";

function DemoBar(): ReactNode {
  const { demo, me, trustOf } = useSession();
  if (!demo) return null;
  const { members, setMeId } = demo;
  return (
    <div className="demo-bar">
      <div className="demo-bar__stripe stripes" aria-hidden="true" />
      <div className="container demo-bar__row">
        <p>
          <strong>DEMO</strong> · fake members · nothing is saved
        </p>
        <label className="demo-bar__picker">
          <span>Pretend to be:</span>
          <select value={me?.id ?? ""} onChange={(e) => setMeId(e.target.value || null)}>
            <option value="">Logged out</option>
            {members.map((m) => {
              const t = trustOf(m);
              return (
                <option key={m.id} value={m.id}>
                  {m.displayName} ({t.tier.label}, Lvl {m.level})
                </option>
              );
            })}
          </select>
        </label>
      </div>
    </div>
  );
}

function ScrollToTop(): null {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function Layout(): ReactNode {
  const { me, logout } = useSession();
  const { pathname } = useLocation();
  const onHome = pathname === "/";
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <ScrollToTop />
      <DemoBar />
      <header className="site-header container">
        <Link to="/" className="brand" aria-current={onHome ? "page" : undefined}>
          <span className="brand__small">Zaysplays</span>
          <span className="brand__big">Side-Quest Board</span>
        </Link>
        <nav aria-label="Main">
          <NavLink to="/quests" end>
            Board
          </NavLink>
          <NavLink to="/quests/new">Post a quest</NavLink>
          {me && <NavLink to="/profile">My card</NavLink>}
          <NavLink to={TRUST_FAQ_PATH}>How trust works</NavLink>
        </nav>
        {me && (
          <div className="whoami">
            <Avatar member={me} size={36} />
            <span>
              Hi, <strong>{me.displayName}</strong>
            </span>
            <button type="button" className="btn btn--ghost" onClick={() => void logout()}>
              Log out
            </button>
          </div>
        )}
      </header>
      <main id="main" className="container">
        <Outlet />
      </main>
      <footer className="site-footer container">
        <p>
          Built by members of the Zaysplays Discord community. An unofficial fan community
          project, not affiliated with José Covaco.
        </p>
        <p>
          Open source.{" "}
          <Link to={TRUST_FAQ_PATH}>How trust pills work</Link>.
        </p>
      </footer>
    </>
  );
}
