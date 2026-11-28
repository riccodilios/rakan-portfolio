"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

const nodes = [
  { label: "Software", x: 50, y: 12 },
  { label: "Backend", x: 82, y: 28 },
  { label: "AI", x: 90, y: 55 },
  { label: "Security", x: 76, y: 82 },
  { label: "Data", x: 50, y: 92 },
  { label: "Infra", x: 24, y: 82 },
  { label: "UX", x: 10, y: 55 },
  { label: "Systems", x: 18, y: 28 },
];

export default function SystemMark() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), {
    stiffness: 140,
    damping: 18,
  });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), {
    stiffness: 140,
    damping: 18,
  });

  return (
    <div
      className="surface glass-glow relative aspect-square w-full overflow-hidden rounded-3xl p-4 sm:p-6"
      style={{ perspective: 1000 }}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - rect.left) / rect.width - 0.5);
        my.set((e.clientY - rect.top) / rect.height - 0.5);
      }}
      onMouseLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(167,139,250,0.22),transparent_58%)]" />
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className="h-full w-full">
        <svg viewBox="0 0 100 100" className="relative h-full w-full">
          <defs>
            <filter id="nodeGlow">
              <feGaussianBlur stdDeviation="1.2" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {nodes.map((node) => (
            <line
              key={`line-${node.label}`}
              x1="50"
              y1="50"
              x2={node.x}
              y2={node.y}
              stroke="rgba(196,181,253,0.28)"
              strokeWidth="0.25"
            />
          ))}
          <motion.circle
            cx="50"
            cy="50"
            r="8"
            fill="rgba(139,92,246,0.22)"
            stroke="#c4b5fd"
            strokeWidth="0.45"
            filter="url(#nodeGlow)"
            animate={{ r: [8, 8.8, 8] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          />
          <text
            x="50"
            y="51.2"
            textAnchor="middle"
            fill="#f5f3ff"
            style={{ fontSize: "2.3px", letterSpacing: "0.1em" }}
          >
            CORE
          </text>
          {nodes.map((node, i) => (
            <g key={node.label}>
              <motion.circle
                cx={node.x}
                cy={node.y}
                r="1.7"
                fill="#ddd6fe"
                filter="url(#nodeGlow)"
                animate={{ opacity: [0.45, 1, 0.45] }}
                transition={{
                  duration: 3.5,
                  delay: i * 0.18,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <text
                x={node.x}
                y={node.y + (node.y > 50 ? 4.8 : -3.2)}
                textAnchor="middle"
                fill="#b7b0d4"
                style={{ fontSize: "2.15px", letterSpacing: "0.05em" }}
              >
                {node.label}
              </text>
            </g>
          ))}
        </svg>
      </motion.div>
      <p className="meta absolute bottom-4 left-4 right-4">
        Interconnected engineering disciplines
      </p>
    </div>
  );
}
