# Implementation state

The codex/unseen-world branch replaces the scrolling entrance with an explorable station. World.tsx handles navigation, session controls and accessible dialogs. Engine.tsx runs the camera, collision checks, planar mirror, local movement echoes and adaptive quality. station.ts builds the chambers and shader transition. observer.ts runs the seven-state character behavior. sculpture.ts generates the anatomy, hood and layered mantle. /portfolio serves the searchable accessible index and contact form.

Validated in Edge with software WebGL: walking, guided travel and skip, mirror discovery, projection booth, reality shift, GhostOS terminal, Luna chamber, mobile layout, project search, reduced-motion routing and forced context loss recovery. Representative browser captures are in validation/. The booth sampled 15 FPS under software rendering. Hardware frame-rate targets remain unverified. No authentic running GhostOS desktop screenshot was identified; the exhibit uses the upstream boot emblem.

Latest refinement: darker facial material, tilted hood, irregular cloth shading. Next task: inspect the revised figure on a physical GPU and profile frame times on a touch device. Optional audio is omitted.

2026-12-10 P0 lighting pass: reduced global hemisphere and moon light, added entrance and corridor practical point lights in Engine.tsx. Lint, TypeScript, build, and diff check pass. Browser visual inspection remains pending. Character GLB acquisition, license verification, spectral material, and most Lost Dimension systems remain pending. Exact next task: inspect entrance and ghost screenshots with this lighting, then source or model a licensed humanoid GLB before replacing the procedural fallback.

## Production rendering and apparition pass

The production preview on port 3175 showed the station and ghost in the in-app browser. The canvas displayed at 1280 × 720 with a 1600 × 900 drawing buffer and reported 28,834 triangles. No console warnings or errors were captured. Explore World opened free exploration. The development preview on port 3174 still showed an empty scene container after reload. Its cause and hardware acceleration status are unverified.

World.tsx schedules startup independently of animation frames and shows loading until renderer statistics report geometry. Engine.tsx exposes the triangle sample and initializes visibility suspension on mount. sculpture.ts adds animated world-space density, hem-first fragmentation, and distance attenuation. observer.ts adds damped head tracking and follows travel heading during movement. The production screenshot confirms scene visibility, but the procedural figure still falls short of the requested realistic humanoid. Dissolve animation and hardware performance remain unverified.

No third-party assets were added. The licensed rigged GLB and loader, depth-aware fog, environment detailing, and new interactions remain pending. Exact next task: add an optional local GLTFLoader path with disposal and procedural fallback, then evaluate a licensed humanoid against the production entrance.

## Valak character replacement

The station now loads public/models/valak.glb (2,456,016 bytes), an unofficial scan-based rendition of Valak. scripts/build-valak.mjs reshapes a licensed human head scan and builds the eyelids, irises, layered habit, veil, wimple, hands, texture maps and four cloth morph targets. Attribution and the rebuild command are in public/models/CREDITS.md. The asset loads entirely from the portfolio. The observer starts nearer the entrance and animates the head and cloth. The procedural apparition remains available on asset failure.

Verified against the production build on localhost port 3178 in Edge with software WebGL. The GLB returned HTTP 200, the entrance displayed the new figure, and Explore World entered free exploration. The sampled scene submitted 98,364 triangles with no console errors. validation/nun-entrance.jpg shows the real entrance. validation/nun-portrait.jpg shows the delivered GLB with separate portrait lighting for inspection. Lint, TypeScript, production build and diff checks passed. Physical GPU and mobile performance remain unmeasured.
