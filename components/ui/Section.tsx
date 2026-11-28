import { cn } from "@/lib/utils";

type SectionProps = {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  narrow?: boolean;
};

export default function Section({
  id,
  eyebrow,
  title,
  description,
  children,
  className,
  narrow,
}: SectionProps) {
  return (
    <section id={id} className={cn("py-28 sm:py-36 lg:py-40", className)}>
      <div className={cn(narrow ? "max-w-3xl mx-auto px-5 sm:px-8" : "container-site")}>
        {(eyebrow || title || description) && (
          <header className="mb-14 sm:mb-20 max-w-3xl">
            {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
            {title && (
              <h2 className="display text-3xl sm:text-4xl md:text-5xl leading-[1.1]">
                {title}
              </h2>
            )}
            {description && (
              <p className="body-muted mt-5 text-base sm:text-lg max-w-2xl">
                {description}
              </p>
            )}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
