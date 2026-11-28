"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { domains } from "@/lib/domains";
import { getProject } from "@/lib/projects";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function EngineeringMap() {
  const [activeId, setActiveId] = useState(domains[0].id);
  const sceneRef = useRef<HTMLDivElement>(null);
  const active = domains.find((d) => d.id === activeId) ?? domains[0];

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [14, -14]), {
    stiffness: 120,
    damping: 18,
  });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-18, 18]), {
    stiffness: 120,
    damping: 18,
  });

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash && domains.some((d) => d.id === hash)) setActiveId(hash);
  }, []);

  useGSAP(
    () => {
      gsap.from(".orbit-ring", {
        scale: 0.7,
        opacity: 0,
        duration: 1.2,
        stagger: 0.12,
        ease: "power3.out",
      });
      gsap.from(".domain-node", {
        opacity: 0,
        scale: 0.4,
        duration: 0.8,
        stagger: 0.05,
        delay: 0.2,
        ease: "back.out(1.6)",
      });
    },
    { scope: sceneRef }
  );

  const related = useMemo(
    () =>
      active.projectSlugs
        .map((slug) => getProject(slug))
        .filter(Boolean)
        .filter((p) => p && p.status !== "needs-confirmation"),
    [active]
  );

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
      <div
        ref={sceneRef}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="surface glass-glow relative aspect-square overflow-hidden rounded-3xl p-4 sm:p-6"
        style={{ perspective: 1200 }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(167,139,250,0.22),transparent_45%),radial-gradient(circle_at_70%_80%,rgba(99,102,241,0.18),transparent_40%)]" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at center, rgba(255,255,255,0.35) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            maskImage: "radial-gradient(circle at center, black, transparent 70%)",
          }}
        />

        <motion.div
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="relative h-full w-full"
        >
          <div
            className="orbit-ring absolute left-1/2 top-1/2 h-[78%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-300/20"
            style={{ transform: "translateZ(20px)" }}
          />
          <div
            className="orbit-ring absolute left-1/2 top-1/2 h-[58%] w-[58%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-fuchsia-300/20"
            style={{ transform: "translateZ(40px) rotateX(18deg)" }}
          />
          <div
            className="orbit-ring absolute left-1/2 top-1/2 h-[38%] w-[38%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-indigo-300/25"
            style={{ transform: "translateZ(70px) rotateY(12deg)" }}
          />

          <div
            className="absolute left-1/2 top-1/2 z-20 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-violet-200/30 bg-violet-500/20 shadow-[0_0_60px_rgba(139,92,246,0.45)] backdrop-blur-xl"
            style={{ transform: "translateZ(90px)" }}
          >
            <span className="meta text-violet-100">Core</span>
            <span className="mt-1 text-center font-display text-sm leading-tight text-white">
              Engineering
              <br />
              Profile
            </span>
          </div>

          {domains.map((domain, index) => {
            const angle = (index / domains.length) * Math.PI * 2 - Math.PI / 2;
            const radius = 38;
            const x = 50 + Math.cos(angle) * radius;
            const y = 50 + Math.sin(angle) * radius;
            const isActive = domain.id === activeId;
            return (
              <button
                key={domain.id}
                id={domain.id}
                type="button"
                className={cn(
                  "domain-node absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-2xl border px-3 py-2 text-left transition-all duration-300",
                  isActive
                    ? "border-violet-200/50 bg-violet-500/30 shadow-[0_0_30px_rgba(167,139,250,0.45)]"
                    : "border-white/10 bg-black/30 hover:border-violet-300/40 hover:bg-violet-500/15"
                )}
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: `translate(-50%, -50%) translateZ(${40 + (index % 3) * 12}px)`,
                }}
                onClick={() => setActiveId(domain.id)}
              >
                <div className="meta text-[10px] text-violet-200/80">
                  {domain.number}
                </div>
                <div className="mt-1 max-w-[88px] text-[11px] leading-tight text-white/90">
                  {domain.title.split("&")[0].trim()}
                </div>
              </button>
            );
          })}
        </motion.div>

        <p className="meta absolute bottom-4 left-4 right-4 z-30">
          Drag perspective with cursor · select a node to expand the discipline map
        </p>
      </div>

      <div>
        <div className="mb-5 flex flex-wrap gap-2">
          {domains.map((domain) => (
            <button
              key={domain.id}
              type="button"
              onClick={() => setActiveId(domain.id)}
              className={cn(
                "rounded-full border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition-all",
                domain.id === activeId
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
            initial={{ opacity: 0, y: 16, rotateX: -8 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, y: -10, rotateX: 6 }}
            transition={{ duration: 0.35 }}
            className="surface glass-glow rounded-3xl p-6 sm:p-8"
            style={{ transformStyle: "preserve-3d" }}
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
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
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
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
