import type { ReactNode } from "react";
import type { Member } from "../../shared/types";

/** Generated initials avatar (real Discord avatars come with login). */
export function Avatar({ member, size = 40 }: { member: Member; size?: number }): ReactNode {
  const initials = member.displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        flex: "none",
        display: "inline-grid",
        placeItems: "center",
        borderRadius: "50%",
        border: "var(--border)",
        background: `hsl(${member.avatarHue} 85% 80%)`,
        color: "var(--c-ink)",
        font: `800 ${Math.round(size * 0.38)}px/1 var(--font-display)`,
      }}
    >
      {initials}
    </span>
  );
}
