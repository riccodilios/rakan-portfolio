import type { Metadata } from "next";
import Link from "next/link";
import Section from "@/components/ui/Section";
import { industries, levelLabels } from "@/lib/industries";
import { getProject } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Industries",
  description:
    "Industry experience across MedTech, FinTech, GRC, SaaS, NFC, data systems, AI, and human-centered design.",
};

export default function IndustriesPage() {
  return (
    <div className="paper-texture">
      <Section
        eyebrow="Industry profile"
        title="Where engineering has been applied"
        description="This section is distinct from technical competency. It documents industries and contexts of application, with clear distinctions between professional experience, project work, research, and future interest."
      >
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          {industries.map((industry) => {
            const related = industry.relatedProjects
              .map((slug) => getProject(slug))
              .filter(Boolean)
              .filter((p) => p && p.status !== "needs-confirmation");

            return (
              <article key={industry.id} className="surface p-4 sm:p-7">
                <div className="flex flex-col gap-2 sm:gap-3">
                  <span className="meta">{levelLabels[industry.level]}</span>
                  <h2 className="font-display text-lg tracking-tight sm:text-2xl">
                    {industry.title}
                  </h2>
                </div>
                <p className="body-muted mt-3 text-xs sm:mt-4 sm:text-base">
                  {industry.description}
                </p>
                {related.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2 sm:mt-6 sm:gap-3">
                    {related.map((project) =>
                      project ? (
                        <Link
                          key={project.slug}
                          href={`/work/${project.slug}`}
                          className="chip hover:border-[var(--accent)] hover:text-[var(--text)]"
                        >
                          {project.name}
                        </Link>
                      ) : null
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </Section>
    </div>
  );
}
