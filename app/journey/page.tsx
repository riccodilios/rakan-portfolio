import type { Metadata } from "next";
import JourneyPath from "@/components/journey/JourneyPath";

export const metadata: Metadata = {
  title: "Journey",
  description:
    "Technical evolution from early programming to enterprise engineering, AI exploration, and systems architecture.",
};

export default function JourneyPage() {
  return (
    <div>
      <div className="container-site pt-16 sm:pt-20">
        <p className="eyebrow mb-4">Professional journey</p>
        <h1 className="display max-w-3xl text-4xl sm:text-5xl md:text-6xl">
          <span className="text-gradient">Technical evolution</span>
        </h1>
        <p className="body-muted mt-5 max-w-2xl text-base sm:text-lg">
          A scroll-mapped trajectory of practice and thinking — from early
          programming through systems, research, products, and enterprise
          engineering.
        </p>
      </div>
      <JourneyPath />
    </div>
  );
}
