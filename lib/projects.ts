import type { Project } from "./types";

export const projects: Project[] = [
  {
    slug: "alytic",
    name: "Alytic",
    shortDescription:
      "Product analytics and operational intelligence platform.",
    category: "independent",
    industries: ["enterprise-saas", "data"],
    domains: ["software", "backend", "data", "systems", "frontend"],
    role: "Product engineer",
    contribution: "built",
    ownership: "personal",
    stack: ["Next.js", "TypeScript", "Analytics", "SaaS"],
    image: "/projects/alytic.png",
    url: "https://alytic.sa",
    status: "live",
    selected: true,
    overview:
      "Alytic is a personal product focused on product analytics and operational intelligence for business systems.",
    problem:
      "Teams need clearer operational visibility without assembling fragmented reporting tools.",
    architecture:
      "Built as a SaaS-oriented web application with analytics workflows and operational dashboards.",
    contributions: [
      "End-to-end product engineering",
      "Analytics and reporting surfaces",
      "Operational information architecture",
    ],
    needsConfirmation: [
      "Exact tech stack details",
      "Architecture diagram",
      "Public case-study depth beyond overview",
    ],
  },
  {
    slug: "rivalize",
    name: "Rivalize",
    shortDescription:
      "Competitive intelligence and market positioning product.",
    category: "independent",
    industries: ["ai", "enterprise-saas"],
    domains: ["software", "ai", "frontend", "systems"],
    role: "Product engineer",
    contribution: "built",
    ownership: "personal",
    stack: ["Next.js", "TypeScript", "AI", "Product"],
    image: "/projects/rivalize.png",
    url: "https://rivalize.netlify.app/",
    status: "live",
    selected: true,
    overview:
      "Rivalize explores competitive intelligence and market positioning as a focused digital product.",
    contributions: [
      "Product design and implementation",
      "Competitive insight presentation",
      "Web application engineering",
    ],
    needsConfirmation: [
      "Exact AI integration details",
      "Data sources and methodology",
    ],
  },
  {
    slug: "vanta",
    name: "Vanta",
    shortDescription:
      "Luxury bespoke NFC digital business cards and interactive identity experiences.",
    category: "independent",
    industries: ["nfc", "ecommerce"],
    domains: ["software", "frontend", "cybersecurity", "systems"],
    role: "Product engineer",
    contribution: "built",
    ownership: "personal",
    stack: ["NFC", "Web", "Digital identity", "Frontend"],
    image: "/projects/Vanta Bespoke NFC.png",
    url: "https://vanta-nfc.netlify.app/",
    status: "live",
    selected: true,
    overview:
      "Vanta is a luxury NFC product experience for precision-crafted digital business cards delivered through tap interactions.",
    contributions: [
      "Product and interface engineering",
      "NFC-oriented digital identity experience",
      "Brand-forward landing and product presentation",
    ],
  },
  {
    slug: "finora",
    name: "Finora",
    shortDescription: "SaaS platform oriented around financial operations.",
    category: "independent",
    industries: ["fintech", "enterprise-saas"],
    domains: ["software", "backend", "systems", "frontend"],
    role: "Product engineer",
    contribution: "built",
    ownership: "personal",
    stack: ["Full-stack", "SaaS", "Finance"],
    image: "/projects/finora.png",
    url: "https://finora-7lwb.vercel.app/",
    status: "live",
    selected: true,
    overview:
      "Finora is a financial-operations oriented SaaS product focused on structured workflows and operational clarity.",
    needsConfirmation: [
      "Detailed architecture",
      "Specific financial modules",
      "Deployment topology",
    ],
  },
  {
    slug: "pulse",
    name: "Pulse",
    shortDescription:
      "Real-time analytics and monitoring-oriented operations product.",
    category: "independent",
    industries: ["enterprise-saas", "data"],
    domains: ["software", "data", "frontend", "systems"],
    role: "Product engineer",
    contribution: "built",
    ownership: "personal",
    stack: ["Analytics", "Real-time", "SaaS"],
    image: "/projects/pulse.png",
    url: "https://pulse-ops.netlify.app/",
    status: "live",
    selected: true,
  },
  {
    slug: "gearvo",
    name: "Gearvo",
    shortDescription: "Product management system for operational workflows.",
    category: "independent",
    industries: ["enterprise-saas", "ai"],
    domains: ["software", "ai", "frontend"],
    role: "Product engineer",
    contribution: "built",
    ownership: "personal",
    stack: ["SaaS", "Product", "AI"],
    image: "/projects/gearvo.png",
    url: "https://gearvo.netlify.app/",
    status: "live",
    selected: true,
  },
  {
    slug: "codesync",
    name: "CodeSync",
    shortDescription:
      "Web agency platform and client-facing digital systems work.",
    category: "historical",
    industries: ["ecommerce", "enterprise-saas"],
    domains: ["software", "frontend", "leadership"],
    role: "Founder / engineer",
    contribution: "led",
    ownership: "agency",
    stack: ["Agency", "Web", "Client systems"],
    image: "/projects/codesync.png",
    url: "https://codesync-dev.netlify.app/",
    status: "live",
    selected: true,
    overview:
      "CodeSync represents agency and product development work across client solutions and digital platforms.",
    needsConfirmation: [
      "Which client deliverables are public",
      "Which systems were personally owned vs client-owned",
    ],
  },
  {
    slug: "sakinah",
    name: "Sakinah",
    shortDescription: "Elegant digital experience platform.",
    category: "historical",
    industries: ["ux"],
    domains: ["frontend", "software"],
    role: "Engineer / designer",
    contribution: "built",
    ownership: "client",
    stack: ["Design", "Web", "Product"],
    image: "/projects/sakinah.png",
    url: "https://sakinahh.netlify.app/",
    status: "live",
  },
  {
    slug: "nk-arch",
    name: "NK Arch Design",
    shortDescription: "Architecture portfolio and design showcase.",
    category: "historical",
    industries: ["ux"],
    domains: ["frontend", "software"],
    role: "Engineer / designer",
    contribution: "built",
    ownership: "client",
    stack: ["Design", "Portfolio", "Web"],
    image: "/projects/nk-arch.png",
    url: "https://nkarchdesign.com/",
    status: "live",
  },
  {
    slug: "futroball",
    name: "Futroball",
    shortDescription: "Sports platform and community experience.",
    category: "historical",
    industries: ["ecommerce"],
    domains: ["software", "frontend"],
    role: "Engineer",
    contribution: "built",
    ownership: "personal",
    stack: ["Sports", "Community", "Web"],
    image: "/projects/futroball.png",
    url: "https://futroball.netlify.app/",
    status: "archived",
  },
  {
    slug: "yazeed-blog",
    name: "Yazeed Personal Blog",
    shortDescription: "Personal blog and content platform.",
    category: "historical",
    industries: ["ux"],
    domains: ["frontend", "software"],
    role: "Engineer",
    contribution: "built",
    ownership: "client",
    stack: ["Blog", "Content", "Web"],
    image: "/projects/yazeed-blog.png",
    url: "https://yazeedalsagr.netlify.app/",
    status: "live",
  },
  {
    slug: "hilm",
    name: "Hilm",
    shortDescription:
      "Enterprise / professional engineering work. Details require confirmation before public case-study publication.",
    category: "enterprise",
    industries: ["medtech", "data"],
    domains: ["backend", "data", "systems", "leadership"],
    role: "Engineering contributor",
    contribution: "contributed",
    ownership: "enterprise",
    stack: ["Database systems", "Migration", "Enterprise platforms"],
    status: "needs-confirmation",
    needsConfirmation: [
      "Public-safe overview",
      "Exact role and contribution",
      "What can be disclosed without confidential detail",
    ],
  },
  {
    slug: "igrc",
    name: "IGRC",
    shortDescription:
      "Governance, risk, and compliance oriented engineering work. Public detail pending confirmation.",
    category: "enterprise",
    industries: ["grc"],
    domains: ["software", "systems", "backend"],
    role: "Engineering contributor",
    contribution: "contributed",
    ownership: "enterprise",
    stack: ["Enterprise software", "RegTech"],
    status: "needs-confirmation",
    needsConfirmation: [
      "Public-safe description",
      "Role boundaries",
      "Whether a case study can be published",
    ],
  },
  {
    slug: "pabos",
    name: "PABOS",
    shortDescription:
      "Professional engineering project referenced for archive inclusion. Details require confirmation.",
    category: "enterprise",
    industries: ["enterprise-saas"],
    domains: ["software", "systems"],
    role: "Engineering contributor",
    contribution: "contributed",
    ownership: "enterprise",
    stack: ["Enterprise systems"],
    status: "needs-confirmation",
    needsConfirmation: ["Ownership", "Role", "Public description"],
  },
  {
    slug: "capsule",
    name: "Capsule",
    shortDescription:
      "Project referenced for archive inclusion. Verified public details are not yet available in this repository.",
    category: "historical",
    industries: ["enterprise-saas"],
    domains: ["software"],
    role: "To be confirmed",
    contribution: "built",
    ownership: "personal",
    stack: [],
    status: "needs-confirmation",
    needsConfirmation: ["Description", "Role", "Category", "Links"],
  },
  {
    slug: "pace",
    name: "Pace",
    shortDescription:
      "Project referenced for archive inclusion. Verified public details are not yet available in this repository.",
    category: "historical",
    industries: ["enterprise-saas"],
    domains: ["software"],
    role: "To be confirmed",
    contribution: "built",
    ownership: "personal",
    stack: [],
    status: "needs-confirmation",
    needsConfirmation: ["Description", "Role", "Category", "Links"],
  },
  {
    slug: "confidential-research",
    name: "Confidential Computational and AI Research",
    shortDescription:
      "Exploration of computational methods, algorithmic approaches, and emerging AI concepts within confidential research environments.",
    category: "ai-research",
    industries: ["ai", "data"],
    domains: ["ai", "research", "cybersecurity"],
    role: "Research engineer",
    contribution: "researched",
    ownership: "research",
    stack: ["Computational methods", "AI concepts", "Algorithmic exploration"],
    status: "confidential",
    selected: true,
    overview:
      "High-level representation of confidential computational and AI research. Implementation details, datasets, algorithms, and internal results are intentionally withheld.",
  },
];

export const categoryLabels: Record<Project["category"], string> = {
  independent: "Independent Products",
  enterprise: "Enterprise & Professional Engineering",
  "ai-research": "AI & Research",
  historical: "Historical Projects & Experiments",
};

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function getSelectedProjects() {
  return projects.filter((p) => p.selected && p.status !== "needs-confirmation");
}

export function getPublicProjects() {
  return projects.filter((p) => p.status !== "needs-confirmation");
}

export function getFilterOptions() {
  const industries = Array.from(
    new Set(projects.flatMap((p) => p.industries))
  ).sort();
  const domains = Array.from(new Set(projects.flatMap((p) => p.domains))).sort();
  const types = Array.from(new Set(projects.map((p) => p.ownership))).sort();
  return { industries, domains, types };
}
