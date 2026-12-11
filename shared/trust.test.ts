import { describe, expect, it } from "vitest";
import { TRUST_ROLES, LEVEL_ROLES } from "./discord-config";
import {
  checkGate,
  computeTrust,
  formatDuration,
  resolveRoles,
  snowflakeToDate,
  type MemberSignals,
} from "./trust";

const NOW = new Date("2026-12-11T12:00:00Z");
const daysAgo = (n: number): Date => new Date(NOW.getTime() - n * 86_400_000);

const base = (over: Partial<MemberSignals> = {}): MemberSignals => ({
  accountCreatedAt: daysAgo(1000),
  joinedServerAt: daysAgo(400),
  roleKeys: [],
  level: 12,
  ...over,
});

describe("computeTrust tiers", () => {
  it("staff role wins over everything", () => {
    const r = computeTrust(base({ roleKeys: ["crew2k", "karyakarta", "shivsainik"] }), NOW);
    expect(r.tier.key).toBe("crew");
    expect(r.notableRoles[0]).toBe("shivsainik");
  });

  it("Karyakarta, ZP Founding Crew and Official are Trusted", () => {
    expect(computeTrust(base({ roleKeys: ["karyakarta"] }), NOW).tier.key).toBe("trusted");
    expect(computeTrust(base({ roleKeys: ["official"] }), NOW).tier.key).toBe("trusted");
    expect(computeTrust(base({ roleKeys: ["zpFoundingCrew", "crew5k"] }), NOW).tier.key).toBe(
      "trusted",
    );
  });

  it("any early-member role is OG, listed rarest first", () => {
    const r = computeTrust(base({ roleKeys: ["crew10k", "crew2k"] }), NOW);
    expect(r.tier.key).toBe("og");
    expect(r.notableRoles).toEqual(["crew2k", "crew10k"]);
  });

  it("Regular needs BOTH level 10+ and 90+ days in the server", () => {
    expect(computeTrust(base({ level: 10, joinedServerAt: daysAgo(90) }), NOW).tier.key).toBe(
      "regular",
    );
    expect(computeTrust(base({ level: 9, joinedServerAt: daysAgo(500) }), NOW).tier.key).toBe(
      "new",
    );
    expect(computeTrust(base({ level: 40, joinedServerAt: daysAgo(89) }), NOW).tier.key).toBe(
      "new",
    );
  });

  it("marks the deciding reason", () => {
    const r = computeTrust(base({ roleKeys: ["crew2k"] }), NOW);
    expect(r.reasons.filter((x) => x.decisive).map((x) => x.text)[0]).toMatch(/^2K Crew/);
  });
});

describe("checkGate", () => {
  it("blocks viewing for accounts under 30 days old", () => {
    const g = checkGate(base({ accountCreatedAt: daysAgo(10) }), NOW);
    expect(g.canView).toBe(false);
    expect(g.canPost).toBe(false);
    expect(g.blockers[0]).toMatch(/20 days/);
  });

  it("lets level 1-4 view but not post", () => {
    const g = checkGate(base({ level: 4 }), NOW);
    expect(g).toMatchObject({ canView: true, canPost: false });
  });

  it("lets level 5+ post", () => {
    expect(checkGate(base({ level: 5 }), NOW).canPost).toBe(true);
  });
});

describe("helpers", () => {
  it("decodes a Discord snowflake (example from Discord's docs)", () => {
    expect(snowflakeToDate("175928847299117063").toISOString()).toBe("2016-04-30T11:18:25.796Z");
  });

  it("formats durations", () => {
    expect(formatDuration(1)).toBe("1 day");
    expect(formatDuration(12)).toBe("12 days");
    expect(formatDuration(400)).toBe("1 yr 1 mo");
    expect(formatDuration(365 * 3)).toBe("3 yrs");
  });

  it("ignores roles whose IDs are still TODO", () => {
    const saved = TRUST_ROLES.admin.id;
    TRUST_ROLES.admin.id = "TODO";
    try {
      expect(resolveRoles(["TODO", "123"])).toEqual({ roleKeys: [], level: 0 });
    } finally {
      TRUST_ROLES.admin.id = saved;
    }
  });

  it("maps IDs to keys and the highest level", () => {
    const l5 = LEVEL_ROLES.find((r) => r.level === 5)!;
    const l25 = LEVEL_ROLES.find((r) => r.level === 25)!;
    const saved = { admin: TRUST_ROLES.admin.id, l5: l5.id, l25: l25.id };
    TRUST_ROLES.admin.id = "111";
    l5.id = "555";
    l25.id = "2525";
    try {
      expect(resolveRoles(["555", "111", "2525", "999"])).toEqual({
        roleKeys: ["admin"],
        level: 25,
      });
    } finally {
      TRUST_ROLES.admin.id = saved.admin;
      l5.id = saved.l5;
      l25.id = saved.l25;
    }
  });

  it("has a unique, filled-in ID for every configured role", () => {
    const ids = [...Object.values(TRUST_ROLES).map((r) => r.id), ...LEVEL_ROLES.map((r) => r.id)];
    expect(ids.every((id) => /^\d{17,20}$/.test(id))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
