import type { HTMLAttributes } from "react";

export type BadgeTone = "accent" | "success" | "muted" | "coral";

const TONES: Record<BadgeTone, string> = {
  accent: "bg-accent-soft text-accent",
  success: "bg-success/10 text-success",
  muted: "bg-surface-muted text-muted",
  coral: "bg-accent-2-soft text-accent-2",
};

export function Badge({
  tone = "muted",
  className = "",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-xs font-semibold ${TONES[tone]} ${className}`}
      {...props}
    />
  );
}
