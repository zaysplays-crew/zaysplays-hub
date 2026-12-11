/**
 * Talking to Discord. Pure helpers plus thin fetch wrappers; no database here.
 * We ask for two scopes only: `identify` and `guilds.members.read`.
 * The access token is used for a moment, then revoked. It is never stored.
 */
import { GUILD_ID } from "../shared/discord-config";
import { resolveRoles, snowflakeToDate } from "../shared/trust";
import type { TrustRoleKey } from "../shared/discord-config";

const API = "https://discord.com/api/v10";
export const DISCORD_SCOPES = "identify guilds.members.read";

export interface DiscordUser {
  id: string;
  username: string;
  global_name?: string | null;
  avatar?: string | null;
}

export interface DiscordGuildMember {
  roles: string[];
  joined_at: string;
  nick?: string | null;
}

/** The facts we keep about someone after they log in. */
export interface MemberRecord {
  id: string;
  username: string;
  displayName: string;
  avatarHash: string | null;
  roleKeys: TrustRoleKey[];
  level: number;
  accountCreatedAt: string;
  joinedServerAt: string;
}

export function authorizeUrl(clientId: string, redirectUri: string, state: string): string {
  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    redirect_uri: redirectUri,
    scope: DISCORD_SCOPES,
    state,
    prompt: "none", // skip the consent screen if they've already said yes once
  });
  return `https://discord.com/oauth2/authorize?${params}`;
}

/** Discord's answer → the small record we store. */
export function toMemberRecord(user: DiscordUser, member: DiscordGuildMember): MemberRecord {
  const { roleKeys, level } = resolveRoles(member.roles);
  return {
    id: user.id,
    username: user.username,
    // What the server shows: nickname first, then global display name, then username.
    displayName: (member.nick || user.global_name || user.username).slice(0, 60),
    avatarHash: user.avatar ?? null,
    roleKeys,
    level,
    accountCreatedAt: snowflakeToDate(user.id).toISOString(),
    joinedServerAt: new Date(member.joined_at).toISOString(),
  };
}

export function avatarUrl(id: string, hash: string | null): string | undefined {
  return hash && /^[a-z0-9_]+$/i.test(hash)
    ? `https://cdn.discordapp.com/avatars/${id}/${hash}.png?size=128`
    : undefined;
}

export class DiscordError extends Error {
  constructor(readonly status: number) {
    super(`Discord answered ${status}`);
  }
}

interface Creds {
  clientId: string;
  clientSecret: string;
}

export async function exchangeCode(
  creds: Creds,
  code: string,
  redirectUri: string,
): Promise<string> {
  const res = await fetch(`${API}/oauth2/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: creds.clientId,
      client_secret: creds.clientSecret,
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
  });
  if (!res.ok) throw new DiscordError(res.status);
  const body = (await res.json()) as { access_token?: unknown };
  if (typeof body.access_token !== "string") throw new DiscordError(502);
  return body.access_token;
}

export async function fetchUser(token: string): Promise<DiscordUser> {
  const res = await fetch(`${API}/users/@me`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new DiscordError(res.status);
  return (await res.json()) as DiscordUser;
}

/** null = they're not in the server. */
export async function fetchGuildMember(token: string): Promise<DiscordGuildMember | null> {
  const res = await fetch(`${API}/users/@me/guilds/${GUILD_ID}/member`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new DiscordError(res.status);
  return (await res.json()) as DiscordGuildMember;
}

/** Best effort: tell Discord we're done with the token. */
export async function revokeToken(creds: Creds, token: string): Promise<void> {
  try {
    await fetch(`${API}/oauth2/token/revoke`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: creds.clientId,
        client_secret: creds.clientSecret,
        token,
        token_type_hint: "access_token",
      }),
    });
  } catch {
    // Nothing to do; the token expires by itself anyway.
  }
}
