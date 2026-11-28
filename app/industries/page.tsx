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
    <Section
      eyebrow="Industry profile"
      title="Where engineering has been applied"
      description="This section is distinct from technical competency. It documents industries and contexts of application, with clear distinctions between professional experience, project work, research, and future interest."
    >
      <div className="space-y-5">
        {industries.map((industry) => {
          const related = industry.relatedProjects
            .map((slug) => getProject(slug))
            .filter(Boolean)
            .filter((p) => p && p.status !== "needs-confirmation");

          return (
            <article key={industry.id} className="surface p-6 sm:p-8">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <h2 className="font-display text-2xl tracking-tight">
                  {industry.title}
                </h2>
                <span className="meta">{levelLabels[industry.level]}</span>
              </div>
              <p className="body-muted mt-4 max-w-3xl text-sm sm:text-base">
                {industry.description}
              </p>
              {related.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-3">
                  {related.map((project) =>
                    project ? (
                      <Link
                        key={project.slug}
                        href={`/work/${project.slug}`}
                        className="border border-[var(--border-soft)] px-3 py-2 text-sm text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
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
  );
}
