import type { Metadata } from "next";
import JourneyPath from "@/components/journey/JourneyPath";

export const metadata: Metadata = {
  title: "Journey",
  description:
    "Technical evolution from early programming to enterprise engineering, AI exploration, and systems architecture.",
};

export default function JourneyPage() {
  return (
    <div className="paper-texture">
      <div className="container-site pt-14 sm:pt-16">
        <p className="eyebrow mb-3">05 — Journey</p>
        <h1 className="display max-w-3xl text-3xl sm:text-4xl md:text-5xl">
          <span className="text-gradient">Technical evolution</span>
        </h1>
        <p className="body-muted mt-4 max-w-2xl text-sm sm:text-base">
          A full-page scroll trajectory | from early programming through
          systems, research, products, and enterprise engineering.
        </p>
      </div>
      <div className="mt-6 sm:mt-8">
        <JourneyPath />
      </div>
    </div>
  );
}
