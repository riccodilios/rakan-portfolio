"use client";

import dynamic from "next/dynamic";

const DisciplineConstellation = dynamic(
  () => import("@/components/home/DisciplineConstellation"),
  {
    ssr: false,
    loading: () => (
      <div className="surface glass-glow relative aspect-square w-full overflow-hidden rounded-[1.75rem]">
        <div className="absolute inset-0 animate-pulse bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),transparent_60%)]" />
        <p className="meta absolute bottom-4 left-4 text-violet-200/70">
          Loading constellation…
        </p>
      </div>
    ),
  }
);

export default function SystemMark() {
  return <DisciplineConstellation />;
}
