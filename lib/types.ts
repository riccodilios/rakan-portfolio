export type ProjectCategory =
  | "independent"
  | "enterprise"
  | "ai-research"
  | "historical";

export type ContributionType =
  | "built"
  | "architected"
  | "led"
  | "contributed"
  | "collaborated"
  | "researched";

export type ProjectStatus =
  | "live"
  | "private"
  | "archived"
  | "experimental"
  | "confidential"
  | "needs-confirmation";

export interface Project {
  slug: string;
  name: string;
  shortDescription: string;
  category: ProjectCategory;
  industries: string[];
  domains: string[];
  role: string;
  contribution: ContributionType;
  ownership: "personal" | "agency" | "client" | "enterprise" | "research";
  stack: string[];
  image?: string;
  url?: string;
  github?: string;
  status: ProjectStatus;
  selected?: boolean;
  year?: string;
  overview?: string;
  problem?: string;
  architecture?: string;
  contributions?: string[];
  challenges?: string[];
  outcome?: string;
  needsConfirmation?: string[];
}

export interface Domain {
  id: string;
  number: string;
  title: string;
  summary: string;
  disciplines: string[];
  projectSlugs: string[];
}

export interface Industry {
  id: string;
  title: string;
  level: "professional" | "project" | "research" | "interest";
  description: string;
  relatedProjects: string[];
}

export interface JourneyEvent {
  id: string;
  phase: string;
  title: string;
  description: string;
  note?: string;
}
