import type { Metadata } from "next";
import Section from "@/components/ui/Section";
import Button from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About",
  description:
    "How Rakan Al Hakim approaches engineering across software, data, infrastructure, AI, and human-centered systems.",
};

export default function AboutPage() {
  return (
    <div className="paper-texture">
      <Section
        eyebrow="About"
        title="How I approach engineering"
        description="Curiosity across technical disciplines, systems-level thinking, and the relationship between data, software, infrastructure, and users."
        narrow
      >
        <div className="space-y-6 text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
          <p>
            I work across software engineering, systems architecture, data and
            database systems, AI, infrastructure, cybersecurity, and interface
            design. The connecting thread is not a single stack | it is an
            interest in how technologies interact, how information moves, and how
            complex technical concepts become usable products.
          </p>
          <p>
            My practice includes building products end to end, contributing inside
            enterprise environments, researching emerging methods, and thinking
            carefully about human-computer interaction: cognitive load, trust,
            feedback, and the decisions interfaces ask people to make.
          </p>
          <p>
            I am based in Riyadh, Saudi Arabia. I care about technical precision,
            architectural clarity, and work that can be explained without
            exaggeration.
          </p>
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Button href="/profile">Technical profile</Button>
          <Button href="/contact" variant="secondary">
            Contact
          </Button>
        </div>

        <div className="surface mt-14 p-5 sm:p-6">
          <p className="meta mb-2">CV</p>
          <p className="text-sm text-[var(--text-muted)]">
            A downloadable CV asset is not present in this repository yet. Once
            provided, it can be linked from the homepage and contact page.
          </p>
        </div>
      </Section>
    </div>
  );
}
