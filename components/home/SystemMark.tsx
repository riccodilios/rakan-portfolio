"use client";

import { motion } from "framer-motion";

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
  return (
    <div className="surface relative aspect-square w-full overflow-hidden p-4 sm:p-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(122,147,174,0.08),transparent_58%)]" />
      <svg viewBox="0 0 100 100" className="relative h-full w-full">
        {nodes.map((node) => (
          <line
            key={`line-${node.label}`}
            x1="50"
            y1="50"
            x2={node.x}
            y2={node.y}
            stroke="rgba(122,147,174,0.28)"
            strokeWidth="0.25"
          />
        ))}
        <motion.circle
          cx="50"
          cy="50"
          r="7"
          fill="rgba(122,147,174,0.18)"
          stroke="#7a93ae"
          strokeWidth="0.4"
          animate={{ r: [7, 7.6, 7] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />
        <text
          x="50"
          y="51.5"
          textAnchor="middle"
          className="fill-[var(--text)]"
          style={{ fontSize: "2.4px", letterSpacing: "0.08em" }}
        >
          CORE
        </text>
        {nodes.map((node, i) => (
          <g key={node.label}>
            <motion.circle
              cx={node.x}
              cy={node.y}
              r="1.5"
              fill="#9bb0c5"
              initial={{ opacity: 0.4 }}
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{
                duration: 4,
                delay: i * 0.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            <text
              x={node.x}
              y={node.y + (node.y > 50 ? 4.5 : -3)}
              textAnchor="middle"
              fill="#8b8b96"
              style={{ fontSize: "2.2px", letterSpacing: "0.06em" }}
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
      <p className="meta absolute bottom-4 left-4 right-4">
        Interconnected engineering disciplines
      </p>
    </div>
  );
}
