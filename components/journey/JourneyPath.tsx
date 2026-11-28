"use client";

import { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { journey } from "@/lib/journey";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function JourneyPath() {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const points = useMemo(() => {
    const count = journey.length;
    return journey.map((event, i) => {
      const t = count === 1 ? 0 : i / (count - 1);
      // Wide S-curve with generous vertical spacing in viewBox units
      const x = 20 + Math.sin(t * Math.PI) * 60;
      const y = 8 + t * 84;
      const side = i % 2 === 0 ? "left" : "right";
      return { ...event, x, y, side, index: i, t };
    });
  }, []);

  const pathD = useMemo(() => {
    if (points.length === 0) return "";
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const cpx = (prev.x + curr.x) / 2;
      d += ` C ${cpx} ${prev.y}, ${cpx} ${curr.y}, ${curr.x} ${curr.y}`;
    }
    return d;
  }, [points]);

  useGSAP(
    () => {
      const path = pathRef.current;
      const glow = glowRef.current;
      const root = rootRef.current;
      if (!path || !glow || !root) return;

      const length = path.getTotalLength();
      gsap.set([path, glow], {
        strokeDasharray: length,
        strokeDashoffset: length,
      });

      ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
        onUpdate: (self) => {
          const progress = self.progress;
          gsap.set([path, glow], {
            strokeDashoffset: length * (1 - progress),
          });

          const idx = Math.min(
            points.length - 1,
            Math.floor(progress * points.length + 0.0001)
          );
          setActiveIndex((current) => (current === idx ? current : idx));
        },
      });
    },
    { scope: rootRef, dependencies: [points.length] }
  );

  const active = points[activeIndex] ?? points[0];

  return (
    <div ref={rootRef} className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[50vh] bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.22),transparent_60%)]" />

      {/* Desktop: pinned spatial journey | one card at a time */}
      <div className="relative hidden min-h-[420vh] lg:block">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <div className="container-site grid h-[86vh] w-full grid-cols-[1.05fr_0.95fr] items-center gap-10">
            <div className="relative h-full">
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                <defs>
                  <linearGradient id="journeyGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.2" />
                    <stop offset="50%" stopColor="#a78bfa" stopOpacity="1" />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity="0.35" />
                  </linearGradient>
                  <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="1.6" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <path
                  d={pathD}
                  fill="none"
                  stroke="rgba(167,139,250,0.14)"
                  strokeWidth="0.7"
                />
                <path
                  ref={glowRef}
                  d={pathD}
                  fill="none"
                  stroke="url(#journeyGlow)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  filter="url(#softGlow)"
                  opacity="0.55"
                />
                <path
                  ref={pathRef}
                  d={pathD}
                  fill="none"
                  stroke="#f5f3ff"
                  strokeWidth="0.5"
                  strokeLinecap="round"
                />
              </svg>

              {points.map((point) => {
                const isActive = point.index === activeIndex;
                const isPast = point.index < activeIndex;
                return (
                  <div
                    key={point.id}
                    className="absolute transition-all duration-500"
                    style={{
                      left: `${point.x}%`,
                      top: `${point.y}%`,
                      transform: "translate(-50%, -50%)",
                      opacity: isActive ? 1 : isPast ? 0.55 : 0.2,
                      scale: isActive ? 1.15 : 1,
                    }}
                  >
                    <div className="relative h-5 w-5">
                      <div
                        className={`absolute inset-0 rounded-full blur-md transition ${
                          isActive ? "bg-violet-200/70" : "bg-violet-400/25"
                        }`}
                      />
                      <div
                        className={`absolute inset-[4px] rounded-full border ${
                          isActive
                            ? "border-white bg-white shadow-[0_0_22px_rgba(237,233,254,0.95)]"
                            : "border-violet-200/50 bg-violet-300/40"
                        }`}
                      />
                    </div>
                    <div className="meta absolute left-6 top-1/2 -translate-y-1/2 whitespace-nowrap text-[10px] text-violet-200/70">
                      {String(point.index + 1).padStart(2, "0")}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="relative flex h-full items-center">
              <div
                key={active.id}
                className="surface glass-glow w-full rounded-3xl p-7 transition-all duration-500"
              >
                <div className="mb-4 flex items-center gap-3">
                  <span className="meta text-violet-300">{active.phase}</span>
                  <span className="meta">
                    {String(active.index + 1).padStart(2, "0")} /{" "}
                    {String(points.length).padStart(2, "0")}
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
                    <span>Progress</span>
                    <span>
                      {Math.round(((activeIndex + 1) / points.length) * 100)}%
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-300 transition-all duration-500"
                      style={{
                        width: `${((activeIndex + 1) / points.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <p className="meta mt-6 text-[var(--text-faint)]">
                  Scroll to travel the path
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / tablet: spaced vertical timeline */}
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
              {event.note && (
                <p className="mt-3 border-l border-violet-400/40 pl-3 text-xs text-[var(--text-faint)]">
                  {event.note}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
