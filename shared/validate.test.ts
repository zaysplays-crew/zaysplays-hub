import { describe, expect, it } from "vitest";
import { cleanPortfolioUrl, parseTags, tagNote, validateNewQuest, validateProfile } from "./validate";

const good = {
  kind: "looking",
  title: "  Junior dev  ",
  details: "Hello\r\nworld",
  tags: ["#React", "react", " Design "],
  engagement: "Freelance",
  workMode: "Remote",
  location: " Mumbai ",
};

describe("validateNewQuest", () => {
  it("accepts a good quest and tidies it up", () => {
    const r = validateNewQuest(good);
    expect(r).toEqual({
      ok: true,
      value: {
        kind: "looking",
        title: "Junior dev",
        details: "Hello\nworld",
        tags: ["react", "design"],
        engagement: "Freelance",
        workMode: "Remote",
        location: "Mumbai",
      },
    });
  });

  it("rejects bad input with a friendly message", () => {
    expect(validateNewQuest(null).ok).toBe(false);
    expect(validateNewQuest({ ...good, kind: "selling" }).ok).toBe(false);
    expect(validateNewQuest({ ...good, title: "   " }).ok).toBe(false);
    expect(validateNewQuest({ ...good, title: "x".repeat(91) }).ok).toBe(false);
    expect(validateNewQuest({ ...good, details: "x".repeat(601) }).ok).toBe(false);
    expect(validateNewQuest({ ...good, engagement: "Slavery" }).ok).toBe(false);
    expect(validateNewQuest({ ...good, workMode: "Moon" }).ok).toBe(false);
    expect(validateNewQuest({ ...good, tags: "react" }).ok).toBe(false);
    expect(validateNewQuest({ ...good, location: "x".repeat(41) }).ok).toBe(false);
  });

  it("drops control characters and makes titles one line", () => {
    const r = validateNewQuest({ ...good, title: "Hi\u0000 there\nfriend" });
    expect(r.ok && r.value.title).toBe("Hi there friend");
  });

  it("caps tags at 5 and drops very long ones", () => {
    expect(parseTags("a,b,c,d,e,f,g")).toHaveLength(5);
    expect(parseTags(["x".repeat(25), "ok"])).toEqual(["ok"]);
  });

  it("never silently loses tags typed without commas", () => {
    const five = ["one", "two", "three", "four", "five"];
    expect(parseTags("one two three four five six")).toEqual(five);
    expect(parseTags("#one #two #three #four #five #six")).toEqual(five);
    expect(parseTags("react javascript typescript")).toEqual(["react", "javascript", "typescript"]);
    expect(parseTags("one; two\nthree")).toEqual(["one", "two", "three"]);
    expect(parseTags("c#, f#, pet rescue")).toEqual(["c#", "f#", "pet rescue"]);
  });

  it("tells the poster what was left out", () => {
    expect(tagNote("react, design")).toBeNull();
    expect(tagNote("a,b,c,d,e,f,g")).toContain("Left out: f, g.");
    expect(tagNote("x".repeat(25))).toContain("Too long");
    expect(tagNote("one two three four five")).toContain("commas");
  });

  it("takes a price only when it is whole rupees with a known unit", () => {
    const r = validateNewQuest({ ...good, price: { amount: 15000, unit: "month", extra: 1 } });
    expect(r.ok && r.value.price).toEqual({ amount: 15000, unit: "month" });
    expect(validateNewQuest({ ...good, price: { amount: 1.5, unit: "month" } }).ok).toBe(false);
    expect(validateNewQuest({ ...good, price: { amount: 9876543210, unit: "fixed" } }).ok).toBe(false);
    expect(validateNewQuest({ ...good, price: 500 }).ok).toBe(false);
  });

  it("refuses links, contact details and scam phrasing, naming the field", () => {
    const link = validateNewQuest({ ...good, details: "apply at evil.com" });
    expect(!link.ok && link.error).toContain("details");
    expect(validateNewQuest({ ...good, title: "DM me on whatsapp" }).ok).toBe(false);
    expect(validateNewQuest({ ...good, tags: ["evil.com"] }).ok).toBe(false);
    expect(validateNewQuest({ ...good, location: "https://x.co" }).ok).toBe(false);
    expect(validateNewQuest({ ...good, details: "pay a registration fee" }).ok).toBe(false);
    expect(validateProfile({ bio: "see my site evil.com", portfolioUrl: "" }).ok).toBe(false);
  });

  it("strips hidden characters", () => {
    const r = validateNewQuest({ ...good, title: "Hi\u200B there\u202E" });
    expect(r.ok && r.value.title).toBe("Hi there");
  });

  it("leaves out an empty location", () => {
    const r = validateNewQuest({ ...good, location: "  " });
    expect(r.ok && "location" in r.value).toBe(false);
  });
});

describe("portfolio links and profile", () => {
  it("only allows plain web links", () => {
    expect(cleanPortfolioUrl("")).toBe("");
    expect(cleanPortfolioUrl("example.com/me")).toBe("https://example.com/me");
    expect(cleanPortfolioUrl("http://example.com")).toBe("http://example.com/");
    expect(cleanPortfolioUrl("javascript:alert(1)")).toBeNull();
    expect(cleanPortfolioUrl("data:text/html,hi")).toBeNull();
    expect(cleanPortfolioUrl("https://user:pw@example.com")).toBeNull();
    expect(cleanPortfolioUrl("not a url")).toBeNull();
    expect(cleanPortfolioUrl("https://localhost")).toBeNull();
    expect(cleanPortfolioUrl("https://bit.ly/abc")).toBeNull();
    expect(cleanPortfolioUrl("https://discord.gg/abc")).toBeNull();
    expect(cleanPortfolioUrl("http://192.168.0.1/x")).toBeNull();
    expect(cleanPortfolioUrl("https://xn--pple-43d.com")).toBeNull();
    expect(cleanPortfolioUrl("https://me.github.io/work")).toBe("https://me.github.io/work");
  });

  it("validates a profile", () => {
    expect(validateProfile({ bio: " hi ", portfolioUrl: "example.com" })).toEqual({
      ok: true,
      value: { bio: "hi", portfolioUrl: "https://example.com/" },
    });
    expect(validateProfile({ bio: "x".repeat(201), portfolioUrl: "" }).ok).toBe(false);
    expect(validateProfile({ bio: "", portfolioUrl: "javascript:1" }).ok).toBe(false);
    expect(validateProfile({ bio: "", portfolioUrl: "" }).ok).toBe(true);
  });
});

describe("line breaks", () => {
  it("keeps them, shrinking a run of empty lines to one", () => {
    const quest = validateNewQuest({ ...good, details: "One\r\nTwo\n\n\n  \n\nThree" });
    expect(quest.ok && quest.value.details).toBe("One\nTwo\n\nThree");
    const profile = validateProfile({ bio: "Hi\n\n\n\nthere", portfolioUrl: "" });
    expect(profile.ok && profile.value.bio).toBe("Hi\n\nthere");
  });
});
