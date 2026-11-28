import type { Metadata } from "next";
import Section from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Rakan Al Hakim for engineering, product systems, and technical collaboration.",
};

export default function ContactPage() {
  return (
    <Section
      eyebrow="Contact"
      title="Start a precise conversation"
      description="For systems work, product engineering, technical collaboration, or research discussions."
      narrow
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <a
          href="mailto:rakanalhakim@proton.me"
          className="surface flex flex-col gap-2 p-5 transition-colors hover:border-[var(--accent)]"
        >
          <p className="meta mb-2">Email</p>
          <p className="break-all text-base sm:text-lg">rakanalhakim@proton.me</p>
          <span className="meta mt-2 text-[var(--accent)]">Write</span>
        </a>
        <a
          href="tel:+966559978463"
          className="surface flex flex-col gap-2 p-5 transition-colors hover:border-[var(--accent)]"
        >
          <p className="meta mb-2">Phone</p>
          <p className="text-base sm:text-lg">+966 55 997 8463</p>
          <span className="meta mt-2 text-[var(--accent)]">Call</span>
        </a>
      </div>

      <div className="mt-10 border-t border-[var(--border-soft)] pt-8">
        <p className="meta mb-3">Location</p>
        <p className="text-[var(--text-muted)]">Riyadh, Saudi Arabia</p>
        <p className="mt-2 text-sm text-[var(--text-faint)]">Lebanese</p>
      </div>
    </Section>
  );
}
