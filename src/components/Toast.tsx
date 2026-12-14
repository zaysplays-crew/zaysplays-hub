/**
 * Small pop-up messages in the bottom-right corner: `const toast = useToast(); toast("Saved!")`.
 * Each stays for 5 seconds, with a line that shrinks to show the time left.
 * Hover over it (or focus it with the keyboard) and the countdown pauses.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import "./Toast.css";

/**
 * "discord" = blurple, for logging in and syncing. "pin" = pink. "posted" = green.
 * "removed" = the bin's red. "saved" = the dressed-up one for saving My card.
 */
export type ToastTone = "discord" | "pin" | "posted" | "removed" | "saved";
export interface ToastOptions {
  tone?: ToastTone;
  /** A smaller second line. */
  detail?: string;
}
type ToastFn = (message: string, options?: ToastOptions) => void;
const ToastContext = createContext<ToastFn | null>(null);
const HoldContext = createContext<((change: 1 | -1) => void) | null>(null);

/** Freeze the countdowns while something covers the page, so no toast expires unseen. */
export function useToastHold(active: boolean): void {
  const change = useContext(HoldContext);
  useEffect(() => {
    if (!active || !change) return;
    change(1);
    return () => change(-1);
  }, [active, change]);
}

/** A little card that flips over once, with a tick on it. */
function SavedIcon(): ReactNode {
  return (
    <svg className="toast-pop__flip" viewBox="0 0 32 32" width="34" height="34" aria-hidden="true" focusable="false">
      <rect x="6" y="3" width="20" height="26" rx="3" fill="var(--c-taxi)" />
      <path d="m11 16.5 3.5 3.5 7-8" fill="none" stroke="var(--c-ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function useToast(): ToastFn {
  const fn = useContext(ToastContext);
  if (!fn) throw new Error("useToast must be used inside <ToastProvider>");
  return fn;
}

const SHOW_MS = 5000;

interface ToastData extends ToastOptions {
  id: number;
  text: string;
}

function ToastItem({ text, tone, detail, held, onDone }: Omit<ToastData, "id"> & { held: boolean; onDone: () => void }): ReactNode {
  const [hovered, setPaused] = useState(false);
  const paused = hovered || held;
  const remaining = useRef(SHOW_MS);
  const done = useRef(onDone);
  done.current = onDone;

  // Counts down while not paused; on pause, remember how much time is left.
  useEffect(() => {
    if (paused) return;
    const startedAt = performance.now();
    const timer = window.setTimeout(() => done.current(), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (performance.now() - startedAt));
    };
  }, [paused]);

  return (
    <div
      className="toast-pop"
      data-paused={paused}
      data-tone={tone}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {tone === "saved" && <SavedIcon />}
      <p>
        {text}
        {detail && <small>{detail}</small>}
      </p>
      <button type="button" aria-label="Dismiss message" onClick={onDone}>
        <span aria-hidden="true">✕</span>
      </button>
      <span
        className="toast-pop__timer"
        aria-hidden="true"
        style={{ animationDuration: `${SHOW_MS}ms` }}
      />
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }): ReactNode {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const [holds, setHolds] = useState(0);
  const changeHolds = useCallback((change: 1 | -1) => setHolds((n) => n + change), []);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number): void => {
    setToasts((all) => all.filter((t) => t.id !== id));
  }, []);

  const show = useCallback<ToastFn>((text, options) => {
    const id = ++nextId.current;
    setToasts((all) => [...all.slice(-2), { id, text, ...options }]); // at most 3 at once
  }, []);

  return (
    <ToastContext.Provider value={show}>
      <HoldContext.Provider value={changeHolds}>{children}</HoldContext.Provider>
      {/* The live region is always on the page so screen readers announce new toasts. */}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <ToastItem
            key={t.id}
            text={t.text}
            tone={t.tone}
            detail={t.detail}
            held={holds > 0}
            onDone={() => dismiss(t.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
