# Cadence — Student Planner (HCI Interactive Prototype)

**Course deliverable:** High-fidelity interactive prototype demonstrating HCI principles,
advanced interaction design, and ethical considerations.

## The Problem

Students juggling multiple courses, deadlines, and personal commitments often feel
overwhelmed by generic planners that either demand too much manual data entry or
guilt-trip them with streaks and red "overdue" alarms. Cadence is a calm,
on-device student planner that **predicts a realistic study plan** from the tasks
you add, instead of dumping a blank calendar on you.

## The Concept

**Cadence** helps students turn a to-do list into a realistic, humane weekly plan:

- Add a task → Cadence **predicts** study sessions based on effort and your past focus patterns.
- The **adaptive** interface reshapes itself around your courses, energy, and accessibility needs.
- Well-being is built in: quiet hours, gentle nudges, no streaks, no shame mechanics.

## Screens (8, all interconnected)

| # | Screen | Purpose |
|---|--------|---------|
| 1 | Onboarding | Value proposition + explicit privacy consent (no dark patterns) |
| 2 | Dashboard | Today overview, progress, smart suggestion, upcoming tasks |
| 3 | Schedule | Day timeline with class blocks + study sessions |
| 4 | Tasks | Filterable task list (All / To do / Due soon / Done) |
| 5 | Smart Composer | Add-task form with live predicted study plan |
| 6 | Task Detail | Task metadata, suggested sessions, complete/reopen |
| 7 | Focus | Pomodoro-style focus timer with break reminders |
| 8 | Settings | Accessibility, privacy, well-being, and AI transparency controls |

## Complete Workflow (try this)

1. From **Dashboard**, tap the **+ FAB** (or "Plan a task").
2. In the **Smart Composer**, type a title, pick a course, set effort and priority —
   watch the **predicted study plan** update live.
3. Submit → toast confirms → task appears on **Dashboard**, **Tasks**, and **Schedule**.
4. Open the task → **Mark complete** → progress bar updates everywhere.

## How to Run

No build step. Open `index.html` in any modern browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Project Structure

```
index.html                  — all 8 screens + navigation shell
assets/css/styles.css       — design system (color, type, components)
assets/js/app.js            — navigation, data model, predictive/adaptive logic, timer
docs/README.md              — this overview
docs/HCI_requirements_mapping.md — criterion-by-criterion evidence map
```

## Design System

- **Palette:** Indigo `#4F46E5` (primary) + teal `#14B8A6` (accent) on warm off-white `#FAFAF8`
- **Typography:** Inter, 5-step scale (12/14/16/20/28)
- **Icons:** inline SVG, consistent 24px grid, 2px stroke
- **Navigation:** persistent bottom tab bar (5 tabs) + contextual FAB

See `HCI_requirements_mapping.md` for the full evidence map against every criterion
in the assignment brief.
