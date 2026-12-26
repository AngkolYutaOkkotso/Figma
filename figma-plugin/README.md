# Cadence — Figma Screen Builder

This plugin generates the eight Cadence screens as **native, editable Figma frames**,
using the same palette, type scale, and components as the HTML prototype in the repo root.

## Screens generated

| Frame | Contents |
|---|---|
| 01 · Onboarding | Hero mark, headline, unchecked consent box, disabled "Enter Cadence" |
| 02 · Dashboard | Greeting, progress hero, stat cards, smart suggestion, up-next tasks, FAB, bottom nav |
| 03 · Schedule | Hourly timeline with class and focus blocks, FAB, bottom nav |
| 04 · Tasks | Filter chips, task rows, FAB, bottom nav |
| 05 · Smart Composer | Title, course chips, effort and priority segments, predicted study plan |
| 06 · Task Detail | Task card, metadata grid, suggested sessions, "Mark complete" |
| 07 · Focus | Mode toggle, progress ring, pause and reset buttons, break reminder |
| 08 · Settings | Accessibility, privacy, well-being and AI transparency rows with switches |

## How to install and run (about 1 minute)

1. Open any Figma file (or create a new one) in the desktop app or in the browser.
2. Go to **Plugins → Development → Import plugin from manifest…**
3. Select `figma-plugin/manifest.json` from this repo.
4. Run it with **Plugins → Development → Cadence Screen Builder**.

The plugin creates a frame called **"Cadence — Student Planner"** containing all eight
screens side by side, selects them, and zooms the viewport to fit.

> Tip: the plugin uses **Inter** (Regular, Medium, Bold). Figma includes Inter by default,
> so no font install is needed.

## Files

- `manifest.json` — plugin manifest (`main: code.js`, runs in the Figma editor)
- `code.js` — the builder; all colors and layout constants are at the top of the file

## Editing the design

Colors live in the `C` object at the top of `code.js`. Change a value, re-run the plugin,
and the frames are regenerated. Re-running creates a new root frame; delete the old one
first to avoid duplicates.

## Limitations

- The output is a static high-fidelity design. Clickable links between frames are not
  created by the plugin. Add them in Figma's **Prototype** tab (for example, the bottom
  nav tabs to their matching frames), or use the HTML prototype for live interaction.
- Icons are simple geometric placeholders, not a full icon set. Swap in an icon library
  from the Figma Community if you need final iconography.
