import type { ReactNode } from "react";
import type { Member } from "../../shared/types";

/** Discord avatar when we have one, otherwise a generated initials avatar. */
export function Avatar({ member, size = 40 }: { member: Member; size?: number }): ReactNode {
  const shared = {
    width: size,
    height: size,
    flex: "none",
    borderRadius: "50%",
    border: "var(--border)",
  } as const;

  if (member.avatarUrl) {
    return (
      <img
        src={member.avatarUrl}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        referrerPolicy="no-referrer"
        style={{ ...shared, objectFit: "cover", background: "var(--c-paper)" }}
      />
    );
  }

  const initials = member.displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => Array.from(w)[0] ?? "")
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      style={{
        ...shared,
        display: "inline-grid",
        placeItems: "center",
        background: `hsl(${member.avatarHue} 85% 80%)`,
        color: "var(--c-ink)",
        font: `800 ${Math.round(size * 0.38)}px/1 var(--font-display)`,
      }}
    >
      {initials}
    </span>
  );
}
