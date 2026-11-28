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
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.22),transparent_60%)]" />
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
        scrub: 1.15,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;
          const bucket = Math.round(p * 50);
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
      className="relative min-h-[420vh] sm:min-h-[460vh] lg:min-h-[520vh]"
    >
      {/* Full-viewport sticky stage — effect owns the page, not a side card */}
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        <div className="absolute inset-3 overflow-hidden rounded-[2rem] border border-white/10 sm:inset-4 sm:rounded-[2.5rem] lg:inset-5">
          <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(7,6,15,0.55)_100%)]" />
          <div className="paper-texture absolute inset-0 z-[1] opacity-60" />

          <JourneyScene progressRef={progressRef} activeIndex={activeIndex} fullBleed />

          {/* Floating milestone copy over the full stage */}
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-5 sm:p-8 lg:p-10">
            <div className="flex items-start justify-between gap-4">
              <p className="meta text-violet-200/70">
                {String(activeIndex + 1).padStart(2, "0")} — {active.phase}
              </p>
              <p className="meta text-violet-200/50">
                {Math.round(progress * 100)}%
              </p>
            </div>

            <div className="pointer-events-auto mx-auto w-full max-w-xl lg:mx-0 lg:ml-auto lg:max-w-md">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-[1.75rem] border border-white/12 bg-[#0b0918]/72 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:p-7"
                >
                  <h3 className="font-display text-2xl tracking-tight text-white sm:text-3xl">
                    {active.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                    {active.description}
                  </p>
                  {active.note && (
                    <p className="mt-4 border-l border-violet-400/40 pl-4 text-xs text-[var(--text-faint)] sm:text-sm">
                      {active.note}
                    </p>
                  )}
                  <div className="mt-6 h-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-300 to-fuchsia-200"
                      style={{ width: `${Math.max(4, progress * 100)}%` }}
                    />
                  </div>
                  <p className="meta mt-4 text-[var(--text-faint)]">
                    Scroll to travel the trajectory
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
