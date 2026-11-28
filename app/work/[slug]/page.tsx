import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Button from "@/components/ui/Button";
import { categoryLabels, getProject, projects } from "@/lib/projects";

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const project = getProject(params.slug);
  if (!project) return { title: "Project" };
  return {
    title: project.name,
    description: project.shortDescription,
  };
}

export default function ProjectCaseStudyPage({ params }: Props) {
  const project = getProject(params.slug);
  if (!project) notFound();

  return (
    <article className="pb-24">
      <div className="border-b border-[var(--border-soft)]">
        <div className="container-site py-16 sm:py-20">
          <Link href="/work" className="meta hover:text-[var(--text)]">
            ← Back to archive
          </Link>
          <p className="meta mt-8 mb-4">{categoryLabels[project.category]}</p>
          <h1 className="display max-w-4xl text-4xl sm:text-5xl md:text-6xl">
            {project.name}
          </h1>
          <p className="body-muted mt-6 max-w-2xl text-lg">
            {project.shortDescription}
          </p>
          <div className="mt-8 flex flex-wrap gap-6 text-sm text-[var(--text-muted)]">
            <span>
              <span className="meta mr-2">Role</span>
              {project.role}
            </span>
            <span>
              <span className="meta mr-2">Contribution</span>
              {project.contribution}
            </span>
            <span>
              <span className="meta mr-2">Ownership</span>
              {project.ownership}
            </span>
            <span>
              <span className="meta mr-2">Status</span>
              {project.status}
            </span>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {project.url && (
              <Button href={project.url} external>
                Open live project
              </Button>
            )}
            {project.github && (
              <Button href={project.github} external variant="secondary">
                GitHub
              </Button>
            )}
          </div>
        </div>
      </div>

      {project.image && (
        <div className="container-site py-10">
          <div className="relative aspect-[16/9] overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
            <Image
              src={project.image}
              alt={`${project.name} visual`}
              fill
              priority
              className="object-cover"
              sizes="(min-width: 1024px) 1000px, 100vw"
            />
          </div>
        </div>
      )}

      <div className="container-site grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
          <div>
            <p className="meta mb-3">Stack</p>
            <div className="flex flex-wrap gap-2">
              {project.stack.length > 0 ? (
                project.stack.map((item) => (
                  <span
                    key={item}
                    className="border border-[var(--border)] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-faint)]"
                  >
                    {item}
                  </span>
                ))
              ) : (
                <p className="text-sm text-[var(--text-faint)]">
                  Stack pending confirmation
                </p>
              )}
            </div>
          </div>
          <div>
            <p className="meta mb-3">Domains</p>
            <p className="text-sm text-[var(--text-muted)]">
              {project.domains.join(" · ")}
            </p>
          </div>
          <div>
            <p className="meta mb-3">Industries</p>
            <p className="text-sm text-[var(--text-muted)]">
              {project.industries.join(" · ")}
            </p>
          </div>
        </aside>

        <div className="space-y-10">
          <CaseBlock title="01 — Overview" body={project.overview} />
          <CaseBlock title="02 — Problem or objective" body={project.problem} />
          <CaseBlock
            title="03 — My role"
            body={`${project.role}. Contribution type: ${project.contribution}. Ownership: ${project.ownership}.`}
          />
          <CaseBlock
            title="04 — Architecture and technical approach"
            body={project.architecture}
          />
          <CaseList
            title="05 — Engineering contributions"
            items={project.contributions}
          />
          <CaseList title="06 — Technologies used" items={project.stack} />
          <CaseList
            title="07 — Challenges and decisions"
            items={project.challenges}
          />
          <CaseBlock title="08 — Outcome and available evidence" body={project.outcome} />

          {project.needsConfirmation && project.needsConfirmation.length > 0 && (
            <div className="border border-[var(--border)] bg-[var(--accent-soft)] p-6">
              <p className="meta mb-3">Needs confirmation</p>
              <ul className="space-y-2 text-sm text-[var(--text-muted)]">
                {project.needsConfirmation.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          )}

          {project.status === "confidential" && (
            <div className="surface p-6">
              <p className="meta mb-3">Confidential boundary</p>
              <p className="text-sm text-[var(--text-muted)]">
                Implementation details, datasets, algorithms, and internal
                results are intentionally withheld.
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function CaseBlock({ title, body }: { title: string; body?: string }) {
  return (
    <section>
      <h2 className="font-display text-xl tracking-tight">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
        {body || "Details available upon confirmation or omitted where unverified."}
      </p>
    </section>
  );
}

function CaseList({ title, items }: { title: string; items?: string[] }) {
  return (
    <section>
      <h2 className="font-display text-xl tracking-tight">{title}</h2>
      {items && items.length > 0 ? (
        <ul className="mt-3 space-y-2 text-sm text-[var(--text-muted)] sm:text-base">
          {items.map((item) => (
            <li key={item} className="border-b border-[var(--border-soft)] pb-2">
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-[var(--text-faint)]">
          Details available upon confirmation or omitted where unverified.
        </p>
      )}
    </section>
  );
}
