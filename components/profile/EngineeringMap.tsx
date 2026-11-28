"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { domains } from "@/lib/domains";
import { getProject } from "@/lib/projects";
import { cn } from "@/lib/utils";

export default function EngineeringMap() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = domains[activeIndex];

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    const idx = domains.findIndex((d) => d.id === hash);
    if (idx >= 0) setActiveIndex(idx);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setActiveIndex((i) => (i + 1) % domains.length);
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((i) => (i - 1 + domains.length) % domains.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const related = useMemo(
    () =>
      active.projectSlugs
        .map((slug) => getProject(slug))
        .filter(Boolean)
        .filter((p) => p && p.status !== "needs-confirmation"),
    [active]
  );

  const go = (index: number) => {
    const next = (index + domains.length) % domains.length;
    setActiveIndex(next);
    window.history.replaceState(null, "", `#${domains[next].id}`);
  };

  const cx = 200;
  const cy = 200;
  const radius = 148;

  return (
    <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
      <div className="surface glass-glow relative overflow-hidden rounded-3xl p-4 sm:p-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(167,139,250,0.22),transparent_45%),radial-gradient(circle_at_70%_80%,rgba(99,102,241,0.16),transparent_40%)]" />

        <svg
          viewBox="0 0 400 400"
          className="relative z-10 h-auto w-full"
          role="img"
          aria-label="Technical domains map"
        >
          <defs>
            <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.05" />
            </radialGradient>
            <filter id="softGlow">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke="rgba(196,181,253,0.18)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle
            cx={cx}
            cy={cy}
            r={radius * 0.62}
            fill="none"
            stroke="rgba(167,139,250,0.12)"
            strokeWidth="1"
          />

          {domains.map((domain, index) => {
            const angle = (index / domains.length) * Math.PI * 2 - Math.PI / 2;
            const x = cx + Math.cos(angle) * radius;
            const y = cy + Math.sin(angle) * radius;
            const isActive = index === activeIndex;
            return (
              <g key={domain.id}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={x}
                  y2={y}
                  stroke={
                    isActive
                      ? "rgba(196,181,253,0.75)"
                      : "rgba(167,139,250,0.18)"
                  }
                  strokeWidth={isActive ? 2 : 1}
                />
                <circle
                  cx={x}
                  cy={y}
                  r={isActive ? 14 : 10}
                  fill={isActive ? "#a78bfa" : "rgba(15,10,30,0.9)"}
                  stroke={isActive ? "#ede9fe" : "rgba(196,181,253,0.45)"}
                  strokeWidth={isActive ? 2 : 1.5}
                  filter={isActive ? "url(#softGlow)" : undefined}
                  className="cursor-pointer"
                  onClick={() => go(index)}
                />
                <text
                  x={x}
                  y={y + 1}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={isActive ? "#0f0a1e" : "#e9d5ff"}
                  fontSize="8"
                  fontFamily="ui-monospace, monospace"
                  className="pointer-events-none"
                >
                  {domain.number}
                </text>
              </g>
            );
          })}

          <circle cx={cx} cy={cy} r="46" fill="url(#coreGlow)" />
          <circle
            cx={cx}
            cy={cy}
            r="42"
            fill="rgba(15,10,30,0.88)"
            stroke="rgba(196,181,253,0.45)"
            strokeWidth="1.5"
          />
          <text
            x={cx}
            y={cy - 6}
            textAnchor="middle"
            fill="#ddd6fe"
            fontSize="9"
            letterSpacing="1.5"
            fontFamily="ui-monospace, monospace"
          >
            CORE
          </text>
          <text
            x={cx}
            y={cy + 10}
            textAnchor="middle"
            fill="#f5f3ff"
            fontSize="11"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            Engineering
          </text>
        </svg>

        <div className="relative z-20 mt-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => go(activeIndex - 1)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white transition hover:border-violet-300/40 hover:bg-violet-500/15"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>
          <p className="meta text-center">
            {active.number} / {String(domains.length).padStart(2, "0")} · click
            nodes or use arrows
          </p>
          <button
            type="button"
            onClick={() => go(activeIndex + 1)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white transition hover:border-violet-300/40 hover:bg-violet-500/15"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div>
        <div className="mb-5 flex flex-wrap gap-2">
          {domains.map((domain, index) => (
            <button
              key={domain.id}
              id={domain.id}
              type="button"
              onClick={() => go(index)}
              className={cn(
                "rounded-full border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-all",
                index === activeIndex
                  ? "border-violet-300/50 bg-violet-500/20 text-white shadow-[0_0_20px_rgba(139,92,246,0.25)]"
                  : "border-white/10 text-[var(--text-faint)] hover:text-white"
              )}
            >
              {domain.number}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28 }}
            className="surface glass-glow rounded-3xl p-6 sm:p-8"
          >
            <p className="meta mb-3 text-violet-200/80">{active.number}</p>
            <h2 className="font-display text-2xl tracking-tight text-white sm:text-3xl">
              {active.title}
            </h2>
            <p className="body-muted mt-4 text-sm sm:text-base">{active.summary}</p>

            <div className="mt-8">
              <p className="meta mb-4">Discipline graph</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {active.disciplines.map((item, i) => (
                  <motion.div
                    key={item}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3 text-sm text-[var(--text-muted)]"
                  >
                    {item}
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <p className="meta mb-4">Linked evidence</p>
              <div className="space-y-3">
                {related.length > 0 ? (
                  related.map((project) =>
                    project ? (
                      <Link
                        key={project.slug}
                        href={`/work/${project.slug}`}
                        className="flex items-center justify-between gap-4 rounded-xl border border-white/10 px-4 py-3 text-sm text-[var(--text-muted)] transition hover:border-violet-300/40 hover:bg-violet-500/10 hover:text-white"
                      >
                        <span>{project.name}</span>
                        <span className="meta">{project.contribution}</span>
                      </Link>
                    ) : null
                  )
                ) : (
                  <p className="text-sm text-[var(--text-faint)]">
                    Related public evidence is limited or pending confirmation.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={() => go(activeIndex - 1)}
                className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/80 hover:border-violet-300/40"
              >
                Previous domain
              </button>
              <button
                type="button"
                onClick={() => go(activeIndex + 1)}
                className="rounded-full bg-violet-500/25 px-4 py-2 text-sm text-white hover:bg-violet-500/40"
              >
                Next domain
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
