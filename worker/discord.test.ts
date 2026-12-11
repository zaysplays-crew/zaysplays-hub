import { describe, expect, it } from "vitest";
import { LEVEL_ROLES, TRUST_ROLES } from "../shared/discord-config";
import { authorizeUrl, avatarUrl, toMemberRecord } from "./discord";

describe("authorizeUrl", () => {
  it("asks only for the two scopes we need", () => {
    const url = new URL(authorizeUrl("123", "http://localhost:5173/api/auth/callback", "abc"));
    expect(url.origin + url.pathname).toBe("https://discord.com/oauth2/authorize");
    expect(url.searchParams.get("scope")).toBe("identify guilds.members.read");
    expect(url.searchParams.get("state")).toBe("abc");
    expect(url.searchParams.get("redirect_uri")).toBe("http://localhost:5173/api/auth/callback");
  });
});

describe("toMemberRecord", () => {
  const user = { id: "175928847299117063", username: "someone", global_name: "Some One", avatar: "abc123" };
  const level10 = LEVEL_ROLES.find((r) => r.level === 10)!.id;

  it("turns Discord's answer into our record", () => {
    const r = toMemberRecord(user, {
      roles: [TRUST_ROLES.official.id, level10, "999"],
      joined_at: "2021-03-04T05:06:07.000000+00:00",
      nick: null,
    });
    expect(r).toMatchObject({
      id: user.id,
      username: "someone",
      displayName: "Some One",
      avatarHash: "abc123",
      roleKeys: ["official"],
      level: 10,
      accountCreatedAt: "2016-04-30T11:18:25.796Z",
      joinedServerAt: "2021-03-04T05:06:07.000Z",
    });
  });

  it("prefers the server nickname, then the display name, then the username", () => {
    const m = { roles: [], joined_at: "2021-01-01T00:00:00Z" };
    expect(toMemberRecord(user, { ...m, nick: "Nicky" }).displayName).toBe("Nicky");
    expect(toMemberRecord({ ...user, global_name: null }, m).displayName).toBe("someone");
  });
});

describe("avatarUrl", () => {
  it("builds a CDN link only for sane hashes", () => {
    expect(avatarUrl("1", "a_b2")).toBe("https://cdn.discordapp.com/avatars/1/a_b2.png?size=128");
    expect(avatarUrl("1", null)).toBeUndefined();
    expect(avatarUrl("1", "../../x")).toBeUndefined();
  });
});
