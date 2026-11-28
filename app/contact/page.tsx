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
      <div className="space-y-4">
        <a
          href="mailto:rakanalhakim@proton.me"
          className="surface flex flex-col gap-2 p-5 transition-colors hover:border-[var(--accent)] sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="meta mb-2">Email</p>
            <p className="text-base sm:text-lg break-all">rakanalhakim@proton.me</p>
          </div>
          <span className="meta text-[var(--accent)]">Write</span>
        </a>
        <a
          href="tel:+966559978463"
          className="surface flex flex-col gap-2 p-5 transition-colors hover:border-[var(--accent)] sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="meta mb-2">Phone</p>
            <p className="text-base sm:text-lg">+966 55 997 8463</p>
          </div>
          <span className="meta text-[var(--accent)]">Call</span>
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
