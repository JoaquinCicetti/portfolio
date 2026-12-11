# 0014. The scene filters one three.js warning and compiles its shaders before the first frame

Status: accepted (2026-12-11)

## Context

Loading the scene printed `THREE.Clock: This module has been deprecated` in the console. The lab never constructs a `Clock`: `@react-three/fiber` 9.8.2, the latest stable release, creates one in its store, and three 0.187 warns on construction. Fiber 10, which drops it, is still in beta.

The first drawn frame also took longer than Chrome's 50 ms limit for an animation frame handler. Measured in development, 21 ms of a 44 ms frame was the renderer waiting for the eleven shader programs to link.

## Decision

- `scene/fiberClockWarning.ts` hands three a console function (`setConsoleFunction`) that drops the `Clock` deprecation line and prints everything else unchanged.
- The canvas starts with `frameloop="never"`. `scene/Precompile.tsx` asks the renderer to compile the scene with `compileAsync`, which links the programs without blocking, and only then is the loop switched to `demand` and the first frame drawn.
- This is the one exception to [0012](0012-draw-the-scene-only-while-watched.md), which forbids switching `frameloop` because it resets the scene clock. Here nothing has been drawn yet, so there is no motion to jump.

## Consequences

- If three deprecates something else, that warning still shows.
- The filter is deleted when fiber stops constructing `THREE.Clock`; upgrading fiber is the moment to check.
- The scene appears a few frames later than before, behind the loading placeholder.
- Building the scene's geometry in React is still one long task of over 100 ms. That is separate from the frame handler and is not addressed here.
