import type { Metadata } from "next";
import Section from "@/components/ui/Section";
import EngineeringMap from "@/components/profile/EngineeringMap";

export const metadata: Metadata = {
  title: "Technical Profile",
  description:
    "Interactive engineering profile across software, AI, data, infrastructure, cybersecurity, UX/HCI, research, and leadership.",
};

export default function ProfilePage() {
  return (
    <Section
      eyebrow="Technical profile"
      title="An interconnected engineering system"
      description="This profile presents competency as related disciplines rather than a list of tools. Explore domains, sub-disciplines, and the projects that evidence them."
    >
      <EngineeringMap />
    </Section>
  );
}
