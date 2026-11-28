"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";
import { journey } from "@/lib/journey";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const JourneyScene = dynamic(() => import("@/components/journey/JourneyScene"), {
  ssr: false,
  loading: () => (
    <div className="surface glass-glow relative h-[70vh] w-full overflow-hidden rounded-3xl">
      <div className="absolute inset-0 animate-pulse bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),transparent_60%)]" />
    </div>
  ),
});

export default function JourneyPath() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
        onUpdate: (self) => {
          const p = self.progress;
          setProgress(p);
          const idx = Math.min(
            journey.length - 1,
            Math.floor(p * journey.length + 0.0001)
          );
          setActiveIndex((current) => (current === idx ? current : idx));
        },
      });
    },
    { scope: rootRef }
  );

  const active = journey[activeIndex];

  return (
    <div ref={rootRef} className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[50vh] bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.2),transparent_60%)]" />

      {/* Desktop cinematic 3D journey */}
      <div className="relative hidden min-h-[450vh] lg:block">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <div className="container-site grid w-full grid-cols-[1.15fr_0.85fr] items-center gap-10">
            <JourneyScene progress={progress} activeIndex={activeIndex} />

            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 24, rotateX: -8 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  exit={{ opacity: 0, y: -16, rotateX: 6 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="surface glass-glow rounded-3xl p-7"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div className="mb-4 flex items-center gap-3">
                    <span className="meta text-violet-300">{active.phase}</span>
                    <span className="meta">
                      {String(activeIndex + 1).padStart(2, "0")} /{" "}
                      {String(journey.length).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="font-display text-3xl tracking-tight text-white">
                    {active.title}
                  </h3>
                  <p className="mt-4 text-base leading-relaxed text-[var(--text-muted)]">
                    {active.description}
                  </p>
                  {active.note && (
                    <p className="mt-5 border-l border-violet-400/50 pl-4 text-sm text-[var(--text-faint)]">
                      {active.note}
                    </p>
                  )}

                  <div className="mt-8">
                    <div className="mb-2 flex justify-between meta">
                      <span>Path progress</span>
                      <span>{Math.round(progress * 100)}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-300 transition-all duration-300"
                        style={{ width: `${Math.max(4, progress * 100)}%` }}
                      />
                    </div>
                  </div>
                  <p className="meta mt-6 text-[var(--text-faint)]">
                    Scroll to travel through the 3D path
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile timeline */}
      <div className="container-site space-y-6 pb-16 pt-8 lg:hidden">
        {journey.map((event, index) => (
          <div key={event.id} className="relative pl-8">
            <div className="absolute bottom-0 left-[7px] top-0 w-px bg-violet-400/25" />
            <div className="absolute left-0 top-5 h-3.5 w-3.5 rounded-full border border-white bg-violet-300 shadow-[0_0_16px_rgba(196,181,253,0.8)]" />
            <div className="surface glass-glow rounded-2xl p-5">
              <p className="meta mb-2 text-violet-300/80">
                {event.phase} · {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="font-display text-lg text-white">{event.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                {event.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
