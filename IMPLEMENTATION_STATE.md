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

## 2026-12-11 · Crimson Void P0

Added the Witness, a new scan-derived skinned GLB with a spine, articulated arms, hands and head, animated dissolution, face LOD and trailing silk. Its generator and attribution live in scripts/build-apparition.mjs and public/models/CREDITS.md. The station now has broken galleries, a receding arch, volumetric ground haze integrated along stone view rays, localized glow sprites, a contact pool, suspended rubble, a timed entrance and a masked identity reveal. Existing fallback and direct navigation remain.

First production build passed. Edge / SwiftShader captured the approach and arrival at 1120×700. A sample rose from 2 FPS during startup to 11 at the entrance, with 39,952 triangles at that point. The first capture prompted a further hair, layered fabric and posture pass. These are software rendering samples, not hardware benchmarks.

## P1 · Spatial direction

The director checks a concourse pier's swept volume against the camera frustum and line-of-sight probes, waits for it to leave view, excludes occupied space and applies a cooldown. The same active pier drives walking collision. Shift and pulse reveal an inner arcade. A world-space shell drives stone seams, mirror tint, the Witness, floating stone and technical labels. The four atmosphere levels govern autonomous events. Explicit pulse is available by button or P and can be disabled. Browser behavior checks follow integration.

## P2 · Shadow, hand and shift

A moving projected shadow crosses a fixed wall after a blind event. The reflector shows a second isolated silhouette, and a distant figure appears in the alternate arcade. The hand reuses the Witness palm and five digits, animates at the selected screen position and dissolves before the record opens. The hand toggle bypasses the delay. Leaving the crimson booth by shifting now starts return travel. These are authored interactions rather than a general shadow simulator.

## P3 · Project chambers and sound

Checked Joyceson71/GhostOS main README, repository tree and published releases on 2026-12-11. v0.5.1-alpha is published, 0.5.2 Alpha is development, and the published system uses Linux. No verified running desktop screenshot was identified. The chamber uses the actual boot emblem, rotating fragments, selectable layers and a simulated terminal. The LUNA-AI README informs six path selections in a local diagram, with no live inference. Both installations initialize by proximity. Spatial wind uses quiet filtered noise and is off by default.

## Integration and validation · 2026-12-11

The final model is 1,104,148 bytes. Fixed interrupted intro placement, touch framing, sign supports, the hand's viewing angle and wrist, and travel around the transformed pier. Three fixed local light slots avoid changing the shader light count as the camera moves. Sustained slow frames at LOW can reduce the render ratio to 0.57. The floor uses specular highlights, the cracked mirror uses a throttled planar reflection, and selective glow uses additive light sprites. Fog integrates to visible station surfaces, not a full scene volumetric postprocess.

- npm run lint, npx tsc --noEmit, npm run build and git diff --check exited 0. Git reported Windows line-ending conversion warnings.
- Production Edge with SwiftShader: watched the approach and identity reveal, interrupted the intro, switched to free exploration, used mouse look and keyboard movement, triggered a pulse and a blind change, checked that a direct walk stopped before the new pier (x=2.31, z=5.46). Inspected the projected shadow, alternate arcade, mirror control, map, guided skip, booth entry and return. After turning the silhouette toward the reflected camera, confirmed its appearance in validation/void-reflection.jpg.
- Verified hand visibility and bypass, GhostOS kernel response, projected technical details and Luna memory selection. Contact validation rejected short form input and invalid API data (400). The honeypot returned 200. A normal local submission showed the configured missing-SMTP response (503) and direct email fallback. No delivery was verified.
- At 390×844 in Edge touch emulation, touch moved the camera and stopped at the corridor boundary. Checked landscape controls, disabling pulse, the Calm setting, mid-intro skip and forced context loss recovery. Reduced motion opened /portfolio with no canvas. Searching Hyprland matched GhostOS and J-RICE.
- Final standalone software-rendered samples at 1120×700 were 10 and 15 FPS in the concourse and 24 FPS in GhostOS. Touch emulation sampled 16 FPS at the entrance. These are point samples, not evidence of smooth hardware performance. Physical devices and subjective audio quality remain unverified. See validation/void-*.jpg. No deployment performed.
