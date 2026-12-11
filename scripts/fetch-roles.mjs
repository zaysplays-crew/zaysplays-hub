// One-off helper: lists every role in the server (name + ID) so nobody has to copy IDs by hand.
// Run with:  npm run roles
// Needs DISCORD_BOT_TOKEN and DISCORD_GUILD_ID in .dev.vars. Read-only; it changes nothing on Discord.
// The website itself never uses a bot. See CLAUDE.md.

const token = process.env.DISCORD_BOT_TOKEN;
const guildId = process.env.DISCORD_GUILD_ID;

if (!token || !guildId) {
  console.error("Missing DISCORD_BOT_TOKEN or DISCORD_GUILD_ID in .dev.vars (see .dev.vars.example).");
  process.exit(1);
}

const res = await fetch(`https://discord.com/api/v10/guilds/${guildId}/roles`, {
  headers: { Authorization: `Bot ${token}` },
});

if (!res.ok) {
  const hint =
    res.status === 401
      ? "Bot token is wrong or was reset."
      : res.status === 403 || res.status === 404
        ? "Bot isn't in this server yet (or the Server ID is wrong)."
        : "";
  console.error(`Discord said ${res.status} ${res.statusText}. ${hint}`);
  process.exit(1);
}

/** @type {{ id: string; name: string; position: number; managed: boolean }[]} */
const roles = await res.json();
roles.sort((a, b) => b.position - a.position); // same top-to-bottom order as Server Settings → Roles

console.log(`Server ${guildId}: ${roles.length} roles\n`);
for (const r of roles) {
  console.log(`${r.id}  ${r.name}${r.managed ? "  (bot/integration role)" : ""}`);
}
