"use client";

import { useMemo, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { journey } from "@/lib/journey";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function JourneyPath() {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<SVGPathElement>(null);

  const points = useMemo(() => {
    const count = journey.length;
    return journey.map((event, i) => {
      const t = count === 1 ? 0.5 : i / (count - 1);
      // Parabolic curve across a tall scroll canvas
      const x = 18 + Math.sin(t * Math.PI) * 64;
      const y = 6 + t * 88;
      const side = i % 2 === 0 ? "left" : "right";
      return { ...event, x, y, side, index: i };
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
      if (!path || !glow) return;

      const length = path.getTotalLength();
      gsap.set([path, glow], {
        strokeDasharray: length,
        strokeDashoffset: length,
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rootRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.1,
        },
      });

      tl.to([path, glow], {
        strokeDashoffset: 0,
        ease: "none",
        duration: 1,
      });

      gsap.utils.toArray<HTMLElement>(".journey-node").forEach((node, i) => {
        gsap.fromTo(
          node,
          { opacity: 0.15, scale: 0.85 },
          {
            opacity: 1,
            scale: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: node,
              start: "top 75%",
              end: "top 40%",
              scrub: true,
            },
          }
        );

        const card = rootRef.current?.querySelector(
          `.journey-card-${i}`
        ) as HTMLElement | null;
        if (!card) return;
        gsap.fromTo(
          card,
          { opacity: 0, y: 28, filter: "blur(6px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            ease: "power2.out",
            scrollTrigger: {
              trigger: node,
              start: "top 80%",
              end: "top 45%",
              scrub: true,
            },
          }
        );
      });
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[40vh] bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.22),transparent_60%)]" />

      <div className="relative hidden min-h-[320vh] lg:block">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <div className="container-site relative h-[86vh] w-full">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
            >
              <defs>
                <linearGradient id="journeyGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.15" />
                  <stop offset="50%" stopColor="#a78bfa" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#818cf8" stopOpacity="0.35" />
                </linearGradient>
                <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="1.4" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <path
                d={pathD}
                fill="none"
                stroke="rgba(167,139,250,0.12)"
                strokeWidth="0.55"
              />
              <path
                ref={glowRef}
                d={pathD}
                fill="none"
                stroke="url(#journeyGlow)"
                strokeWidth="1.8"
                strokeLinecap="round"
                filter="url(#softGlow)"
                opacity="0.55"
              />
              <path
                ref={pathRef}
                d={pathD}
                fill="none"
                stroke="#ede9fe"
                strokeWidth="0.45"
                strokeLinecap="round"
              />
            </svg>

            {points.map((point) => (
              <div
                key={point.id}
                className="journey-node absolute"
                style={{
                  left: `${point.x}%`,
                  top: `${point.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                <div className="relative h-4 w-4">
                  <div className="absolute inset-0 rounded-full bg-violet-300/40 blur-md" />
                  <div className="absolute inset-[3px] rounded-full border border-violet-100/80 bg-white shadow-[0_0_18px_rgba(196,181,253,0.9)]" />
                </div>
              </div>
            ))}

            {points.map((point) => (
              <div
                key={`${point.id}-card`}
                className={`journey-card-${point.index} absolute w-[min(42vw,280px)] sm:w-[min(36vw,320px)]`}
                style={{
                  left:
                    point.side === "left"
                      ? `clamp(0%, ${point.x - 34}%, 58%)`
                      : `clamp(42%, ${point.x + 4}%, 68%)`,
                  top: `${point.y}%`,
                  transform: "translateY(-50%)",
                }}
              >
                <div className="surface glass-glow rounded-2xl p-4 sm:p-5">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="meta text-violet-300/80">{point.phase}</span>
                    <span className="meta">
                      {String(point.index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="font-display text-base tracking-tight text-white sm:text-lg">
                    {point.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)] sm:text-sm">
                    {point.description}
                  </p>
                  {point.note && (
                    <p className="mt-3 border-l border-violet-400/40 pl-3 text-[11px] text-[var(--text-faint)]">
                      {point.note}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container-site pb-16 pt-4 lg:hidden">
        <div className="space-y-4">
          {journey.map((event, index) => (
            <div key={event.id} className="surface rounded-2xl p-5">
              <p className="meta mb-2">
                {event.phase} · {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="font-display text-lg">{event.title}</h3>
              <p className="mt-2 text-sm text-[var(--text-muted)]">
                {event.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
