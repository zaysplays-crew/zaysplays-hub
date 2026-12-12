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

/** "discord" = a Discord-blurple accent, used for the welcome message after logging in. */
export interface ToastOptions {
  tone?: "discord";
}
type ToastFn = (message: string, options?: ToastOptions) => void;
const ToastContext = createContext<ToastFn | null>(null);

export function useToast(): ToastFn {
  const fn = useContext(ToastContext);
  if (!fn) throw new Error("useToast must be used inside <ToastProvider>");
  return fn;
}

const SHOW_MS = 5000;

function ToastItem({ text, tone, onDone }: { text: string; tone?: "discord"; onDone: () => void }): ReactNode {
  const [paused, setPaused] = useState(false);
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
      <p>{text}</p>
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
  const [toasts, setToasts] = useState<{ id: number; text: string; tone?: "discord" }[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number): void => {
    setToasts((all) => all.filter((t) => t.id !== id));
  }, []);

  const show = useCallback<ToastFn>((text, options) => {
    const id = ++nextId.current;
    setToasts((all) => [...all.slice(-2), { id, text, tone: options?.tone }]); // at most 3 at once
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/* The live region is always on the page so screen readers announce new toasts. */}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <ToastItem key={t.id} text={t.text} tone={t.tone} onDone={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
