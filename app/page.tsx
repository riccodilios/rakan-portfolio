import Link from "next/link";
import Hero from "@/components/home/Hero";
import Section from "@/components/ui/Section";
import Button from "@/components/ui/Button";
import ProjectCard from "@/components/work/ProjectCard";
import { getSelectedProjects } from "@/lib/projects";
import { domains } from "@/lib/domains";
import { industries } from "@/lib/industries";
import { levelLabels } from "@/lib/industries";

export default function HomePage() {
  const selected = getSelectedProjects().slice(0, 6);

  return (
    <>
      <Hero />

      <Section
        eyebrow="Selected work"
        title="Products and systems with engineering depth"
        description="A curated set of independent products, professional systems work, and research represented with accurate ownership and contribution context."
      >
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          {selected.map((project) => (
            <ProjectCard key={project.slug} project={project} featured />
          ))}
        </div>
        <div className="mt-10">
          <Button href="/work" variant="secondary">
            Open full project archive
          </Button>
        </div>
      </Section>

      <div className="rule container-site my-4" />

      <Section
        eyebrow="Technical profile"
        title="Competency as a connected engineering system"
        description="Ten domains spanning software, data, AI, security, infrastructure, UX/HCI, research, and leadership | designed to show how disciplines interact."
      >
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {domains.map((domain) => (
            <Link
              key={domain.id}
              href={`/profile#${domain.id}`}
              className="surface-soft p-4 transition-colors hover:border-[var(--accent)] sm:p-5"
            >
              <p className="meta mb-3">{domain.number}</p>
              <p className="text-sm leading-snug text-[var(--text)] sm:text-base">
                {domain.title}
              </p>
            </Link>
          ))}
        </div>
        <div className="mt-10">
          <Button href="/profile" variant="secondary">
            Explore engineering map
          </Button>
        </div>
      </Section>

      <div className="rule container-site my-4" />

      <Section
        eyebrow="Industry application"
        title="Where the engineering has been applied"
        description="Distinct from technical competency: industries and domains where systems thinking has been put into practice."
      >
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {industries.slice(0, 6).map((industry) => (
            <div key={industry.id} className="surface p-4 sm:p-6">
              <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <h3 className="font-display text-base tracking-tight sm:text-lg">
                  {industry.title}
                </h3>
                <span className="meta">{levelLabels[industry.level]}</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                {industry.description}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-10">
          <Button href="/industries" variant="secondary">
            View industry profile
          </Button>
        </div>
      </Section>

      <div className="rule container-site my-4" />

      <Section
        eyebrow="Currently exploring"
        title="Directions under active attention"
      >
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {[
            {
              title: "Systems architecture",
              text: "Multi-tenant platforms, integration architecture, and operational software design.",
            },
            {
              title: "Data migration & integrity",
              text: "Legacy database reverse engineering, transformation, and compatibility under enterprise constraints.",
            },
            {
              title: "PropTech expansion",
              text: "Interest in real-estate tokenization and blockchain integration as an emerging direction.",
            },
            {
              title: "Human-centered systems",
              text: "Interfaces that reduce cognitive load and make complex technical decisions clearer.",
            },
          ].map((item) => (
            <div key={item.title} className="surface-soft p-4 sm:p-5">
              <h3 className="font-display text-base tracking-tight sm:text-lg">
                {item.title}
              </h3>
              <p className="mt-3 text-xs text-[var(--text-muted)] sm:text-sm">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
