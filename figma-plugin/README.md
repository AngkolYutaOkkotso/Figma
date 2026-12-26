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

Each screen is sized for **iPhone 17 (402 × 874 pt)**, with a Dynamic Island, status bar, and home indicator.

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

## Play the prototype in Figma

The screens are linked with arrows. Each arrow starts at a clickable spot (a button, tab, or task row) and points to the next screen. Transitions use Smart Animate, so shared elements such as the bottom nav, title, status bar, and FAB glide between screens.

**To see the arrows:**
1. Click the **Prototype** tab in the right-hand panel.
2. Click any screen frame. Blue arrows appear from each button to its target screen.

**To set where Play starts:**
1. Right-click **01 · Onboarding**.
2. Choose **Set as starting point**.

**To play it like an app (Present mode):**
1. Select **01 · Onboarding**.
2. Press the **Play** button (▶) at the top right of the canvas. The prototype runs full-screen and follows your clicks.
3. Press **Esc** to exit.

**To share it as a link:**
1. Click **Share** at the top right.
2. Under link access, choose **Anyone with the link** and set it to **Can view**.
3. Click **Copy link**. Anyone with the link can click through the prototype in their browser.

Tip: if you don't see the arrows, select a screen in the Prototype tab, or delete the old frames and run the plugin again.

### What links where

| From | Tap | Goes to | Transition |
|---|---|---|---|
| 01 Onboarding | Enter Cadence | 02 Dashboard | Smart Animate |
| 02 Dashboard | + FAB | 05 Smart Composer | Slide up (sheet) |
| 02 / 04 | Any task row | 06 Task Detail | Slide in from right |
| Any screen | Bottom nav tabs | Matching tab screen | Smart Animate |
| 05 Smart Composer | ✕, Save, Add to planner | 02 Dashboard | Slide down |
| 06 Task Detail | ← Back, Mark complete | 04 Tasks | Slide out to right |

Tip: to change where Play starts, right-click any frame and choose **Set as starting point**.

## Limitations

- The Figma prototype only handles navigation and motion. It does **not** run logic.
  Typing a task, the focus timer, toggles, and the predicted plan don't work here.
  For the full working app, open `index.html` in a browser.
- The onboarding "Enter Cadence" link works without ticking the consent box. This is
  only a visual prototype. The HTML app enforces consent.
- Each screen transition uses its own link. If you move a frame, its links move with it.
- Icons are simple geometric placeholders, not a full icon set. Swap in an icon library
  from the Figma Community if you need final iconography.
