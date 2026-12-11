/**
 * Our own "are you sure?" dialog, used instead of the browser's plain confirm() box.
 * It's built on the native <dialog> element, so the page behind is locked, Tab stays inside,
 * Escape cancels and focus returns to where you were.
 *
 *   const confirm = useConfirm();
 *   if (await confirm({ title: "Delete it?", message: "…", confirmLabel: "Delete" })) { … }
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import "./ConfirmDialog.css";

export interface ConfirmOptions {
  title: string;
  message: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  /** "danger" = red confirm button, for things that can't be undone. */
  tone?: "danger" | "normal";
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function useConfirm(): ConfirmFn {
  const fn = useContext(ConfirmContext);
  if (!fn) throw new Error("useConfirm must be used inside <ConfirmProvider>");
  return fn;
}

export function ConfirmProvider({ children }: { children: ReactNode }): ReactNode {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const resolver = useRef<((answer: boolean) => void) | null>(null);
  const titleId = useId();
  const messageId = useId();

  const confirm = useCallback<ConfirmFn>((opts) => {
    resolver.current?.(false); // a newer question replaces an unanswered one
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
      setOptions(opts);
    });
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!options || !dialog || dialog.open) return;
    dialog.showModal();
    // Start on the safe choice so a stray Enter never deletes anything.
    cancelRef.current?.focus();
  }, [options]);

  const answer = (value: boolean): void => {
    resolver.current?.(value);
    resolver.current = null;
    dialogRef.current?.close();
    setOptions(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <dialog
        ref={dialogRef}
        className="confirm"
        data-tone={options?.tone ?? "normal"}
        aria-labelledby={titleId}
        aria-describedby={messageId}
        onClose={() => answer(false)} // Escape
        onClick={(e) => {
          // Clicking the dimmed area outside the box cancels.
          if (e.target === e.currentTarget) answer(false);
        }}
      >
        {options && (
          <div className="confirm__box">
            <h2 id={titleId} className="confirm__title">
              {options.title}
            </h2>
            <div id={messageId} className="confirm__message">
              {options.message}
            </div>
            <div className="confirm__actions">
              <button ref={cancelRef} type="button" className="btn" onClick={() => answer(false)}>
                {options.cancelLabel ?? "Cancel"}
              </button>
              <button
                type="button"
                className={options.tone === "danger" ? "btn btn--danger" : "btn btn--taxi"}
                onClick={() => answer(true)}
              >
                {options.confirmLabel}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </ConfirmContext.Provider>
  );
}
