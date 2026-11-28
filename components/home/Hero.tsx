"use client";

import { motion } from "framer-motion";
import Button from "@/components/ui/Button";
import SystemMark from "@/components/home/SystemMark";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-[var(--border-soft)]">
      <div className="container-site grid items-center gap-12 py-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow mb-6">Riyadh, Saudi Arabia</p>
          <h1 className="display text-4xl sm:text-5xl md:text-6xl leading-[1.05]">
            Rakan Al Hakim
          </h1>
          <p className="mt-6 max-w-xl text-xl sm:text-2xl font-display tracking-[-0.02em] text-[var(--text)]">
            Software Engineer. Systems Thinker. Technology Builder.
          </p>
          <p className="body-muted mt-6 max-w-xl text-base sm:text-lg">
            Engineering across software, artificial intelligence, data systems,
            infrastructure, and emerging technologies — with attention to how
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
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.15 }}
          className="relative mx-auto w-full max-w-md lg:max-w-none"
        >
          <SystemMark />
        </motion.div>
      </div>
    </section>
  );
}
