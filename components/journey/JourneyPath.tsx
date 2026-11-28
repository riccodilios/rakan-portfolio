"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { journey } from "@/lib/journey";
import { curveTToStationIndex, scrollToCurveT } from "@/lib/journeyCurve";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const JourneyScene = dynamic(() => import("@/components/journey/JourneyScene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(139,92,246,0.12),transparent_55%)]" />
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
      let lastBucket = -1;

      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.2,
        onUpdate: (self) => {
          const p = self.progress;
          // Scroll is even across stages; curve t is irregular (natural spacing)
          const curveT = scrollToCurveT(p);
          progressRef.current = curveT;
          const bucket = Math.round(p * 60);
          if (bucket !== lastBucket) {
            lastBucket = bucket;
            setProgress(p);
          }
          const idx = curveTToStationIndex(curveT);
          if (idx !== lastIndex) {
            lastIndex = idx;
            setActiveIndex(idx);
          }
        },
      });
    },
    { scope: rootRef }
  );

  const goTo = (index: number) => {
    const root = rootRef.current;
    if (!root) return;
    const next = (index + journey.length) % journey.length;
    const target =
      root.offsetTop +
      (next / Math.max(1, journey.length - 1)) * (root.offsetHeight - window.innerHeight);
    window.scrollTo({ top: target, behavior: "smooth" });
  };

  const active = journey[activeIndex];

  return (
    <div
      ref={rootRef}
      className="relative min-h-[480vh] sm:min-h-[520vh] lg:min-h-[560vh]"
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        {/* Full-page stage — path owns the composition */}
        <div className="absolute inset-2 overflow-hidden rounded-[1.75rem] border border-white/10 sm:inset-3 sm:rounded-[2.25rem] lg:inset-4">
          <JourneyScene progressRef={progressRef} activeIndex={activeIndex} />

          {/* Soft vignette — does not box the 3D into a card */}
          <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(8,7,15,0.5)_100%)]" />

          {/* Film grain above canvas — paper-texture alone sits under WebGL */}
          <div className="film-grain" aria-hidden />

          {/* Editorial panel — left on desktop, bottom on mobile */}
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-4 sm:p-6 lg:p-8">
            <div className="flex items-center justify-between gap-3">
              <p className="meta text-white/55">
                05 — Journey · {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(journey.length).padStart(2, "0")}
              </p>
              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous stage"
                  onClick={() => goTo(activeIndex - 1)}
                  className="rounded-full border border-white/15 bg-black/30 p-2 text-white/80 backdrop-blur-md transition hover:border-violet-300/40 hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next stage"
                  onClick={() => goTo(activeIndex + 1)}
                  className="rounded-full border border-white/15 bg-black/30 p-2 text-white/80 backdrop-blur-md transition hover:border-violet-300/40 hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="pointer-events-auto w-full max-w-md self-end lg:max-w-sm">
              <AnimatePresence mode="wait">
                <motion.article
                  key={active.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-[1.35rem] border border-white/10 bg-[#0a0914]/72 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.4)] backdrop-blur-xl sm:rounded-[1.5rem] sm:p-6"
                >
                  <p className="meta mb-1.5 text-violet-200/70 sm:mb-2">{active.phase}</p>
                  <h2 className="font-display text-lg tracking-tight text-white sm:text-2xl">
                    {active.title}
                  </h2>
                  {/* Shorter copy on mobile so the track stays visible above */}
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--text-muted)] sm:mt-3 sm:line-clamp-none">
                    {active.description}
                  </p>
                  {active.note && (
                    <p className="mt-2 hidden border-l border-white/20 pl-3 text-xs text-[var(--text-faint)] sm:mt-3 sm:block">
                      {active.note}
                    </p>
                  )}

                  <div className="mt-4 sm:mt-5">
                    <div className="mb-1.5 flex justify-between meta text-[10px]">
                      <span>Progress</span>
                      <span>{Math.round(progress * 100)}%</span>
                    </div>
                    <div className="h-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-zinc-200 via-violet-300 to-violet-200"
                        style={{ width: `${Math.max(3, progress * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4">
                    {journey.map((ev, i) => (
                      <button
                        key={ev.id}
                        type="button"
                        aria-label={`Go to ${ev.title}`}
                        onClick={() => goTo(i)}
                        className={`h-1.5 rounded-full transition-all ${
                          i === activeIndex
                            ? "w-6 bg-violet-200"
                            : i < activeIndex
                              ? "w-3 bg-violet-400/50"
                              : "w-3 bg-white/15"
                        }`}
                      />
                    ))}
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
