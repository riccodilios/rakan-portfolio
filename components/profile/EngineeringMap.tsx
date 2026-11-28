"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { domains } from "@/lib/domains";
import { getProject } from "@/lib/projects";
import { cn } from "@/lib/utils";

const ProfileScene = dynamic(() => import("@/components/profile/ProfileScene"), {
  ssr: false,
  loading: () => (
    <div className="surface glass-glow relative aspect-square w-full overflow-hidden rounded-[1.75rem] lg:h-[560px] lg:aspect-auto">
      <div className="absolute inset-0 animate-pulse bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),transparent_60%)]" />
      <p className="meta absolute bottom-4 left-4 text-violet-200/70">
        Loading 3D map...
      </p>
    </div>
  ),
});

export default function EngineeringMap() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = domains[activeIndex];

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    const idx = domains.findIndex((d) => d.id === hash);
    if (idx >= 0) setActiveIndex(idx);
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setActiveIndex((i) => {
          const next = (i + 1) % domains.length;
          window.history.replaceState(null, "", `#${domains[next].id}`);
          return next;
        });
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((i) => {
          const next = (i - 1 + domains.length) % domains.length;
          window.history.replaceState(null, "", `#${domains[next].id}`);
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
      <div>
        <ProfileScene activeIndex={activeIndex} onSelect={go} />
        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => go(activeIndex - 1)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white transition hover:border-violet-300/40 hover:bg-violet-500/15"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>
          <p className="meta text-center text-violet-200/70">
            {active.number} / {String(domains.length).padStart(2, "0")}
          </p>
          <button
            type="button"
            onClick={() => go(activeIndex + 1)}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white transition hover:border-violet-300/40 hover:bg-violet-500/15"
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
            initial={{ opacity: 0, y: 14, rotateX: -6 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="surface glass-glow rounded-[1.75rem] p-6 sm:p-8"
          >
            <p className="meta mb-3 text-violet-200/80">{active.number}</p>
            <h2 className="font-display text-2xl tracking-tight text-white sm:text-3xl">
              {active.title}
            </h2>
            <p className="body-muted mt-4 text-sm sm:text-base">{active.summary}</p>

            <div className="mt-8">
              <p className="meta mb-4">Discipline graph</p>
              <div className="grid grid-cols-2 gap-2">
                {active.disciplines.map((item, i) => (
                  <motion.div
                    key={item}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-3 text-sm text-[var(--text-muted)]"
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
                        className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 px-4 py-3 text-sm text-[var(--text-muted)] transition hover:border-violet-300/40 hover:bg-violet-500/10 hover:text-white"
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
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
