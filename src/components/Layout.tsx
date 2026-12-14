import { useEffect, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { useSession } from "../session/session";
import { CURRENT_VERSION } from "../../shared/changelog";
import { DISCORD_INVITE_URL } from "../../shared/discord-config";
import { Avatar } from "./Avatar";
import { useConfirm } from "./ConfirmDialog";
import { JoinDiscordButton } from "./JoinDiscordButton";
import { Notifications } from "./Notifications";
import { useUnseenRelease } from "./useUnseenRelease";
import { TRUST_FAQ_PATH } from "./TrustPill";
import { ABOUT_PATH } from "../pages/AboutPrivacy";
import { REPO_URL } from "../../shared/links";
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
  const { me, loading, logout } = useSession();
  const confirm = useConfirm();
  const onLogout = async (): Promise<void> => {
    const sure = await confirm({
      title: "Log out?",
      message: "You'll need to log in with Discord again to browse or post.",
      confirmLabel: "Yes, log me out",
      cancelLabel: "Stay logged in",
    });
    if (sure) await logout();
  };
  const { pathname } = useLocation();
  const onHome = pathname === "/";
  const unseenRelease = useUnseenRelease(pathname);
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
          <span className="brand__big">SideQuests Board</span>
        </Link>
        <nav aria-label="Main">
          <NavLink to="/quests" end>
            Board
          </NavLink>
          <NavLink to="/quests/new">Post a quest</NavLink>
          {me && <NavLink to="/profile">My card</NavLink>}
          <NavLink to={TRUST_FAQ_PATH}>How trust works</NavLink>
          <NavLink to="/whats-new">
            What's New?
            {unseenRelease && (
              <>
                <span className="nav-dot" aria-hidden="true" />
                <span className="visually-hidden"> (new updates)</span>
              </>
            )}
          </NavLink>
        </nav>
        {!me && !loading && (
          <div className="whoami">
            <JoinDiscordButton label="Join server" />
          </div>
        )}
        {me && (
          <div className="whoami whoami--me">
            <Notifications />
            <Avatar member={me} size={36} />
            <span className="whoami__name" title={me.displayName}>
              Hi, <strong>{me.displayName}</strong>
            </span>
            <button type="button" className="btn btn--ghost" onClick={() => void onLogout()}>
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
        <ul className="site-footer__links">
          <li>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">Open source</a>
          </li>
          <li>
            <Link to={TRUST_FAQ_PATH}>How trust pills work</Link>
          </li>
          <li>
            <Link to={ABOUT_PATH}>Q&amp;A &amp; privacy</Link>
          </li>
          <li>
            <a href={DISCORD_INVITE_URL} target="_blank" rel="noopener noreferrer">
              Join the Discord server
            </a>
          </li>
          <li>
            <Link to="/whats-new">What's New?</Link> (v{CURRENT_VERSION})
          </li>
        </ul>
      </footer>
    </>
  );
}
