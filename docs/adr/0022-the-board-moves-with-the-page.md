# 0022. The board moves with the page, one to one

Status: accepted (2026-12-14).

## Context

The projects section was one window tall per project, and the board travelled one chip spacing over that distance (ADR-0010). On a phone the camera stands far back to fit the board's width, so a chip spacing covers about 40% of the screen: the board moved at less than half the speed of the finger. A smoothing delay on top of that made it read as lag. The wires, drawn for a desktop camera, were about two pixels wide on a phone.

## Alternatives

- A scroll library with its own inertia. It replaces native scrolling, which ADR-0010 keeps.
- Keep one window per project and only remove the smoothing. The board would still move slower than the finger.

## Decision

- The section's height comes from the camera: one project takes as many pixels of scroll as a chip spacing covers on screen at the focused chip (`lab/src/showcase/framing.ts`). The board then moves with the page, like something printed on it.
- The numbers both sides need (field of view, board tilt, chip spacing, camera distance) live in `framing.ts`, which does not import three.js, so the page can size the section before the scene chunk loads.
- The board follows the scroll position with no smoothing, on every device. A short smoothing was tried for mouse wheels and read as lag next to the rest of the page, which scrolls natively.
- Scroll progress is measured against the sticky stage, not the window, so a phone's collapsing address bar does not shift it.
- Wires, vias and pulses are about 1.5 times thicker.
- Bus wires run at 45 degrees between chips, in parallel lanes that keep their spacing through every bend, and one lane per group carries a length-matching meander. The outer wires jog inward between chips.

## Consequences

- The section is shorter: about 0.4 windows per project on a phone and 0.7 on a desktop, instead of 1.
- The match is exact at the focused chip. Perspective makes chips nearer the camera move slightly faster.
- Changing the field of view, the tilt, the spacing or the camera distance changes the page's length.
