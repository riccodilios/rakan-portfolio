import type { Metadata } from "next";
import Section from "@/components/ui/Section";
import ProjectArchive from "@/components/work/ProjectArchive";
import { getFilterOptions, projects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Project archive across independent products, enterprise engineering, AI research, and historical experiments.",
};

export default function WorkPage() {
  const { industries, domains, types } = getFilterOptions();

  return (
    <Section
      eyebrow="Archive"
      title="Selected work and project archive"
      description="Organized by ownership and engineering context. Filters support industry, technical domain, project type, and category. Projects requiring confirmation remain marked and limited."
    >
      <ProjectArchive
        projects={projects}
        industries={industries}
        domains={domains}
        types={types}
      />
    </Section>
  );
}
