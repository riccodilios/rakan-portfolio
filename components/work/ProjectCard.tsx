import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/types";
import { categoryLabels } from "@/lib/projects";
import { cn } from "@/lib/utils";

export default function ProjectCard({
  project,
  featured = false,
}: {
  project: Project;
  featured?: boolean;
}) {
  return (
    <Link
      href={`/work/${project.slug}`}
      className={cn(
        "group block border border-[var(--border)] bg-[var(--bg-elevated)] transition-colors duration-300 hover:border-[var(--accent)]",
        featured && "lg:col-span-1"
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden border-b border-[var(--border-soft)] bg-[var(--surface)]">
        {project.image ? (
          <Image
            src={project.image}
            alt={`${project.name} preview`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-center">
            <p className="meta">{project.status}</p>
          </div>
        )}
      </div>
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="meta mb-3">{categoryLabels[project.category]}</p>
            <h3 className="font-display text-xl tracking-tight text-[var(--text)]">
              {project.name}
            </h3>
          </div>
          <span className="meta shrink-0 text-[var(--accent)]">
            {project.ownership}
          </span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
          {project.shortDescription}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {project.stack.slice(0, 4).map((item) => (
            <span
              key={item}
              className="border border-[var(--border-soft)] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-faint)]"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
