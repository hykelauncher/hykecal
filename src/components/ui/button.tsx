import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "md" | "sm";

/**
 * Exported as a plain className function, not just the <Button> component,
 * so the exact same look applies to a <Link> or <a> (e.g. "Connect Google
 * Calendar" redirects to a route, it isn't a form submit) without
 * duplicating the style rules at each call site.
 */
export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md"): string {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-pill font-semibold transition duration-150 disabled:opacity-50 disabled:pointer-events-none";
  const sizes = { md: "px-5 py-2.5 text-sm", sm: "px-4 py-2 text-sm" };
  const variants = {
    primary: "bg-accent text-white shadow-card hover:bg-accent-hover hover:-translate-y-px",
    secondary: "bg-surface-muted text-foreground hover:bg-line/60",
    ghost: "text-foreground hover:bg-surface-muted",
    danger: "bg-accent-2-soft text-accent-2 hover:bg-accent-2 hover:text-white",
  };
  return `${base} ${sizes[size]} ${variants[variant]}`;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <button className={`${buttonClass(variant, size)} ${className}`} {...props} />;
}
