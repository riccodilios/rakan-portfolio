import Link from "next/link";
import { cn } from "@/lib/utils";

type ButtonProps = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  external?: boolean;
};

export default function Button({
  href,
  children,
  variant = "primary",
  className,
  external,
}: ButtonProps) {
  const styles = {
    primary:
      "bg-[var(--text)] text-[var(--bg)] hover:bg-[var(--accent-strong)]",
    secondary:
      "border border-[var(--border)] bg-transparent text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent-strong)]",
    ghost:
      "text-[var(--text-muted)] hover:text-[var(--text)] underline-offset-4 hover:underline",
  };

  const classes = cn(
    "inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium transition-colors duration-300",
    styles[variant],
    className
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={classes}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
