"use client";

import { EffectComposer, Bloom, Vignette, Noise } from "@react-three/postprocessing";
import { KernelSize } from "postprocessing";
import type { QualityProfile } from "@/components/three/useQuality";

export default function SceneEffects({
  quality,
  intensity = 0.55,
}: {
  quality: QualityProfile;
  intensity?: number;
}) {
  if (!quality.bloom || quality.reducedMotion) return null;

  return (
    <EffectComposer multisampling={quality.tier === "high" ? 4 : 0}>
      <Bloom
        intensity={intensity}
        luminanceThreshold={0.82}
        luminanceSmoothing={0.35}
        mipmapBlur
        kernelSize={KernelSize.MEDIUM}
      />
      <Vignette offset={0.28} darkness={0.55} />
      <Noise opacity={0.025} />
    </EffectComposer>
  );
}
