import { describe, expect, it } from "vitest";
import { BADGE_KEYS, BADGE_SLOTS, BADGES, badgeShelf, HIDDEN_SLOTS, isBadgeKey } from "./badges";
import { validateReadIds } from "./validate";

describe("badges", () => {
  it("only accepts keys we know", () => {
    expect(isBadgeKey("bug-bounty")).toBe(true);
    expect(isBadgeKey("first-post")).toBe(true);
    expect(isBadgeKey("toString")).toBe(false);
    expect(isBadgeKey("made-up")).toBe(false);
    expect(isBadgeKey(3)).toBe(false);
  });

  it("gives each badge its own name, and real IDs for the role ones", () => {
    const names = BADGE_KEYS.map((k) => BADGES[k].name);
    expect(new Set(names).size).toBe(names.length);
    for (const key of BADGE_KEYS) {
      const id = BADGES[key].roleId;
      if (id !== undefined) expect(id).toMatch(/^\d{17,20}$/);
    }
  });
});

describe("badgeShelf", () => {
  it("always has the same number of places, with earned ones first", () => {
    for (const earned of [[], ["first-post"], ["first-post", "bug-bounty"]] as const) {
      const shelf = badgeShelf([...earned]);
      expect(shelf).toHaveLength(BADGE_SLOTS);
      expect(shelf.filter((s) => s.kind === "earned")).toHaveLength(earned.length);
      expect(shelf.slice(0, earned.length).map((s) => "key" in s && s.key)).toEqual([...earned]);
      expect(shelf.filter((s) => s.kind === "hidden")).toHaveLength(HIDDEN_SLOTS);
    }
  });

  it("shows the ones still to earn as locked", () => {
    const shelf = badgeShelf(["first-post"]);
    expect(shelf[1]).toEqual({ kind: "locked", key: "bug-bounty" });
  });

  it("counts a badge once", () => {
    expect(badgeShelf(["first-post", "first-post"]).filter((s) => s.kind === "earned")).toHaveLength(1);
  });
});

describe("validateReadIds", () => {
  it("takes a short list of ids", () => {
    expect(validateReadIds({ ids: ["a1", "b2-c3"] })).toEqual({ ok: true, value: ["a1", "b2-c3"] });
  });

  it("rejects anything else", () => {
    const bad = [null, {}, { ids: "a" }, { ids: [] }, { ids: [1] }, { ids: ["x y"] }, { ids: ["a".repeat(65)] }];
    for (const input of bad) expect(validateReadIds(input).ok).toBe(false);
    expect(validateReadIds({ ids: Array.from({ length: 51 }, () => "a") }).ok).toBe(false);
  });
});
