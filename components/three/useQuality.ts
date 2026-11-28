"use client";

import { useEffect, useState } from "react";

export type QualityTier = "high" | "medium" | "low";

export type QualityProfile = {
  tier: QualityTier;
  mobile: boolean;
  reducedMotion: boolean;
  dpr: [number, number];
  particles: number;
  bloom: boolean;
  antialias: boolean;
  shadows: boolean;
};

function detectTier(mobile: boolean, reducedMotion: boolean): QualityTier {
  if (reducedMotion) return "low";
  if (typeof navigator === "undefined") return mobile ? "medium" : "high";
  const cores = navigator.hardwareConcurrency || 4;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;
  if (mobile || cores <= 4 || memory <= 4) return "medium";
  if (cores <= 2 || memory <= 2) return "low";
  return "high";
}

function profileFor(tier: QualityTier, mobile: boolean, reducedMotion: boolean): QualityProfile {
  if (tier === "low") {
    return {
      tier,
      mobile,
      reducedMotion,
      dpr: [1, 1],
      particles: 40,
      bloom: false,
      antialias: false,
      shadows: false,
    };
  }
  if (tier === "medium") {
    return {
      tier,
      mobile,
      reducedMotion,
      dpr: [1, 1.35],
      particles: 90,
      bloom: !mobile,
      antialias: !mobile,
      shadows: false,
    };
  }
  return {
    tier,
    mobile,
    reducedMotion,
    dpr: [1, 1.75],
    particles: 180,
    bloom: true,
    antialias: true,
    shadows: false,
  };
}

export function useQuality(mobileBreakpoint = 768): QualityProfile {
  const [profile, setProfile] = useState<QualityProfile>(() =>
    profileFor("medium", false, false)
  );

  useEffect(() => {
    const mqMobile = window.matchMedia(`(max-width: ${mobileBreakpoint}px)`);
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const mobile = mqMobile.matches;
      const reducedMotion = mqMotion.matches;
      setProfile(profileFor(detectTier(mobile, reducedMotion), mobile, reducedMotion));
    };
    update();
    mqMobile.addEventListener("change", update);
    mqMotion.addEventListener("change", update);
    return () => {
      mqMobile.removeEventListener("change", update);
      mqMotion.removeEventListener("change", update);
    };
  }, [mobileBreakpoint]);

  return profile;
}

export function useInView(ref: React.RefObject<HTMLElement | null>, rootMargin = "120px") {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin, threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);

  return inView;
}

export function detectWebGL(): boolean {
  if (typeof document === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}
