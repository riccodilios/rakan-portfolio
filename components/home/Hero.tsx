"use client";

import { motion } from "framer-motion";
import Button from "@/components/ui/Button";
import SystemMark from "@/components/home/SystemMark";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-[var(--border-soft)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.18),transparent_55%)]" />
      <div className="container-site grid items-center gap-14 py-24 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20 lg:py-32">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow mb-6">Riyadh, Saudi Arabia</p>
          <h1 className="display text-4xl sm:text-5xl md:text-6xl leading-[1.05]">
            <span className="text-gradient">Rakan Al Hakim</span>
          </h1>
          <p className="mt-6 max-w-xl text-xl sm:text-2xl font-display tracking-[-0.02em] text-white">
            Software Engineer. Systems Thinker. Technology Builder.
          </p>
          <p className="body-muted mt-6 max-w-xl text-base sm:text-lg">
            Engineering across software, artificial intelligence, data systems,
            infrastructure, and emerging technologies | with attention to how
            complex systems become usable products.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button href="/work">Explore selected work</Button>
            <Button href="/profile" variant="secondary">
              Technical profile
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.12 }}
          className="relative mx-auto w-full max-w-sm sm:max-w-md lg:max-w-none"
        >
          <SystemMark />
        </motion.div>
      </div>
    </section>
  );
}
