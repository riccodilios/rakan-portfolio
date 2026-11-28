import type { Metadata } from "next";
import EngineeringMap from "@/components/profile/EngineeringMap";

export const metadata: Metadata = {
  title: "Technical Profile",
  description:
    "Interactive 3D engineering profile across software, AI, data, infrastructure, cybersecurity, UX/HCI, research, and leadership.",
};

export default function ProfilePage() {
  return (
    <div className="paper-texture pb-24 pt-16 sm:pt-20">
      <div className="container-site mb-12 sm:mb-16">
        <p className="eyebrow mb-4">Technical profile</p>
        <h1 className="display max-w-4xl text-4xl sm:text-5xl md:text-6xl">
          <span className="text-gradient">An interconnected engineering system</span>
        </h1>
        <p className="body-muted mt-5 max-w-2xl text-base sm:text-lg">
          A spatial map of ten technical domains | explore relationships between
          disciplines and the projects that evidence them.
        </p>
      </div>
      <div className="container-site">
        <EngineeringMap />
      </div>
    </div>
  );
}
