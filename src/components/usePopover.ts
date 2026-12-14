/**
 * The behaviour behind our little popovers (trust pill, badges): hover with a mouse, tap, or
 * Enter/Space opens; Escape or a click outside closes. It also nudges the popover sideways so it
 * never runs off a narrow screen.
 */
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

export interface Popover {
  open: boolean;
  panelId: string;
  wrapRef: RefObject<HTMLSpanElement | null>;
  panelRef: RefObject<HTMLSpanElement | null>;
  /** How far to move the panel right (negative = left) from where CSS puts it. */
  shift: number;
  wrapProps: {
    onPointerEnter: (e: ReactPointerEvent) => void;
    onPointerLeave: (e: ReactPointerEvent) => void;
  };
  /** For the button that opens it. */
  toggle: () => void;
}

const MARGIN = 12;

/** `align` says which edge of the button the panel lines up with in CSS. */
export function usePopover(align: "left" | "right" = "left"): Popover {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const wrapRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLSpanElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const openedByHover = useRef(false);
  const [shift, setShift] = useState(0);

  useLayoutEffect(() => {
    if (!open || !panelRef.current || !wrapRef.current) {
      setShift(0);
      return;
    }
    // Not window.innerWidth: phones widen that to fit an overflowing popover before we measure it.
    const screenWidth = document.documentElement.clientWidth;
    const wrap = wrapRef.current.getBoundingClientRect();
    // offsetWidth ignores the pop-in scaling.
    const width = panelRef.current.offsetWidth;
    const left = align === "left" ? wrap.left : wrap.right - width;
    const inside = Math.max(MARGIN, Math.min(left, screenWidth - MARGIN - width));
    setShift(inside - left);
  }, [open, align]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent): void => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return {
    open,
    panelId,
    wrapRef,
    panelRef,
    shift,
    wrapProps: {
      onPointerEnter: (e) => {
        if (e.pointerType !== "mouse") return;
        window.clearTimeout(hoverTimer.current);
        if (!open) openedByHover.current = true;
        setOpen(true);
      },
      onPointerLeave: (e) => {
        if (e.pointerType !== "mouse") return;
        hoverTimer.current = window.setTimeout(() => setOpen(false), 150);
      },
    },
    toggle: () => {
      if (openedByHover.current) {
        openedByHover.current = false; // hover already opened it, so keep it open
        return;
      }
      setOpen((o) => !o);
    },
  };
}
