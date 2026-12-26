# HCI Requirements Mapping — Cadence Student Planner

Evidence map for every criterion in the assignment brief. "Where to see it" points to
the screen or interaction in the prototype (`index.html` + `assets/js/app.js`).

## 1. User Interface Design

| Criterion | Implementation |
|---|---|
| ≥5 interconnected screens | **8 screens**: Onboarding, Dashboard, Schedule, Tasks, Smart Composer, Task Detail, Focus, Settings |
| Consistent color scheme | Indigo `#4F46E5` + teal `#14B8A6` palette defined once as CSS variables, reused everywhere |
| Consistent typography | Inter with a fixed 5-step scale (12/14/16/20/28) |
| Consistent icons | Inline SVG set on a 24px grid, 2px stroke, used identically across screens |
| Consistent navigation | One persistent bottom tab bar (Dashboard / Schedule / Tasks / Focus / Settings) + contextual FAB |
| Understandable elements | Labeled buttons, segmented controls, chips, and switches — no icon-only mystery controls |
| Visual hierarchy & layout | Hero card → stat row → section headings → task cards; one primary action per screen |

## 2. HCI Principles (8 of 8 demonstrated — brief requires ≥4)

| Principle | Where it appears |
|---|---|
| **User-Centered Design** | Built around student goals: calm "What's due soon" dashboard, effort-based planning, break reminders; onboarding asks about goals before features |
| **Affordance & Signifiers** | Filled primary buttons, circular FAB, outlined icon buttons, chips with clear selected states, switches that look like switches |
| **Feedback** | Toast confirmations on every save/complete; checkmark animation on completed tasks; focus ring fills as time passes; button press states |
| **Consistency** | Same nav, same card style, same course color pills, same type scale on all 8 screens |
| **Visibility of System Status** | Live clock in the status bar; daily progress bar with % label; "X due soon" stat; focus timer countdown |
| **Error Prevention** | Required-field validation blocks empty tasks with inline error styling; large tasks trigger a "split into smaller sessions" warning instead of an all-nighter plan |
| **Recognition over Recall** | Course color pills, "Due Dec 24" labels, and effort badges surface context so users never have to remember what a task belongs to |
| **Aesthetic & Minimalist** | Generous whitespace, one primary action per screen, no cluttered toolbars or decorative noise |

## 3. Advanced Interaction Design (2 models — brief requires ≥1)

| Model | Implementation |
|---|---|
| **Adaptive User Interfaces** | The composer reshapes its emphasis based on input: picking a course re-colors and re-labels the prediction; effort changes re-chunk the plan; Settings text-size/contrast/motion toggles re-skin the whole UI live |
| **Predictive Interaction Models** | The Smart Composer predicts study sessions in real time from effort + past focus data ("Based on your past focus data, we spread the work into calm, evenly-sized sessions") — the user accepts a plan instead of building one |

## 4. Ethical Considerations (5 of 6 demonstrated — brief requires ≥3)

| Consideration | Implementation |
|---|---|
| **Privacy & Data Security** | Onboarding consent states data stays on-device; Task Detail notes "Cadence keeps your data on this device"; Settings offers export/delete; no accounts, no tracking |
| **Accessibility & Inclusive Design** | Text-size toggle, high-contrast mode, reduced-motion mode, screen-reader labels (`aria-label`), keyboard-focusable cards, 44px+ touch targets |
| **Digital Well-being & User Autonomy** | Quiet hours, gentle nudges, break reminders in Focus; no streaks, no shame mechanics; user can pause/reset the timer anytime |
| **Transparency & Ethical AI** | Every prediction explains itself ("Why this plan?"); AI suggestions are opt-in and editable; Settings links to how suggestions work |
| **Avoidance of Dark Patterns** | Consent checkbox starts unchecked — the app cannot be entered until the user explicitly opts in; honest defaults; easy opt-out on every toggle |

## 5. Interactive Prototype

| Criterion | Implementation |
|---|---|
| Clickable navigation between screens | Bottom tab bar + `data-go` links + side rationale panel cards all switch screens |
| Button interactions | FAB, chips, segmented controls, switches, focus timer start/pause/reset — all functional |
| ≥1 complete workflow | **Add-task workflow:** Dashboard → FAB → Composer (fill form, watch predicted plan) → Submit → toast → task visible in Dashboard, Tasks, and Schedule → open detail → mark complete → progress updates |
| Explorable & testable | Side rationale panel (right of the phone) maps each design decision to the screen that demonstrates it; all state is live and mutable |

## Notes for Reviewers

- The prototype is a single self-contained `index.html` with no build step — open it directly or serve the folder.
- All data lives in-memory (`assets/js/app.js`) and resets on reload, which is itself the privacy story: nothing leaves the device.
- The side rationale panel is documentation only and is not part of the app UI.
