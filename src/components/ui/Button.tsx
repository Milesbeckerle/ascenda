import type { ReactNode } from "react";

type ButtonProps = {
  href?: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  variant?: "primary" | "ghost";
};

export function Button({
  href,
  children,
  className = "",
  ariaLabel,
  variant = "primary",
}: ButtonProps) {
  const baseClasses =
    "inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition-all duration-300 hover:-translate-y-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--glow-warm)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--bg)]";
  const variantClasses =
    variant === "ghost"
      ? "bg-transparent hover:bg-white/10 hover:shadow-[0_0_24px_rgba(168,85,247,0.20)]"
      : "hover:bg-white/10 hover:shadow-[0_0_28px_rgba(255,122,0,0.24)]";
  const composedClassName = `${baseClasses} ${variantClasses} ${className}`.trim();

  if (href) {
    return (
      <a href={href} className={composedClassName} aria-label={ariaLabel}>
        {children}
      </a>
    );
  }

  return (
    <button type="button" className={composedClassName} aria-label={ariaLabel}>
      {children}
    </button>
  );
}

