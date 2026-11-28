import type { Metadata } from "next";
import Section from "@/components/ui/Section";
import { journey } from "@/lib/journey";

export const metadata: Metadata = {
  title: "Journey",
  description:
    "Technical evolution from early programming to enterprise engineering, AI exploration, and systems architecture.",
};

export default function JourneyPage() {
  return (
    <Section
      eyebrow="Professional journey"
      title="Technical evolution over time"
      description="A progression of practice and thinking. Exact years are omitted where records are incomplete."
    >
      <div className="relative">
        <div className="absolute bottom-0 left-[11px] top-0 w-px bg-[var(--border)] sm:left-[15px]" />
        <div className="space-y-8">
          {journey.map((event, index) => (
            <article key={event.id} className="relative pl-10 sm:pl-12">
              <div className="absolute left-0 top-2 h-6 w-6 rounded-full border border-[var(--accent)] bg-[var(--bg)] sm:h-8 sm:w-8">
                <div className="absolute inset-2 rounded-full bg-[var(--accent)] sm:inset-2.5" />
              </div>
              <div className="surface p-5 sm:p-7">
                <div className="mb-3 flex flex-wrap items-center gap-3">
                  <span className="meta">{event.phase}</span>
                  <span className="meta text-[var(--text-faint)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h2 className="font-display text-xl sm:text-2xl tracking-tight">
                  {event.title}
                </h2>
                <p className="body-muted mt-3 text-sm sm:text-base">
                  {event.description}
                </p>
                {event.note && (
                  <p className="mt-4 border-l border-[var(--accent)] pl-3 text-sm text-[var(--text-faint)]">
                    {event.note}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </Section>
  );
}
