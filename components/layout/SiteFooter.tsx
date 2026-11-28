import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border-soft)] py-12">
      <div className="container-site flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-lg tracking-tight">Rakan Al Hakim</p>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Software Engineer. Systems Thinker. Technology Builder.
          </p>
          <p className="mt-3 meta">Riyadh, Saudi Arabia</p>
        </div>
        <div className="flex flex-wrap gap-5 text-sm text-[var(--text-muted)]">
          <Link href="/work" className="hover:text-[var(--text)]">
            Work
          </Link>
          <Link href="/profile" className="hover:text-[var(--text)]">
            Profile
          </Link>
          <Link href="/contact" className="hover:text-[var(--text)]">
            Contact
          </Link>
          <a
            href="mailto:rakanalhakim@proton.me"
            className="hover:text-[var(--text)]"
          >
            Email
          </a>
        </div>
      </div>
      <div className="container-site mt-10">
        <p className="meta">
          © {new Date().getFullYear()} Rakan Al Hakim. Engineering across
          connected disciplines.
        </p>
      </div>
    </footer>
  );
}
