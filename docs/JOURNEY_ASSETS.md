# Journey asset shortlist

| Component | Source | File / technique | License | Use |
|---|---|---|---|---|
| Main trajectory | Atmos / Wawa Sensei curve follow + high-res TubeGeometry | `CatmullRomCurve3` + multi-layer `TubeGeometry` (shell/body/core) with progress shader | MIT | Continuous sculptural path; MeshLine tested then removed (quad banding) |
| Milestone model | Designed station system (inspired by CC0 orb-with-rings topology) | Procedural icosahedron + dual tori + satellites in `JourneyScene.tsx`; GLB retained at `public/models/journey/station-orb.glb` | CC0 (GLB) / original | Distinct stations per stage; GLB kept for future swap |
| Particles | pmndrs/meshline demo pattern | Instanced points along curve | MIT | Subtle flow along trajectory |
| Environment | `@react-three/drei` Environment | `preset="studio"` | MIT | Graphite reflections, no starfield |
| Camera | Atmos scroll-follow + GSAP ScrollTrigger | `curve.getPointAt` + damp | MIT | Reversible scroll travel |
| Post | `@react-three/postprocessing@2.19.1` | Bloom + vignette | MIT | Restrained bloom only |

## Repos inspected

- spaceynyc/inner-system — scroll state + shaders (technique reference)
- RaihanAizvan/portfolio — portfolio structure only
- ksajayar/interactive-3d-product-showcase — product viewer, not path-oriented
- cristianm-developer/ThreeJsTempleExample — architectural lighting reference
- satiricalguru/Threejs-scroll-showcases — 404 / unavailable
- pmndrs/meshline, drei, postprocessing — integrated

## Not used wholesale

Full apps were not cloned. Only techniques + one CC0 GLB were adapted into our Journey.
