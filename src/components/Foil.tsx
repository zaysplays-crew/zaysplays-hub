/**
 * Makes a badge behave like a foil card: it tilts and catches the light under a mouse, and
 * swirls once when tapped or clicked. Nothing moves for people who prefer reduced motion.
 */
import { useCallback, useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import "./Foil.css";

const SWIRL_MS = 1600;
const clamp = (v: number): number => Math.max(-1, Math.min(1, v));
const prefersStill = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Foil({ children, autoPlay = false }: { children: ReactNode; autoPlay?: boolean }): ReactNode {
  const ref = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);

  /** x and y are the tilt (-1 to 1); on is how strongly the finish shows (0 to 1). */
  const set = useCallback((x: number, y: number, on: number): void => {
    const style = ref.current?.style;
    style?.setProperty("--foil-x", x.toFixed(3));
    style?.setProperty("--foil-y", y.toFixed(3));
    style?.setProperty("--foil-on", on.toFixed(3));
  }, []);

  const stop = useCallback((): void => cancelAnimationFrame(frame.current), []);

  const swirl = useCallback((): void => {
    stop();
    if (prefersStill()) return set(0, 0, 1);
    let start: number | null = null;
    const step = (now: number): void => {
      start ??= now;
      const k = Math.min(1, (now - start) / SWIRL_MS);
      if (k === 1) return set(0, 0, 0);
      const ease = Math.sin(k * Math.PI);
      set(Math.sin(k * Math.PI * 2) * ease, Math.cos(k * Math.PI * 2) * ease * 0.7, Math.max(0.4, ease));
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, [set, stop]);

  useEffect(() => {
    if (autoPlay) swirl();
    return stop;
  }, [autoPlay, swirl, stop]);

  const follow = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse") return; // a finger gets the swirl from its tap instead
    if (prefersStill()) return set(0, 0, 1);
    stop();
    const box = e.currentTarget.getBoundingClientRect();
    set(
      clamp(((e.clientX - box.left) / box.width) * 2 - 1),
      clamp(((e.clientY - box.top) / box.height) * 2 - 1),
      1,
    );
  };

  return (
    <span
      ref={ref}
      className="foil"
      onPointerMove={follow}
      onPointerDown={swirl}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return; // a finger lifting shouldn't cut the swirl short
        stop();
        set(0, 0, 0);
      }}
    >
      <span className="foil__card">
        {children}
        <span className="foil__brush" />
        <span className="foil__glint" />
      </span>
    </span>
  );
}
