import { describe, expect, it } from "vitest";
import pkg from "../package.json";
import { CURRENT_VERSION, RELEASES } from "./changelog";

const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const parts = (v: string): number[] => v.split(".").map(Number);

function isNewer(a: string, b: string): boolean {
  const [a1 = 0, a2 = 0, a3 = 0] = parts(a);
  const [b1 = 0, b2 = 0, b3 = 0] = parts(b);
  return a1 !== b1 ? a1 > b1 : a2 !== b2 ? a2 > b2 : a3 > b3;
}

describe("changelog", () => {
  it("uses proper MAJOR.MINOR.PATCH version numbers, each once", () => {
    for (const r of RELEASES) expect(r.version, r.version).toMatch(SEMVER);
    expect(new Set(RELEASES.map((r) => r.version)).size).toBe(RELEASES.length);
  });

  it("is listed newest first, with dates that never go backwards", () => {
    for (let i = 1; i < RELEASES.length; i++) {
      const newer = RELEASES[i - 1]!;
      const older = RELEASES[i]!;
      expect(isNewer(newer.version, older.version), `${newer.version} after ${older.version}`).toBe(true);
      expect(newer.date >= older.date, `${newer.version} date`).toBe(true);
    }
    for (const r of RELEASES) expect(r.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("gives every release a title and at least one plain-language change", () => {
    for (const r of RELEASES) {
      expect(r.title.trim().length, r.version).toBeGreaterThan(0);
      expect(r.changes.length, r.version).toBeGreaterThan(0);
      for (const c of r.changes) expect(c.text.trim().length, r.version).toBeGreaterThan(10);
    }
  });

  it("matches the version in package.json", () => {
    expect(CURRENT_VERSION).toBe(pkg.version);
  });
});
