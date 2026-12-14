import { describe, expect, it } from "vitest";
import { BADGE_KEYS, BADGE_SLOTS, BADGES, badgesForPost, badgeShelf, countingDay, HIDDEN_SLOTS, isBadgeKey } from "./badges";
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

  it("keeps a secret badge secret until it is earned", () => {
    const before = badgeShelf([]);
    expect(before.some((s) => "key" in s && s.key === "double-take")).toBe(false);
    const after = badgeShelf(["double-take"]);
    expect(after).toHaveLength(BADGE_SLOTS);
    expect(after[0]).toEqual({ kind: "earned", key: "double-take" });
    expect(after.filter((s) => s.kind === "hidden")).toHaveLength(HIDDEN_SLOTS - 1);
  });

  it("shows the ones still to earn as locked", () => {
    const shelf = badgeShelf(["first-post"]);
    expect(shelf[1]).toEqual({ kind: "locked", key: "bug-bounty" });
  });

  it("counts a badge once", () => {
    expect(badgeShelf(["first-post", "first-post"]).filter((s) => s.kind === "earned")).toHaveLength(1);
  });
});

describe("badgesForPost", () => {
  const onsite = { kind: "looking", workMode: "On-site", engagement: "Full-time" } as const;

  it("always gives the first-post and kind badges", () => {
    expect(badgesForPost(onsite, [], false, 1)).toEqual(["first-post", "meter-down"]);
    expect(badgesForPost({ ...onsite, kind: "hiring" }, [], false, 1)).toEqual(["first-post", "shutter-up"]);
  });

  it("gives Both Sides once someone has posted each kind", () => {
    expect(badgesForPost(onsite, ["shutter-up"], false, 1)).toContain("both-sides");
    expect(badgesForPost(onsite, ["meter-down"], false, 1)).not.toContain("both-sides");
  });

  it("notices a price, remote work and early access", () => {
    const keys = badgesForPost(
      { kind: "hiring", workMode: "Remote", engagement: "Freelance", price: { amount: 500, unit: "hour" } },
      [],
      true,
      1,
    );
    expect(keys).toEqual(["first-post", "shutter-up", "price-tag", "pyjama-shift", "early-bird"]);
    expect(badgesForPost({ ...onsite, workMode: "Hybrid" }, [], false, 1)).not.toContain("pyjama-shift");
  });

  it("notices a city", () => {
    expect(badgesForPost({ ...onsite, location: "Pune" }, [], false, 1)).toContain("local-express");
    expect(badgesForPost(onsite, [], false, 1)).not.toContain("local-express");
  });

  it("gives Learner's Licence only to someone looking for an internship", () => {
    const intern = { ...onsite, engagement: "Internship" } as const;
    expect(badgesForPost(intern, [], false, 1)).toContain("l-plate");
    expect(badgesForPost({ ...intern, kind: "hiring" }, [], false, 1)).not.toContain("l-plate");
    expect(badgesForPost(onsite, [], false, 1)).not.toContain("l-plate");
  });

  it("gives the chai and coffee badges after enough different days", () => {
    expect(badgesForPost(onsite, [], false, 4)).not.toContain("cutting-chai");
    expect(badgesForPost(onsite, [], false, 5)).toContain("cutting-chai");
    expect(badgesForPost(onsite, [], false, 9)).not.toContain("regular-customer");
    expect(badgesForPost(onsite, [], false, 10)).toContain("regular-customer");
  });

  it("counts days by India's clock", () => {
    expect(countingDay(new Date("2026-12-15T18:29:00Z"))).toBe("2026-12-15");
    expect(countingDay(new Date("2026-12-15T18:31:00Z"))).toBe("2026-12-16");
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
