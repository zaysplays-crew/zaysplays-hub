import { describe, expect, it } from "vitest";
import { hasProfanity, moderateQuest } from "./moderation";

describe("hasProfanity", () => {
  it.each(["what the fuck", "f.u.c.k this", "f u c k", "fuuuuck", "you are a b1tch", "madarchod", "BHENCHOD"])(
    "catches: %s",
    (t) => expect(hasProfanity(t)).toBe(true),
  );

  it.each([
    "Junior React developer looking for work",
    "Scunthorpe classic, assess my assignment, Cockburn Street",
    "Need a game designer for a pixel-art horror project",
    "Hiring a class instructor, grassroots NGO, Essex and Sussex based",
    "Bhavesh, Chutney recipes, and Randy from Pune",
    "I know C, C++, R and a bit of D. Level 5 | a b c",
  ])("lets normal text through: %s", (t) => expect(hasProfanity(t)).toBe(false));
});

describe("moderateQuest", () => {
  const q = {
    kind: "hiring" as const,
    title: "Need an editor",
    details: "Long-form series",
    tags: ["editing"],
    engagement: "Freelance" as const,
    workMode: "Remote" as const,
  };
  it("flags the field without repeating the word", () => {
    const msg = moderateQuest({ ...q, details: "this is fucking shit" });
    expect(msg).toContain("details");
    expect(msg).not.toMatch(/fuck|shit/i);
    expect(moderateQuest(q)).toBeNull();
  });
});
