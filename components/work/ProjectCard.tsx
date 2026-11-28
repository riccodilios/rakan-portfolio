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
        "group surface glass-glow relative block overflow-hidden rounded-[1.35rem] transition-all duration-300 hover:border-violet-300/40 sm:rounded-[1.5rem]"
      )}
    >
      {/* Image-forward: taller media on mobile, shorter meta block */}
      <div className="relative aspect-[5/4] overflow-hidden bg-black/30 sm:aspect-[16/11]">
        {project.image ? (
          <Image
            src={project.image}
            alt={`${project.name} preview`}
            fill
            sizes="(min-width: 768px) 50vw, 50vw"
            className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-4 text-center">
            <p className="meta">{project.status}</p>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#07060f]/90 to-transparent sm:hidden" />
      </div>

      <div className="space-y-2 p-3 sm:space-y-2.5 sm:p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-sm tracking-tight text-[var(--text)] sm:text-lg">
            {project.name}
          </h3>
          {featured && (
            <span className="meta hidden shrink-0 text-[var(--accent)] sm:inline">
              {project.ownership}
            </span>
          )}
        </div>

        <p className="meta truncate text-[9px] sm:text-[11px]">
          {categoryLabels[project.category]}
        </p>

        {/* Description: desktop only — frees mobile space for image */}
        <p className="hidden text-sm leading-snug text-[var(--text-muted)] sm:line-clamp-2 sm:block">
          {project.shortDescription}
        </p>

        <div className="flex flex-wrap gap-1 sm:gap-1.5">
          {project.stack.slice(0, 2).map((item) => (
            <span
              key={item}
              className="rounded-full border border-white/10 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-[var(--text-faint)] sm:px-2 sm:py-0.5 sm:text-[9px]"
            >
              {item}
            </span>
          ))}
          {project.stack.length > 2 && (
            <span className="hidden rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--text-faint)] sm:inline">
              +{project.stack.length - 2}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
