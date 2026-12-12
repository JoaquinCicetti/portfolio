# 0015. The scene registers only the three.js classes it uses

Status: accepted (2026-12-11)

## Context

Chrome's performance insights reported unused JavaScript on the home page. Two causes were ours:

- `Canvas` from `@react-three/fiber` registers the whole `three` namespace as elements, so the bundler has to keep every class three exports, used or not.
- The admin console was imported by the entry file and shipped to every visitor of the showcase.

## Decision

- The scene mounts through fiber's `createRoot` in `scene/SceneCanvas.tsx` instead of `Canvas`, and `scene/sceneElements.ts` registers the twenty classes the scene writes as elements.
- `SceneCanvas` does the three things `Canvas` did for us: it measures its container (`scene/useElementSize.ts`), connects pointer events to it, and rethrows an error from inside the scene so the plain project list takes over (`scene/ErrorRelay.tsx`).
- The admin console is loaded on demand from `main.tsx`.

## Consequences

- The scene chunk went from 986 kB to 830 kB (266 kB to 226 kB compressed) and the entry chunk from 254 kB to 242 kB.
- A new element in the scene, such as `<ringGeometry>`, must be added to `sceneElements.ts`. If it is missing the scene throws on mount and the page shows the plain list, with the missing name in the console.
- React context from outside the canvas does not reach the scene. Nothing in it reads context today.
- Most of what remains in the scene chunk is the WebGL renderer itself, which a coverage report still counts as partly unused.
