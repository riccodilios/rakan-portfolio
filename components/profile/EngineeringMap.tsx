"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { domains } from "@/lib/domains";
import { getProject } from "@/lib/projects";
import { cn } from "@/lib/utils";

export default function EngineeringMap() {
  const [activeId, setActiveId] = useState(domains[0].id);
  const active = domains.find((d) => d.id === activeId) ?? domains[0];

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash && domains.some((d) => d.id === hash)) {
      setActiveId(hash);
    }
  }, []);

  const related = useMemo(
    () =>
      active.projectSlugs
        .map((slug) => getProject(slug))
        .filter(Boolean)
        .filter((p) => p && p.status !== "needs-confirmation"),
    [active]
  );

  const radius = 38;
  const cx = 50;
  const cy = 50;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="surface relative aspect-square overflow-hidden p-4 sm:p-6">
        <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="Engineering domain map">
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke="rgba(42,42,50,1)"
            strokeWidth="0.3"
            strokeDasharray="1.2 1.2"
          />
          {domains.map((domain, index) => {
            const angle = (index / domains.length) * Math.PI * 2 - Math.PI / 2;
            const x = cx + Math.cos(angle) * radius;
            const y = cy + Math.sin(angle) * radius;
            const isActive = domain.id === activeId;
            return (
              <g key={domain.id}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={x}
                  y2={y}
                  stroke={
                    isActive ? "rgba(122,147,174,0.55)" : "rgba(122,147,174,0.18)"
                  }
                  strokeWidth={isActive ? "0.35" : "0.2"}
                />
                <circle
                  cx={x}
                  cy={y}
                  r={isActive ? 2.4 : 1.6}
                  fill={isActive ? "#9bb0c5" : "#7a93ae"}
                  className="cursor-pointer"
                  onClick={() => setActiveId(domain.id)}
                />
                <text
                  x={x}
                  y={y + (y > cy ? 5 : -3.5)}
                  textAnchor="middle"
                  fill={isActive ? "#f4f4f1" : "#8b8b96"}
                  style={{ fontSize: "2.1px", letterSpacing: "0.05em" }}
                  className="cursor-pointer"
                  onClick={() => setActiveId(domain.id)}
                >
                  {domain.number}
                </text>
              </g>
            );
          })}
          <circle
            cx={cx}
            cy={cy}
            r="8"
            fill="rgba(17,17,20,0.95)"
            stroke="#7a93ae"
            strokeWidth="0.35"
          />
          <text
            x={cx}
            y={cy - 0.5}
            textAnchor="middle"
            fill="#f4f4f1"
            style={{ fontSize: "2.4px", letterSpacing: "0.08em" }}
          >
            PROFILE
          </text>
          <text
            x={cx}
            y={cy + 3}
            textAnchor="middle"
            fill="#8b8b96"
            style={{ fontSize: "1.8px" }}
          >
            Engineering
          </text>
        </svg>
        <p className="meta absolute bottom-4 left-4 right-4">
          Select a domain node to inspect disciplines and related work.
        </p>
      </div>

      <div>
        <div className="mb-5 flex flex-wrap gap-2">
          {domains.map((domain) => (
            <button
              key={domain.id}
              id={domain.id}
              type="button"
              onClick={() => setActiveId(domain.id)}
              className={cn(
                "border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors",
                domain.id === activeId
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]"
                  : "border-[var(--border-soft)] text-[var(--text-faint)] hover:text-[var(--text-muted)]"
              )}
            >
              {domain.number} {domain.title.split("&")[0].trim()}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="surface p-6 sm:p-8"
          >
            <p className="meta mb-3">{active.number}</p>
            <h2 className="font-display text-2xl sm:text-3xl tracking-tight">
              {active.title}
            </h2>
            <p className="body-muted mt-4 text-sm sm:text-base">
              {active.summary}
            </p>

            <div className="mt-8">
              <p className="meta mb-4">Disciplines</p>
              <ul className="space-y-2">
                {active.disciplines.map((item) => (
                  <li
                    key={item}
                    className="border-b border-[var(--border-soft)] pb-2 text-sm text-[var(--text-muted)]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <p className="meta mb-4">Related evidence</p>
              <div className="space-y-3">
                {related.length > 0 ? (
                  related.map((project) =>
                    project ? (
                      <Link
                        key={project.slug}
                        href={`/work/${project.slug}`}
                        className="flex items-center justify-between gap-4 border border-[var(--border-soft)] px-4 py-3 text-sm text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
                      >
                        <span>{project.name}</span>
                        <span className="meta">{project.contribution}</span>
                      </Link>
                    ) : null
                  )
                ) : (
                  <p className="text-sm text-[var(--text-faint)]">
                    Related public project evidence is limited or pending
                    confirmation.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
