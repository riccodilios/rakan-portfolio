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
        "group surface glass-glow block overflow-hidden rounded-[1.75rem] transition-all duration-300 hover:border-violet-300/40"
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden border-b border-[var(--border-soft)] bg-black/30">
        {project.image ? (
          <Image
            src={project.image}
            alt={`${project.name} preview`}
            fill
            sizes="(min-width: 768px) 50vw, 50vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-4 text-center sm:px-6">
            <p className="meta">{project.status}</p>
          </div>
        )}
      </div>
      <div className="p-3.5 sm:p-6">
        <div className="flex items-start justify-between gap-2 sm:gap-4">
          <div>
            <p className="meta mb-2 sm:mb-3">{categoryLabels[project.category]}</p>
            <h3 className="font-display text-base tracking-tight text-[var(--text)] sm:text-xl">
              {project.name}
            </h3>
          </div>
          <span className="meta shrink-0 text-[var(--accent)]">
            {project.ownership}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)] sm:mt-3 sm:text-sm">
          {project.shortDescription}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-5 sm:gap-2">
          {project.stack.slice(0, 4).map((item) => (
            <span key={item} className="chip">
              {item}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
