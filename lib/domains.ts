import type { Domain } from "./types";

export const domains: Domain[] = [
  {
    id: "software",
    number: "01",
    title: "Software Engineering",
    summary:
      "Full-stack application development, programming systems, web technologies, scripting, and automation.",
    disciplines: [
      "Full-stack development",
      "Application development",
      "Programming languages",
      "Web technologies",
      "Scripting and automation",
    ],
    projectSlugs: [
      "alytic",
      "rivalize",
      "vanta",
      "finora",
      "pulse",
      "gearvo",
      "codesync",
    ],
  },
  {
    id: "backend",
    number: "02",
    title: "Backend & Database Engineering",
    summary:
      "Backend architecture, APIs, relational systems, database design, reverse engineering, migration, and integrity.",
    disciplines: [
      "Backend architecture",
      "API development",
      "SQL and relational databases",
      "Database design",
      "Database reverse engineering",
      "Database migration",
      "Data integrity and compatibility",
    ],
    projectSlugs: ["alytic", "finora", "hilm", "igrc", "pabos"],
  },
  {
    id: "ai",
    number: "03",
    title: "AI & Machine Learning",
    summary:
      "LLM integrations, AI-powered applications, agent workflows, generative systems, and algorithmic experimentation.",
    disciplines: [
      "LLM integrations",
      "AI-powered applications",
      "AI agents and workflows",
      "Model experimentation",
      "Generative AI",
      "Computational and algorithmic concepts",
    ],
    projectSlugs: ["rivalize", "gearvo", "confidential-research"],
  },
  {
    id: "cybersecurity",
    number: "04",
    title: "Cybersecurity",
    summary:
      "Authentication, authorization, data isolation, encryption concepts, application security, and secure system design.",
    disciplines: [
      "Authentication and authorization",
      "Data isolation",
      "Encryption concepts and implementation",
      "Application security",
      "Secure system design",
    ],
    projectSlugs: ["vanta", "confidential-research"],
  },
  {
    id: "data",
    number: "05",
    title: "Data Engineering",
    summary:
      "Processing, transformation, extraction, migration, validation, dataset management, and ETL-oriented workflows.",
    disciplines: [
      "Data processing",
      "Data transformation",
      "Extraction and migration",
      "Dataset management",
      "Validation",
      "ETL concepts",
    ],
    projectSlugs: ["alytic", "pulse", "hilm", "confidential-research"],
  },
  {
    id: "infra",
    number: "06",
    title: "Infrastructure & DevOps",
    summary:
      "Deployment architecture, hosting, containers, CI/CD, environment configuration, and cloud infrastructure.",
    disciplines: [
      "Deployment architecture",
      "Hosting",
      "Containers",
      "CI/CD",
      "Environment configuration",
      "Cloud infrastructure",
    ],
    projectSlugs: ["alytic", "finora", "pulse", "vanta"],
  },
  {
    id: "frontend",
    number: "07",
    title: "Frontend Engineering & UX/UI",
    summary:
      "Interface engineering, design systems, accessibility, HCI, cognitive load, trust, and decision-making in interfaces.",
    disciplines: [
      "Interface engineering",
      "Responsive design",
      "Design systems",
      "Accessibility",
      "Human-Computer Interaction",
      "Cognitive load and visual hierarchy",
      "Trust, feedback, and friction reduction",
    ],
    projectSlugs: [
      "vanta",
      "rivalize",
      "sakinah",
      "nk-arch",
      "codesync",
      "yazeed-blog",
    ],
  },
  {
    id: "systems",
    number: "08",
    title: "Systems Architecture",
    summary:
      "System design, multi-tenancy, scalability concepts, integration architecture, and distributed systems thinking.",
    disciplines: [
      "System design",
      "Multi-tenancy",
      "Scalability concepts",
      "Integration architecture",
      "Application architecture",
      "Distributed systems concepts",
    ],
    projectSlugs: ["alytic", "finora", "pulse", "igrc", "pabos"],
  },
  {
    id: "research",
    number: "09",
    title: "Technical Research & Innovation",
    summary:
      "Algorithmic experimentation, technology evaluation, emerging technologies, feasibility research, and computational exploration.",
    disciplines: [
      "Algorithmic experimentation",
      "Technology evaluation",
      "Emerging technologies",
      "Feasibility research",
      "Computational experimentation",
    ],
    projectSlugs: ["confidential-research", "rivalize"],
  },
  {
    id: "leadership",
    number: "10",
    title: "Technical Leadership",
    summary:
      "Development coordination, architecture decisions, planning, documentation, and cross-functional problem-solving.",
    disciplines: [
      "Development coordination",
      "Architecture decisions",
      "Technical planning",
      "Technical documentation",
      "Engineering problem-solving",
      "Cross-functional collaboration",
    ],
    projectSlugs: ["codesync", "hilm", "igrc"],
  },
];

export function getDomain(id: string) {
  return domains.find((d) => d.id === id);
}
