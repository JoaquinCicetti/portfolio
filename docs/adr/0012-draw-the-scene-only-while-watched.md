# 0012. The scene draws only while it is watched, and starts after the header

Status: accepted (2026-12-11)

## Context

The 3D scene was requested as soon as the page script ran and then drew every frame for as long as the page stayed open. On a throttled phone the 3D chunk competed with the header text for the network and the processor: Lighthouse on the live site gave 68 for mobile, with the largest paint at 4.1 s and 740 ms of blocking time. The scene also kept drawing at the top of the page, where only a strip of it shows under the fade, and behind an open room, where a blur covers it.

## Decision

- The scene chunk is requested about 1.2 s after the showcase mounts, once the header has finished appearing and the browser is idle. A scroll, or an address that opens inside a room, starts it at once (`useSceneStart.ts`).
- The canvas runs with `frameloop="demand"`. A small driver inside the scene asks for a frame on every animation frame while the scene is watched, and stops asking when it is not (`scene/FrameDriver.tsx`).
- Watched means: the section has scrolled past the lower third of the window, and no room has been open for longer than its entrance takes (`useStageInView.ts`, `room/useRoomSettled.ts`).
- `frameloop` itself is never switched. Changing it resets the scene clock to zero, which would make every time-based motion jump when drawing resumes. In demand mode the clock keeps running; the driver discards the time that passed during the pause so nothing fast-forwards. The one exception is the switch from `never` to `demand` before the first frame, see [0014](0014-filter-the-fiber-clock-warning.md).

## Consequences

- At the top of the page the strip of board under the fade is a still image until the visitor scrolls a little.
- The loading placeholder shows for about a second longer on a fast connection.
- The cost of building the scene has not gone away; it has moved to after the text is readable. Lighthouse stops recording before that point on the home page, so its blocking time understates it.
- The two timings in the hooks follow the header and room animations in `styles.css` and `SiteHeader.tsx`. If those get slower, the timings need to follow.
