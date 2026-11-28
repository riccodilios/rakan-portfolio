import type { Industry } from "./types";

export const industries: Industry[] = [
  {
    id: "medtech",
    title: "MedTech",
    level: "professional",
    description:
      "Professional experience involving medical platforms, legacy databases, data structures, reverse engineering, migration planning, data processing, and large-scale database migrations.",
    relatedProjects: ["hilm"],
  },
  {
    id: "fintech",
    title: "FinTech",
    level: "project",
    description:
      "Financial technology products, financial analytics, and personal finance applications.",
    relatedProjects: ["finora"],
  },
  {
    id: "proptech",
    title: "PropTech",
    level: "interest",
    description:
      "Previous exposure to property technology, with interest in expanding into real-estate tokenization and blockchain integration. Presented as an emerging direction, not established implementation experience.",
    relatedProjects: [],
  },
  {
    id: "ai",
    title: "AI & Machine Learning",
    level: "research",
    description:
      "Early exploration of generative image models, followed by modern AI-powered applications and product engineering. Includes confidential computational research represented at a high level only.",
    relatedProjects: ["rivalize", "gearvo", "confidential-research"],
  },
  {
    id: "grc",
    title: "GRC & RegTech",
    level: "professional",
    description:
      "Governance, risk, compliance, regulatory intelligence, and enterprise compliance software.",
    relatedProjects: ["igrc"],
  },
  {
    id: "ecommerce",
    title: "E-commerce",
    level: "project",
    description:
      "Full-stack e-commerce development, backend systems, data handling, and NFC-related functionality.",
    relatedProjects: ["vanta", "codesync"],
  },
  {
    id: "enterprise-saas",
    title: "Enterprise SaaS",
    level: "project",
    description:
      "Business applications, enterprise platforms, multi-tenant systems, integrations, and operational software.",
    relatedProjects: ["alytic", "finora", "pulse", "gearvo", "pabos"],
  },
  {
    id: "nfc",
    title: "Digital Identity & NFC",
    level: "project",
    description:
      "NFC-based interactions, digital business cards, encrypted data exchange concepts, and related application functionality.",
    relatedProjects: ["vanta"],
  },
  {
    id: "data",
    title: "Data & Computational Technologies",
    level: "professional",
    description:
      "Data architecture, processing, migration, computational experimentation, and database systems.",
    relatedProjects: ["alytic", "pulse", "hilm", "confidential-research"],
  },
  {
    id: "ux",
    title: "UX/UI & Human-Centered Design",
    level: "project",
    description:
      "Interface design, interaction psychology, information hierarchy, and human-centered product experiences.",
    relatedProjects: ["vanta", "sakinah", "nk-arch", "yazeed-blog"],
  },
];

export const levelLabels: Record<Industry["level"], string> = {
  professional: "Professional experience",
  project: "Hands-on project experience",
  research: "Research & experimentation",
  interest: "Future interest",
};
