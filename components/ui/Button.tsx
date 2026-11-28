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
      "bg-gradient-to-r from-violet-500 to-purple-400 text-white shadow-[0_0_30px_rgba(139,92,246,0.35)] hover:from-violet-400 hover:to-purple-300",
    secondary:
      "border border-[var(--border)] bg-white/[0.03] text-[var(--text)] backdrop-blur-md hover:border-[var(--accent)] hover:bg-white/[0.06]",
    ghost:
      "text-[var(--text-muted)] hover:text-[var(--text)] underline-offset-4 hover:underline",
  };

  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all duration-300",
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
