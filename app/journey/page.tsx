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
      <div className="container-site pt-12 sm:pt-14">
        <p className="eyebrow mb-2">05 — Journey</p>
        <h1 className="display max-w-3xl text-3xl sm:text-4xl">
          <span className="text-gradient">Technical evolution</span>
        </h1>
        <p className="body-muted mt-3 max-w-xl text-sm sm:text-base">
          Scroll to travel a sculptural trajectory through eight stages of
          practice | from foundations to enterprise engineering.
        </p>
      </div>
      <div className="mt-5 sm:mt-6">
        <JourneyPath />
      </div>
    </div>
  );
}
