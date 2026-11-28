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
    <div className="surface glass-glow relative h-[42vh] min-h-[240px] w-full overflow-hidden rounded-3xl lg:h-[70vh]">
      <div className="absolute inset-0 animate-pulse bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.2),transparent_60%)]" />
    </div>
  ),
});

export default function JourneyPath() {
  const rootRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      let lastIndex = -1;
      let lastReported = -1;

      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.1,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;
          // Throttle React progress updates for the DOM panel only
          const bucket = Math.round(p * 40);
          if (bucket !== lastReported) {
            lastReported = bucket;
            setProgress(p);
          }
          const idx = Math.min(
            journey.length - 1,
            Math.floor(p * journey.length + 0.0001)
          );
          if (idx !== lastIndex) {
            lastIndex = idx;
            setActiveIndex(idx);
          }
        },
      });
    },
    { scope: rootRef }
  );

  const active = journey[activeIndex];

  return (
    <div
      ref={rootRef}
      className="relative min-h-[340vh] sm:min-h-[380vh] lg:min-h-[450vh]"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[50vh] bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.2),transparent_60%)]" />

      <div className="sticky top-0 flex min-h-[100dvh] items-center overflow-hidden py-6 lg:py-0">
        <div className="container-site grid w-full grid-cols-1 items-center gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          <JourneyScene progressRef={progressRef} activeIndex={activeIndex} />

          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="surface glass-glow rounded-2xl p-5 sm:rounded-3xl sm:p-7"
              >
                <div className="mb-3 flex flex-wrap items-center gap-3 sm:mb-4">
                  <span className="meta text-violet-300">{active.phase}</span>
                  <span className="meta">
                    {String(activeIndex + 1).padStart(2, "0")} /{" "}
                    {String(journey.length).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="font-display text-2xl tracking-tight text-white sm:text-3xl">
                  {active.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:mt-4 sm:text-base">
                  {active.description}
                </p>
                {active.note && (
                  <p className="mt-4 border-l border-violet-400/50 pl-4 text-xs text-[var(--text-faint)] sm:mt-5 sm:text-sm">
                    {active.note}
                  </p>
                )}

                <div className="mt-6 sm:mt-8">
                  <div className="mb-2 flex justify-between meta">
                    <span>Path progress</span>
                    <span>{Math.round(progress * 100)}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-400/90 to-fuchsia-200/80"
                      style={{ width: `${Math.max(4, progress * 100)}%` }}
                    />
                  </div>
                </div>
                <p className="meta mt-4 text-[var(--text-faint)] sm:mt-6">
                  Scroll to travel the trajectory
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
