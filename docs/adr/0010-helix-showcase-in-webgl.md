# 0010. The showcase is a WebGL helix driven by native scroll

Status: accepted (2026-12-10)

## Context

The lab home page listed projects as rows of text. It should feel like a place to explore: a DNA-like strand that turns as the page scrolls, one shape per project, and a camera that flies inside a shape to show the project and back out again.

## Decision

- Render the strand with three.js through react-three-fiber. The scene is a lazy chunk, so `/admin` never downloads it.
- Keep native scrolling. A tall section holds a sticky full-height canvas, and the canvas reads the section's scroll progress every frame. No scroll library and no scroll hijacking.
- Each project carries its own look in the registry (`lab/projects.json`): `color` is the project's brand colour and `form` names the emblem that stands for it (a globe, a capsule, a grow room, a soft-UI tile). Emblems are small procedural models in `lab/src/showcase/helix/emblems/`. Status only drives the glow. The room copy comes from `story`, `highlights` and `stack`.
- The open project lives in the URL as `/p/<id>`. Entering pushes a history entry; the Back button, `Esc` and the room's own button all leave through history, so every exit runs the same camera move and deep links open inside the room.
- The room is DOM over the canvas, not text drawn in WebGL, so it stays selectable, accessible and styled by the theme.
- Without WebGL the page falls back to the plain list. With it, the list stays in the document for screen readers.
- Display fonts are Dashford (demo cut) and Beachday, committed unmodified under `lab/src/fonts/`. Both are free for personal use only.

## Consequences

- three.js adds a sizeable chunk to the public page; it loads after the header text.
- A new project needs a `color` and a `form`. A form with no emblem yet can use `crystal`; a new emblem is one component plus a case in `Emblem.tsx`.
- The backdrop and the dust are shaders tinted by the focused project's colour, so a project's colour sets the mood of its stretch of the page.
- `prefers-reduced-motion` removes the sway, tumble and flight; the camera cuts instead.
- If the lab is ever used commercially, both fonts need a paid licence or a replacement.
