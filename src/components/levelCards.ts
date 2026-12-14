/**
 * Cards in a row share one height, so their name rows line up. That would also make every
 * neighbour grow when one card's text is opened. These hold each card at its "all closed" height
 * instead, so only the opened card gets taller.
 */
import { useCallback, useLayoutEffect, useRef, type RefCallback } from "react";

/** Measures the rows with every text closed, then holds each card at that height. */
export function levelCards(grid: HTMLElement): void {
  const cards = [...grid.children].filter((c): c is HTMLElement => c instanceof HTMLElement);
  const texts = [...grid.querySelectorAll<HTMLElement>(".quest__details")];
  // Back to plain CSS, with open text counted as closed.
  delete grid.dataset["held"];
  for (const card of cards) card.style.minHeight = "";
  for (const text of texts) text.dataset["measure"] = "true";
  const heights = cards.map((card) => card.offsetHeight);
  cards.forEach((card, i) => {
    card.style.minHeight = `${heights[i]}px`;
  });
  grid.dataset["held"] = "true";
  // Re-open without replaying the slide: apply the height before transitions come back.
  for (const text of texts) {
    text.style.transition = "none";
    delete text.dataset["measure"];
  }
  void grid.offsetHeight;
  for (const text of texts) text.style.transition = "";
}

const relevel = (grid: HTMLElement | null): void => {
  if (grid?.dataset["held"]) levelCards(grid);
};

/** For the board's grid: measure again when its cards or its width change. */
export function useLevelledGrid(cardsKey: string): RefCallback<HTMLDivElement> {
  const gridRef = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => relevel(gridRef.current), [cardsKey]);
  return useCallback((grid: HTMLDivElement | null) => {
    if (!grid) return;
    gridRef.current = grid;
    let width = grid.clientWidth;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      if (grid.clientWidth === width) return;
      width = grid.clientWidth;
      cancelAnimationFrame(frame);
      // A frame later, so the "Read more" buttons have settled at the new width.
      frame = requestAnimationFrame(() => relevel(grid));
    });
    observer.observe(grid);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      gridRef.current = null;
    };
  }, []);
}
