"use client";

import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import {
  detectWebGL,
  useInView,
  useQuality,
  type QualityProfile,
} from "@/components/three/useQuality";

type Props = {
  children: ReactNode | ((quality: QualityProfile) => ReactNode);
  className?: string;
  camera?: {
    position?: [number, number, number];
    fov?: number;
    near?: number;
    far?: number;
  };
  fallback?: ReactNode;
};

export default function SceneCanvas({
  children,
  className,
  camera = { position: [0, 0, 8], fov: 42 },
  fallback,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const quality = useQuality();
  const inView = useInView(hostRef);
  const [webgl, setWebgl] = useState(true);

  useEffect(() => {
    setWebgl(detectWebGL());
  }, []);

  if (!webgl) {
    return (
      <div className={className}>
        {fallback ?? (
          <div className="flex h-full min-h-[240px] items-center justify-center bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.18),transparent_65%)]">
            <p className="meta text-violet-200/70">3D preview unavailable</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={hostRef} className={className}>
      <Canvas
        dpr={quality.dpr}
        frameloop={inView ? "always" : "demand"}
        camera={camera}
        gl={{
          antialias: quality.antialias,
          alpha: true,
          powerPreference: quality.tier === "high" ? "high-performance" : "default",
          stencil: false,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
      >
        <Suspense fallback={null}>
          {typeof children === "function" ? children(quality) : children}
        </Suspense>
      </Canvas>
    </div>
  );
}
