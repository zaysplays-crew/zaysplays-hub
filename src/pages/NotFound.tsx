import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";

export function NotFound(): ReactNode {
  const { pathname } = useLocation();
  return (
    <section className="panel gate" aria-labelledby="nf-title">
      <p className="gate__emoji" aria-hidden="true">🚉</p>
      <h1 id="nf-title">Wrong platform!</h1>
      <p>
        This train doesn't stop at <code>{pathname}</code>. Happens to the best of us.
      </p>
      <p className="nf__actions">
        <Link className="btn btn--taxi" to="/quests">
          Take me to the board
        </Link>
        <Link className="btn" to="/">
          Home
        </Link>
      </p>
    </section>
  );
}
