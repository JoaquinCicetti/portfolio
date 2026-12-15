# Favicons

Each project's favicon is a flat drawing of its helix emblem, kept in `lab/favicons/<id>.svg`. The drawings are 32×32, sit on the dark tile, use the project's `color` from `lab/projects.json`, and use white for the accents, as the 3D emblem does.

The project's own repo serves the favicon. Copy the SVG into its public folder as `favicon.svg` and link it from the page head:

```html
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
```

| Project          | Repo path                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| find-joaqui      | `public/favicon.svg`                                                                                   |
| lotech           | `app/src/renderer/public/favicon.svg`                                                                  |
| cultivation-room | `public/favicon.svg`                                                                                   |
| neumorphism      | `public/favicon.svg`, plus `favicon.ico` and `logo192.png` / `logo512.png`                             |
| bunker           | `packages/monitor/public/favicon.svg`, plus `favicon.ico`                                              |
| lab (this repo)  | `lab/public/favicon.svg`, plus `favicon.ico` and `apple-touch-icon.png`                                |
| luminaire        | `apps/web/public/favicon.svg`                                                                          |
| thesis           | `docs/public/favicon.svg`, `app/src/renderer/public/favicon.svg`, and the slides' `public/favicon.svg` |
| wiz              | `icon.svg`, shown at the top of the README                                                             |
| rag              | `docs/public/favicon.svg`                                                                              |

When a new emblem form joins the helix, draw its favicon here too. External (`link`) projects get none, unless their repo shows it, as wiz does in its README.

On macOS, `qlmanage -t -s <size> -o <dir> <file>.svg` renders a PNG from the SVG for `.ico` or manifest icons.
