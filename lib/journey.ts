import type { JourneyEvent } from "./types";

export const journey: JourneyEvent[] = [
  {
    id: "early",
    phase: "Foundations",
    title: "Early programming",
    description:
      "Started programming around age 10-11, beginning with a Python calculator and expanding into progressively more deliberate technical experiments.",
  },
  {
    id: "web",
    phase: "Web",
    title: "Web development",
    description:
      "Moved into HTML, CSS, and JavaScript, building progressively more complex websites and learning how interfaces shape user behavior.",
  },
  {
    id: "fullstack",
    phase: "Systems",
    title: "Full-stack development",
    description:
      "Worked with PHP and backend development, including e-commerce functionality, data isolation, and encrypted data exchange over NFC.",
  },
  {
    id: "python",
    phase: "Automation",
    title: "Python and automation",
    description:
      "Expanded into scripting, automation, data processing, and technical experimentation beyond interface-only work.",
  },
  {
    id: "ai-2020",
    phase: "Research",
    title: "Early AI exploration",
    description:
      "Around 2020, explored pretrained generative image models, including VQGAN+CLIP and early DALL·E experimentation. Investigated generative models and the concepts behind their operation.",
    note: "Not represented as production ML engineering or training foundation models.",
  },
  {
    id: "agency",
    phase: "Products",
    title: "Agency and product development",
    description:
      "Founded CodeSync and began developing a wider range of digital products and client solutions across industries and interface systems.",
  },
  {
    id: "modern",
    phase: "Architecture",
    title: "Modern product engineering",
    description:
      "Expanded into SaaS architecture, AI integrations, multi-tenant applications, data-driven platforms, and more complex system design.",
  },
  {
    id: "enterprise",
    phase: "Enterprise",
    title: "Enterprise engineering",
    description:
      "Developed experience in professional enterprise environments, including medical technology, database reverse engineering, large-scale data migration, technical documentation, and technical leadership.",
  },
];
