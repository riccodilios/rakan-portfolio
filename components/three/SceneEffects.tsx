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
  const bloomIntensity = quality.mobile ? intensity * 1.05 : intensity;
  const noiseOpacity = quality.mobile ? 0.07 : 0.03;

  // Always apply grain + vignette; bloom when quality allows (including mobile)
  if (quality.reducedMotion || !quality.bloom) {
    return (
      <EffectComposer multisampling={0}>
        <Vignette offset={0.28} darkness={0.55} />
        <Noise opacity={noiseOpacity} />
      </EffectComposer>
    );
  }

  return (
    <EffectComposer multisampling={quality.tier === "high" ? 4 : 0}>
      <Bloom
        intensity={bloomIntensity}
        luminanceThreshold={0.78}
        luminanceSmoothing={0.35}
        mipmapBlur
        kernelSize={quality.mobile ? KernelSize.SMALL : KernelSize.MEDIUM}
      />
      <Vignette offset={0.26} darkness={0.58} />
      <Noise opacity={noiseOpacity} />
    </EffectComposer>
  );
}
