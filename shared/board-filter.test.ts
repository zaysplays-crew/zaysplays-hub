import { describe, expect, it } from "vitest";
import { cityOptions, matchesLocation, matchesSearch, boardOrder } from "./board-filter";
import type { Member, Quest } from "./types";

const author = { displayName: "Asha K", handle: "asha.k" } as Member;
const quest = (over: Partial<Quest> = {}): Quest => ({
  id: "1",
  kind: "hiring",
  authorId: "a",
  title: "Need a video editor",
  details: "Long-form YouTube series",
  tags: ["editing"],
  engagement: "Freelance",
  workMode: "Hybrid",
  location: "Mumbai",
  createdAt: "",
  expiresAt: "",
  ...over,
});

describe("matchesSearch", () => {
  it("finds a quest by its city (the bug: 'mumbai' found nothing)", () => {
    expect(matchesSearch(quest(), author, "mumbai")).toBe(true);
    expect(matchesSearch(quest(), author, "  MUMBAI ")).toBe(true);
  });
  it("looks at type, work style, tags, title and the poster", () => {
    for (const q of ["freelance", "hybrid", "editing", "video", "asha", "asha.k"]) {
      expect(matchesSearch(quest(), author, q)).toBe(true);
    }
  });
  it("needs every word to match", () => {
    expect(matchesSearch(quest(), author, "video mumbai")).toBe(true);
    expect(matchesSearch(quest(), author, "video delhi")).toBe(false);
  });
  it("matches everything when empty", () => {
    expect(matchesSearch(quest(), author, "   ")).toBe(true);
  });
});

describe("location filter", () => {
  it("filters by work style or by city, ignoring capitals", () => {
    expect(matchesLocation(quest(), "any")).toBe(true);
    expect(matchesLocation(quest(), "mode:Hybrid")).toBe(true);
    expect(matchesLocation(quest(), "mode:Remote")).toBe(false);
    expect(matchesLocation(quest({ location: "MUMBAI " }), "city:mumbai")).toBe(true);
    expect(matchesLocation(quest({ location: undefined }), "city:mumbai")).toBe(false);
  });
  it("lists each city once, A to Z", () => {
    const opts = cityOptions([
      quest({ location: "Pune" }),
      quest({ location: "mumbai" }),
      quest({ location: "Mumbai" }),
      quest({ location: undefined }),
    ]);
    expect(opts).toEqual([
      { value: "city:mumbai", label: "mumbai" },
      { value: "city:pune", label: "Pune" },
    ]);
  });
});

describe("boardOrder", () => {
  const q = (id: string, createdAt: string, pinnedAt?: string): Quest =>
    ({ id, createdAt, ...(pinnedAt ? { pinnedAt } : {}) }) as Quest;
  const list = [q("old-pin", "2026-01-01", "2026-02-01"), q("new", "2026-03-01"), q("mid", "2026-02-01")];
  const ids = (pinsFirst: boolean): string[] => [...list].sort(boardOrder(pinsFirst)).map((x) => x.id);

  it("puts pinned cards first only when asked", () => {
    expect(ids(true)).toEqual(["old-pin", "new", "mid"]);
    expect(ids(false)).toEqual(["new", "mid", "old-pin"]);
  });
});
