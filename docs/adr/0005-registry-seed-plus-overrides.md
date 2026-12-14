# 0005. Project registry: git seed plus runtime overrides

Status: accepted (2026-12-09)

## Context
Project content (names, blurbs, links) changes rarely and benefits from review in git. The on/off switch changes often, from the admin UI.

## Decision
- `lab/projects.json` is the seed, versioned in git.
- The order of the seed is the order of the showcase: best work first, not newest first.
- The admin's `enabled` choices are stored in `DATA_DIR/registry.json` on a volume and win over the seed.
- Writes go to a temporary file and are renamed into place.
- A JSON file instead of SQLite: one small map, one writer.

## Consequences
- Editing a project's content means a commit and a redeploy of the lab.
- The public project list is cached at the edge for 15 s, so toggles take up to that long to show.
