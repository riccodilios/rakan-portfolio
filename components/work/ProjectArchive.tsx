"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/lib/types";
import { categoryLabels } from "@/lib/projects";
import ProjectCard from "@/components/work/ProjectCard";
import { cn } from "@/lib/utils";

type Filters = {
  category: string;
  industry: string;
  domain: string;
  ownership: string;
};

const empty: Filters = {
  category: "all",
  industry: "all",
  domain: "all",
  ownership: "all",
};

export default function ProjectArchive({
  projects,
  industries,
  domains,
  types,
}: {
  projects: Project[];
  industries: string[];
  domains: string[];
  types: string[];
}) {
  const [filters, setFilters] = useState<Filters>(empty);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (filters.category !== "all" && p.category !== filters.category) return false;
      if (filters.industry !== "all" && !p.industries.includes(filters.industry))
        return false;
      if (filters.domain !== "all" && !p.domains.includes(filters.domain))
        return false;
      if (filters.ownership !== "all" && p.ownership !== filters.ownership)
        return false;
      return true;
    });
  }, [projects, filters]);

  const grouped = useMemo(() => {
    const order: Project["category"][] = [
      "independent",
      "enterprise",
      "ai-research",
      "historical",
    ];
    return order
      .map((category) => ({
        category,
        items: filtered.filter((p) => p.category === category),
      }))
      .filter((g) => g.items.length > 0);
  }, [filtered]);

  return (
    <div>
      <div className="mb-10 grid gap-3 border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <FilterSelect
          label="Category"
          value={filters.category}
          onChange={(value) => setFilters((f) => ({ ...f, category: value }))}
          options={[
            { value: "all", label: "All categories" },
            ...Object.entries(categoryLabels).map(([value, label]) => ({
              value,
              label,
            })),
          ]}
        />
        <FilterSelect
          label="Industry"
          value={filters.industry}
          onChange={(value) => setFilters((f) => ({ ...f, industry: value }))}
          options={[
            { value: "all", label: "All industries" },
            ...industries.map((value) => ({ value, label: value })),
          ]}
        />
        <FilterSelect
          label="Domain"
          value={filters.domain}
          onChange={(value) => setFilters((f) => ({ ...f, domain: value }))}
          options={[
            { value: "all", label: "All domains" },
            ...domains.map((value) => ({ value, label: value })),
          ]}
        />
        <FilterSelect
          label="Ownership"
          value={filters.ownership}
          onChange={(value) => setFilters((f) => ({ ...f, ownership: value }))}
          options={[
            { value: "all", label: "All types" },
            ...types.map((value) => ({ value, label: value })),
          ]}
        />
      </div>

      <div className="mb-8 flex items-center justify-between gap-4">
        <p className="meta">
          {filtered.length} project{filtered.length === 1 ? "" : "s"}
        </p>
        <button
          type="button"
          className="meta text-[var(--text-muted)] hover:text-[var(--text)]"
          onClick={() => setFilters(empty)}
        >
          Reset filters
        </button>
      </div>

      <div className="space-y-16">
        {grouped.map((group) => (
          <div key={group.category}>
            <div className="mb-6 flex items-end justify-between gap-4 border-b border-[var(--border-soft)] pb-4">
              <h2 className="font-display text-2xl tracking-tight">
                {categoryLabels[group.category]}
              </h2>
              <span className="meta">{group.items.length}</span>
            </div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {group.items.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          </div>
        ))}
        {grouped.length === 0 && (
          <p className="body-muted">No projects match the current filters.</p>
        )}
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="meta mb-2 block">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "w-full border border-[var(--border-soft)] bg-[var(--bg)] px-3 py-2.5",
          "text-sm text-[var(--text)] outline-none focus:border-[var(--accent)]"
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
