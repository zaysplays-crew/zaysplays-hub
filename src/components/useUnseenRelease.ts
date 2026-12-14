/**
 * Is there a release this visitor hasn't looked at yet? The last version they saw on
 * "What's New?" is remembered on their own device; nothing is sent to the server.
 */
import { useEffect, useState } from "react";
import { CURRENT_VERSION } from "../../shared/changelog";

const KEY = "sqb_seen_version";

// Storage can be blocked (private windows, strict settings). Then the dot simply stays.
function readSeen(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function useUnseenRelease(pathname: string): boolean {
  const [seen, setSeen] = useState(readSeen);
  useEffect(() => {
    if (pathname !== "/whats-new") return;
    setSeen(CURRENT_VERSION);
    try {
      window.localStorage.setItem(KEY, CURRENT_VERSION);
    } catch {
      // Not remembered for next time; nothing else to do.
    }
  }, [pathname]);
  return seen !== CURRENT_VERSION;
}
