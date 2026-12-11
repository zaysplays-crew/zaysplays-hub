import { describe, expect, it } from "vitest";
import { findProblem, scanFields } from "./moderation";

const links = [
  "check https://evil.example/login",
  "http://x.y",
  "visit www.cheap-jobs.in now",
  "go to jobs-portal.com",
  "evil[.]com",
  "evil (dot) com",
  "hxxps://phish.me",
  "discord.gg/abc123",
  "bit.ly/3xYz",
  "t.me/someone",
  "see 192.168.1.1/admin",
  "ｅｖｉｌ．ｃｏｍ", // fullwidth letters
  "ev\u200Bil.com", // hidden zero-width character
  "javascript:alert(1)",
  "xn--pple-43d.com",
];

const contacts = [
  "mail me at someone@gmail.com",
  "someone [at] gmail.com",
  "call 9876543210",
  "call +91 98765 43210",
  "98765 43210",
  "text +1 415 555 2671",
  "dm me on whatsapp",
  "telegram me",
  "my insta is cool",
  "12345678901",
];

const scams = [
  "pay a registration fee first",
  "guaranteed income every month",
  "earn ₹5000 per day from home",
  "pay upfront to start",
  "double your money in a week",
];

const fine = [
  "Junior React dev looking for a first full-time role",
  "Salary 6.5 LPA to 9 LPA, 100000-150000 per month",
  "I know ASP.NET, VB.NET, Node.js, Next.js and Vue.js",
  "Budget: ₹10,00,000. 2 years of experience, e.g. Figma and i.e. UX",
  "Level 25 | Jeera Aadmi, joined 6 years ago",
  "Looking for a Telegram bot developer",
  "Need a Signal-boost for my portfolio, will share on Discord",
  "Open to remote or Mumbai/Pune. Pixel art. Mon-Fri, 9.30 to 5.30",
  "c++ c# f# .net",
];

describe("findProblem", () => {
  it.each(links)("blocks a link: %s", (t) => expect(findProblem(t)).toBe("link"));
  it.each(contacts)("blocks contact details: %s", (t) => expect(findProblem(t)).toBe("contact"));
  it.each(scams)("blocks scam phrasing: %s", (t) => expect(findProblem(t)).toBe("scam"));
  it.each(fine)("lets normal text through: %s", (t) => expect(findProblem(t)).toBeNull());
});

describe("scanFields", () => {
  it("names the field and never repeats the text", () => {
    const msg = scanFields([
      { label: "title", text: "Fine title" },
      { label: "details", text: "visit evil.com" },
    ]);
    expect(msg).toContain("details");
    expect(msg).not.toContain("evil.com");
    expect(scanFields([{ label: "title", text: "All good" }])).toBeNull();
  });
});
