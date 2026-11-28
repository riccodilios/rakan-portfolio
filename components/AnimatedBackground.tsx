"use client";

import { motion, useMotionTemplate, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useMemo } from "react";

type Star = {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
};

const COLORS = ["#3b82f6", "#eab308", "#a78bfa", "#60a5fa", "#f8fafc"];

function makeStars(count: number): Star[] {
  const stars: Star[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 8 + (i % 7) * 0.35;
    const radius = 8 + (i % 40) * 1.7;
    stars.push({
      id: i,
      x: 50 + Math.cos(angle) * radius * (0.55 + (i % 5) * 0.08),
      y: 48 + Math.sin(angle) * radius * (0.4 + (i % 4) * 0.07),
      size: i % 11 === 0 ? 2.4 : i % 5 === 0 ? 1.6 : 1,
      color: COLORS[i % COLORS.length],
    });
  }
  return stars;
}

export default function AnimatedBackground() {
  const stars = useMemo(() => makeStars(90), []);
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const sx = useSpring(mx, { stiffness: 40, damping: 20 });
  const sy = useSpring(my, { stiffness: 40, damping: 20 });
  const { scrollYProgress } = useScroll();
  const drift = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const parallaxX = useTransform(sx, (v) => (v - 50) * 0.55);
  const parallaxY = useTransform(sy, (v) => (v - 50) * 0.45);
  const fieldY = useTransform([parallaxY, drift], ([p, d]) => Number(p) + Number(d));
  const inverseX = useTransform(parallaxX, (v) => -v * 0.7);
  const inverseY = useTransform(parallaxY, (v) => -v * 0.7);
  const glow = useMotionTemplate`radial-gradient(560px circle at ${sx}% ${sy}%, rgba(59,130,246,0.2), transparent 55%)`;

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth) * 100);
      my.set((e.clientY / window.innerHeight) * 100);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my]);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[#05070f]">
      <motion.div className="absolute inset-0" style={{ backgroundImage: glow }} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(99,102,241,0.12),transparent_55%)]" />

      <motion.div className="absolute inset-[-8%]" style={{ x: parallaxX, y: fieldY }}>
        {stars.map((star) => (
          <motion.span
            key={star.id}
            className="absolute rounded-full"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.size,
              height: star.size,
              backgroundColor: star.color,
              boxShadow: `0 0 ${star.size * 4}px ${star.color}`,
            }}
            animate={{ opacity: [0.35, 1, 0.45] }}
            transition={{
              duration: 2.8 + (star.id % 5) * 0.4,
              repeat: Infinity,
              ease: "easeInOut",
              delay: (star.id % 12) * 0.12,
            }}
          />
        ))}
      </motion.div>

      <motion.div
        className="absolute left-[8%] top-[18%] h-[28rem] w-[28rem] rounded-full bg-blue-500/10 blur-3xl"
        style={{ x: parallaxX, y: parallaxY }}
      />
      <motion.div
        className="absolute bottom-[20%] right-[10%] h-[24rem] w-[24rem] rounded-full bg-violet-500/10 blur-3xl"
        style={{ x: inverseX, y: inverseY }}
      />
    </div>
  );
}
