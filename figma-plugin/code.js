/* ============================================================
   Cadence — Figma screen builder
   Generates the 8 Cadence screens as native, editable frames
   using the same palette, type scale and components as the
   HTML prototype (index.html / assets/css/styles.css).
   ============================================================ */

// iPhone 17 logical screen size (points)
const W = 402;
const H = 874;
const GAP = 120;

/* ---------- prototype links ----------
   hot() places an invisible, clickable area on top of an element.
   After all screens are built, each hotspot gets a reaction that
   navigates to its target screen with a transition.            */
const TRANSITIONS = {
  smart: { type: "SMART_ANIMATE", matchLayers: true, easing: { type: "EASE_IN_AND_OUT" }, duration: 0.35 },
  sheetUp: { type: "MOVE_IN", direction: "BOTTOM", matchLayers: false, easing: { type: "EASE_OUT" }, duration: 0.3 },
  sheetDown: { type: "MOVE_OUT", direction: "BOTTOM", matchLayers: false, easing: { type: "EASE_IN" }, duration: 0.25 },
  pushIn: { type: "MOVE_IN", direction: "RIGHT", matchLayers: false, easing: { type: "EASE_OUT" }, duration: 0.3 },
  pushOut: { type: "MOVE_OUT", direction: "RIGHT", matchLayers: false, easing: { type: "EASE_IN" }, duration: 0.25 },
};
let CURRENT_HOTS = [];
let ALL_HOTS = [];
function hot(x, y, w, h, to, kind = "smart", name) {
  CURRENT_HOTS.push({ x, y, w, h, to, kind, name });
}
function placeHotspots(f) {
  CURRENT_HOTS.forEach((o) => {
    const r = figma.createRectangle();
    r.x = o.x; r.y = o.y;
    r.resize(o.w, o.h);
    r.fills = [{ type: "SOLID", color: { r: 1, g: 1, b: 1 }, opacity: 0 }];
    r.name = "Link → " + (o.name || o.to) + " (" + o.kind + ")";
    f.appendChild(r);
    ALL_HOTS.push({ node: r, to: o.to, kind: o.kind });
  });
  CURRENT_HOTS = [];
}

const C = {
  primary: "#4F46E5",
  primarySoft: "#EEF0FF",
  accent: "#0EA5A4",
  accentSoft: "#E2FAF8",
  warn: "#F59E0B",
  warnSoft: "#FEF3E2",
  success: "#22C55E",
  ink: "#0F172A",
  ink2: "#475569",
  ink3: "#94A3B8",
  line: "#E5E7EB",
  bg: "#F4F6FB",
  surface: "#FFFFFF",
  white: "#FFFFFF",
  disabled: "#CBD5E1",
  course: {
    calc: "#4F46E5",
    ds: "#0EA5A4",
    algo: "#F59E0B",
    ux: "#8B5CF6",
  },
};

/* ---------- color + primitive helpers ---------- */
function hex(h) {
  const n = parseInt(h.slice(1), 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}
function solid(h) { return { type: "SOLID", color: hex(h) }; }

function shape(kind, parent, x, y, w, h, o = {}) {
  const s = kind === "ellipse" ? figma.createEllipse() : figma.createRectangle();
  s.x = x; s.y = y;
  s.resize(w, h);
  if (o.r && kind !== "ellipse") s.cornerRadius = o.r;
  s.fills = o.fill ? [solid(o.fill)] : [];
  if (o.stroke) {
    s.strokes = [solid(o.stroke)];
    s.strokeWeight = o.sw || 1;
    s.strokeAlign = "INSIDE";
  }
  if (o.name) s.name = o.name;
  parent.appendChild(s);
  return s;
}
const box = (p, x, y, w, h, o) => shape("rect", p, x, y, w, h, o);
const dot = (p, x, y, d, o) => shape("ellipse", p, x, y, d, d, o);

function txt(parent, s, x, y, o = {}) {
  const t = figma.createText();
  t.fontName = { family: "Inter", style: o.style || "Regular" };
  t.fontSize = o.size || 14;
  t.fills = [solid(o.color || C.ink)];
  t.characters = s;
  if (o.w) {
    t.textAutoResize = "HEIGHT";
    t.resize(o.w, t.height);
    t.textAlignHorizontal = o.align || "LEFT";
  }
  t.x = x; t.y = y;
  if (o.name) t.name = o.name;
  parent.appendChild(t);
  return t;
}

/* centered label inside a box of size w × h at (x, y) */
function label(parent, s, x, y, w, h, o = {}) {
  const t = txt(parent, s, x, y, Object.assign({}, o, { w, align: "CENTER" }));
  t.y = y + (h - t.height) / 2;
  return t;
}

/* ---------- components ---------- */
function button(p, s, x, y, w, h, kind = "primary") {
  const styles = {
    primary: { fill: C.primary, color: C.white },
    outline: { fill: C.surface, color: C.primary, stroke: C.primary },
    disabled: { fill: C.disabled, color: C.white },
    ghost: { fill: C.primarySoft, color: C.primary },
  }[kind];
  const b = box(p, x, y, w, h, { r: 14, fill: styles.fill, stroke: styles.stroke, name: "Button / " + s });
  label(p, s, x, y, w, h, { style: "Bold", size: 15, color: styles.color });
  return b;
}

function card(p, x, y, w, h, o = {}) {
  return box(p, x, y, w, h, { r: 16, fill: o.fill || C.surface, stroke: o.stroke || C.line, name: o.name || "Card" });
}

function pill(p, s, x, y, color) {
  const w = Math.round(s.length * 6.4 + 18);
  box(p, x, y, w, 22, { r: 11, fill: color, name: "Tag" });
  label(p, s, x, y, w, 22, { style: "Bold", size: 11, color: C.white });
  return w;
}

function chip(p, s, x, y, on) {
  const w = Math.round(s.length * 7.4 + 28);
  box(p, x, y, w, 32, { r: 16, fill: on ? C.primary : C.surface, stroke: on ? C.primary : C.line, name: "Chip" });
  label(p, s, x, y, w, 32, { style: "Medium", size: 13, color: on ? C.white : C.ink2 });
  return w;
}

function checkCircle(p, x, y, done) {
  dot(p, x, y, 22, done ? { fill: C.success, name: "Checkbox (done)" } : { stroke: C.ink3, sw: 2, name: "Checkbox" });
  if (done) dot(p, x + 7, y + 7, 8, { fill: C.white, name: "Check mark" });
}

function switchControl(p, x, y, on) {
  box(p, x, y, 44, 24, { r: 12, fill: on ? C.accent : C.line, name: on ? "Switch (on)" : "Switch (off)" });
  dot(p, x + (on ? 22 : 2), y + 2, 20, { fill: C.white });
}

function taskRow(p, x, y, w, t) {
  hot(x, y, w, 68, "detail", "pushIn", "Task: " + t.title);
  card(p, x, y, w, 68, { name: "Task row" });
  checkCircle(p, x + 14, y + 23, t.done);
  txt(p, t.title, x + 50, y + 13, { style: "Medium", size: 15, color: t.done ? C.ink3 : C.ink, w: w - 150 });
  txt(p, t.meta, x + 50, y + 38, { size: 12, color: C.ink2 });
  pill(p, t.tag, x + w - 84, y + 23, t.color);
}

function statusBar(f) {
  txt(f, "9:41", 40, 18, { style: "Bold", size: 16, name: "Status time" });
  box(f, W / 2 - 60, 11, 120, 34, { r: 17, fill: C.ink, name: "Dynamic Island" });
  box(f, W - 62, 22, 24, 12, { r: 4, stroke: C.ink, sw: 1.5, name: "Battery" });
  box(f, W - 58, 25, 16, 6, { r: 2, fill: C.ink });
}
function homeIndicator(f) {
  box(f, W / 2 - 67, H - 8, 134, 5, { r: 3, fill: C.ink, name: "Home indicator" });
}

function header(f, title, sub) {
  txt(f, title, 24, 62, { style: "Bold", size: 28, name: "Title" });
  if (sub) txt(f, sub, 24, 98, { size: 14, color: C.ink2, w: W - 48, name: "Subtitle" });
}

const TABS = ["Home", "Schedule", "Tasks", "Focus", "Settings"];
const TAB_TARGETS = ["dashboard", "schedule", "tasks", "focus", "settings"];
function bottomNav(f, active) {
  homeIndicator(f);
  box(f, 0, H - 84, W, 84, { fill: C.surface, stroke: C.line, name: "Bottom nav" });
  TAB_TARGETS.forEach((to, i) => { if (i !== active) hot(i * (W / 5), H - 84, W / 5, 84, to, "smart", "Tab: " + TABS[i]); });
  TABS.forEach((t, i) => {
    const cx = i * (W / 5);
    const on = i === active;
    dot(f, cx + W / 10 - 11, H - 74, 22, on ? { fill: C.primary } : { stroke: C.ink3, sw: 2 });
    label(f, t, cx, H - 46, W / 5, 16, { style: on ? "Bold" : "Regular", size: 11, color: on ? C.primary : C.ink3 });
  });
}

function fab(f) {
  hot(W - 80, H - 84 - 72, 56, 56, "composer", "sheetUp", "FAB + New task");
  const b = dot(f, W - 80, H - 84 - 72, 56, { fill: C.primary, name: "FAB" });
  label(f, "+", W - 80, H - 84 - 72, 56, 56, { style: "Bold", size: 28, color: C.white });
  return b;
}

function backRow(f, title, to = "tasks") {
  hot(20, 56, 40, 40, to, "pushOut", "Back");
  box(f, 20, 56, 40, 40, { r: 20, fill: C.surface, stroke: C.line, name: "Back" });
  txt(f, "←", 33, 60, { size: 18, color: C.ink });
  txt(f, title, 72, 64, { style: "Bold", size: 18 });
}

/* ---------- the 8 screens ---------- */
const DATA = [
  { title: "Algorithms report draft", meta: "Algorithms · Due Wed · 4h", tag: "High", color: C.course.algo, done: false },
  { title: "Calculus problem set 6", meta: "Calculus II · Due Thu · 2h", tag: "Med", color: C.course.calc, done: false },
  { title: "Read UX chapter 4", meta: "UX Design · Due Fri · 2h", tag: "Low", color: C.course.ux, done: false },
  { title: "Data Structures quiz", meta: "Data Structures · Done", tag: "Done", color: C.course.ds, done: true },
];

const SCREENS = [
  /* 01 · Onboarding */
  function onboard(f) {
    statusBar(f);
    homeIndicator(f);
    dot(f, 95, 110, 200, { fill: C.primarySoft, name: "Hero halo" });
    dot(f, 140, 155, 110, { fill: C.primary, name: "Hero mark" });
    label(f, "C", 140, 155, 110, 110, { style: "Bold", size: 56, color: C.white });
    txt(f, "Plan your term\nwithout the overwhelm.", 24, 370, { style: "Bold", size: 28, w: W - 48, align: "CENTER", name: "Headline" });
    txt(f, "Cadence turns your to-do list into a realistic study plan. Everything stays on this device.", 40, 450, { size: 15, color: C.ink2, w: W - 80, align: "CENTER" });

    card(f, 24, 560, W - 48, 96, { name: "Consent card" });
    box(f, 40, 580, 22, 22, { r: 6, stroke: C.ink3, sw: 2, name: "Consent checkbox (unchecked)" });
    txt(f, "I agree: my plan is stored on this device. I can export or delete it anytime. Nothing is shared.", 72, 578, { size: 13, color: C.ink2, w: W - 120 });

    button(f, "Enter Cadence", 24, 690, W - 48, 52, "disabled");
    hot(24, 690, W - 48, 52, "dashboard", "smart", "Enter Cadence");
    txt(f, "Tick the box to continue", 0, 752, { size: 12, color: C.ink3, w: W, align: "CENTER" });
  },

  /* 02 · Dashboard */
  function dashboard(f) {
    statusBar(f);
    txt(f, "Good morning, Alex", 24, 56, { style: "Bold", size: 22 });
    txt(f, "Wednesday, Dec 24", 24, 86, { size: 14, color: C.ink2 });

    box(f, 24, 120, W - 48, 132, { r: 20, fill: C.primary, name: "Hero card" });
    txt(f, "Today's progress", 44, 140, { size: 13, color: "#C7D2FE" });
    txt(f, "67% of your plan complete", 44, 160, { style: "Bold", size: 20, color: C.white });
    txt(f, "You have 3 open tasks and 2 classes today.", 44, 190, { size: 13, color: "#E0E7FF", w: W - 88 });
    box(f, 44, 220, W - 88, 8, { r: 4, fill: "#6366F1" });
    box(f, 44, 220, (W - 88) * 0.67, 8, { r: 4, fill: C.white, name: "Progress 67%" });

    const stats = [["3", "Due soon"], ["50m", "Focus"], ["2", "Classes"]];
    stats.forEach(([n, l], i) => {
      const x = 24 + i * ((W - 48 - 24) / 3 + 12);
      const w = (W - 48 - 24) / 3;
      card(f, x, 270, w, 76, { name: "Stat" });
      txt(f, n, x + 14, 284, { style: "Bold", size: 20, color: C.primary });
      txt(f, l, x + 14, 316, { size: 12, color: C.ink2 });
    });

    box(f, 24, 362, W - 48, 100, { r: 16, fill: C.accentSoft, stroke: C.accent, name: "Smart suggestion" });
    txt(f, "SMART SUGGESTION", 40, 376, { style: "Bold", size: 11, color: "#0B7C7B" });
    txt(f, "Add a 25-min morning focus block for the Algorithms report?", 40, 394, { style: "Medium", size: 14, w: W - 200 });
    txt(f, "Why this? Based on your focus history.", 40, 432, { size: 11, color: C.ink2 });
    button(f, "Accept", W - 116, 420, 76, 32, "primary");

    txt(f, "Up next", 24, 484, { style: "Bold", size: 18 });
    DATA.slice(0, 3).forEach((t, i) => taskRow(f, 24, 512 + i * 80, W - 48, t));

    fab(f);
    bottomNav(f, 0);
  },

  /* 03 · Schedule */
  function schedule(f) {
    statusBar(f);
    header(f, "Schedule", "Wednesday, Dec 24");
    chip(f, "Day", 24, 130, true);
    chip(f, "Week", 92, 130, false);

    const hours = ["08", "09", "10", "11", "12", "13", "14"];
    hours.forEach((h, i) => {
      const y = 186 + i * 82;
      txt(f, h + ":00", 24, y - 6, { size: 12, color: C.ink3 });
      box(f, 70, y + 6, W - 94, 1, { fill: C.line, name: "Hour line" });
    });

    const blocks = [
      { y: 1, h: 1.5, t: "Calculus II", s: "Lecture · Hall B", c: C.course.calc, cls: true },
      { y: 3, h: 1, t: "Algorithms report", s: "Focus block · 25 min", c: C.course.algo },
      { y: 4.2, h: 1, t: "Data Structures", s: "Lab · Room 203", c: C.course.ds, cls: true },
    ];
    blocks.forEach((b) => {
      const y = 186 + b.y * 82;
      const h = b.h * 82 - 8;
      box(f, 84, y, W - 108, h, { r: 12, fill: b.cls ? C.surface : C.accentSoft, stroke: b.c, name: "Event / " + b.t });
      box(f, 84, y, 4, h, { fill: b.c });
      txt(f, b.t, 100, y + 10, { style: "Bold", size: 14 });
      txt(f, b.s, 100, y + 30, { size: 12, color: C.ink2 });
    });

    fab(f);
    bottomNav(f, 1);
  },

  /* 04 · Tasks */
  function tasks(f) {
    statusBar(f);
    header(f, "Tasks", "4 tasks · 1 done");
    let x = 24;
    ["All", "To do", "Due soon", "Done"].forEach((c, i) => { x += chip(f, c, x, 130, i === 0) + 8; });
    DATA.forEach((t, i) => taskRow(f, 24, 184 + i * 80, W - 48, t));
    txt(f, "Tip: tap a task to see its suggested sessions.", 24, 520, { size: 12, color: C.ink2, w: W - 48 });

    fab(f);
    bottomNav(f, 2);
  },

  /* 05 · Smart Composer */
  function composer(f) {
    statusBar(f);
    hot(20, 52, 44, 44, "dashboard", "sheetDown", "Close composer");
    hot(W - 72, 52, 56, 40, "dashboard", "sheetDown", "Save");
    txt(f, "✕", 24, 56, { size: 20, color: C.ink2 });
    txt(f, "New task", 0, 58, { style: "Bold", size: 17, w: W, align: "CENTER" });
    txt(f, "Save", W - 64, 58, { style: "Bold", size: 15, color: C.primary });

    txt(f, "Title", 24, 100, { style: "Medium", size: 13, color: C.ink2 });
    box(f, 24, 122, W - 48, 48, { r: 12, fill: C.surface, stroke: C.line, name: "Input / Title" });
    txt(f, "Biology lab write-up", 40, 136, { size: 15 });

    txt(f, "Course", 24, 186, { style: "Medium", size: 13, color: C.ink2 });
    let x = 24;
    [["Calculus II", true], ["Data Str.", false], ["Algorithms", false]].forEach(([c, on]) => {
      x += chip(f, c, x, 208, on) + 8;
    });

    txt(f, "Effort", 24, 258, { style: "Medium", size: 13, color: C.ink2 });
    box(f, 24, 280, W - 48, 40, { r: 12, fill: C.bg, stroke: C.line, name: "Segmented / Effort" });
    ["1h", "2h", "4h", "8h"].forEach((e, i) => {
      const on = e === "4h";
      const w = (W - 48) / 4;
      if (on) box(f, 24 + i * w + 3, 283, w - 6, 34, { r: 10, fill: C.surface, stroke: C.line });
      label(f, e, 24 + i * w, 280, w, 40, { style: on ? "Bold" : "Medium", size: 14, color: on ? C.primary : C.ink2 });
    });

    txt(f, "Priority", 24, 336, { style: "Medium", size: 13, color: C.ink2 });
    box(f, 24, 358, W - 48, 40, { r: 12, fill: C.bg, stroke: C.line, name: "Segmented / Priority" });
    ["Low", "Med", "High"].forEach((p, i) => {
      const on = p === "Med";
      const w = (W - 48) / 3;
      if (on) box(f, 24 + i * w + 3, 361, w - 6, 34, { r: 10, fill: C.surface, stroke: C.line });
      label(f, p, 24 + i * w, 358, w, 40, { style: on ? "Bold" : "Medium", size: 14, color: on ? C.primary : C.ink2 });
    });

    txt(f, "Due date", 24, 414, { style: "Medium", size: 13, color: C.ink2 });
    box(f, 24, 436, W - 48, 48, { r: 12, fill: C.surface, stroke: C.line, name: "Input / Due" });
    txt(f, "Mon, Dec 29", 40, 450, { size: 15 });

    card(f, 24, 504, W - 48, 170, { fill: C.accentSoft, stroke: C.accent, name: "Predicted plan (adaptive)" });
    txt(f, "PREDICTED STUDY PLAN", 40, 518, { style: "Bold", size: 11, color: "#0B7C7B" });
    txt(f, "Based on your past focus data, we split this into calm, even sessions.", 40, 536, { size: 12, color: C.ink2, w: W - 80 });
    [["Tomorrow 09:00–10:00", "~2h focused work"], ["Thu 14:00–15:00", "~2h focused work"]].forEach(([w1, w2], i) => {
      const y = 590 + i * 40;
      dot(f, 40, y + 6, 8, { fill: C.accent });
      txt(f, w1, 58, y, { style: "Bold", size: 13 });
      txt(f, w2, 58, y + 18, { size: 12, color: C.ink2 });
    });

    button(f, "Add to planner", 24, 700, W - 48, 52, "primary");
    hot(24, 700, W - 48, 52, "dashboard", "sheetDown", "Add to planner");
  },

  /* 06 · Task Detail */
  function detail(f) {
    statusBar(f);
    backRow(f, "Task");
    card(f, 24, 120, W - 48, 118, { name: "Task header card" });
    box(f, 24, 120, 5, 118, { fill: C.course.algo });
    pill(f, "Algorithms", 44, 138, C.course.algo);
    pill(f, "Open", W - 84, 138, C.warn);
    txt(f, "Algorithms report draft", 44, 170, { style: "Bold", size: 18, w: W - 90 });

    const meta = [["DUE", "Wed, Dec 24"], ["EFFORT", "4h"], ["PRIORITY", "High"], ["SESSIONS", "2"]];
    meta.forEach(([k, v], i) => {
      const x = 24 + (i % 2) * ((W - 60) / 2 + 12);
      const y = 258 + Math.floor(i / 2) * 74;
      const w = (W - 60) / 2;
      card(f, x, y, w, 62, { fill: C.surface, name: "Meta " + k });
      txt(f, k, x + 14, y + 12, { style: "Bold", size: 10, color: C.ink3 });
      txt(f, v, x + 14, y + 30, { style: "Bold", size: 16 });
    });

    txt(f, "Suggested study sessions", 24, 420, { style: "Bold", size: 17 });
    ["Tue 11:30–12:30", "Wed 09:00–10:00"].forEach((s, i) => {
      const y = 452 + i * 64;
      card(f, 24, y, W - 48, 54, { name: "Session" });
      box(f, 24, y, 4, 54, { fill: C.course.algo });
      txt(f, s, 44, y + 10, { style: "Bold", size: 14 });
      txt(f, "Focus block · on-device plan", 44, y + 30, { size: 12, color: C.ink2 });
    });

    button(f, "Mark complete", 24, 700, W - 48, 52, "primary");
    hot(24, 700, W - 48, 52, "tasks", "pushOut", "Mark complete");
    txt(f, "Cadence keeps your data on this device.", 0, 764, { size: 12, color: C.ink3, w: W, align: "CENTER" });
  },

  /* 07 · Focus */
  function focus(f) {
    statusBar(f);
    header(f, "Focus", "Deep work, with breaks built in.");
    box(f, 24, 130, W - 48, 40, { r: 12, fill: C.surface, stroke: C.line, name: "Mode toggle" });
    ["25 min", "50 min", "5 min"].forEach((m, i) => {
      const on = i === 0; const w = (W - 48) / 3;
      if (on) box(f, 24 + i * w + 3, 133, w - 6, 34, { r: 10, fill: C.primary });
      label(f, m, 24 + i * w, 130, w, 40, { style: "Medium", size: 14, color: on ? C.white : C.ink2 });
    });

    const cx = W / 2, cy = 330, R = 120;
    dot(f, cx - R, cy - R, R * 2, { stroke: C.accentSoft, sw: 16, name: "Ring track" });
    const arc = figma.createEllipse();
    arc.x = cx - R; arc.y = cy - R; arc.resize(R * 2, R * 2);
    arc.arcData = { startingAngle: -Math.PI / 2, endingAngle: -Math.PI / 2 + Math.PI * 2 * 0.62, innerRadius: 0.93 };
    arc.fills = [solid(C.accent)];
    arc.name = "Ring progress 62%";
    f.appendChild(arc);
    label(f, "18:42", cx - 90, cy - 30, 180, 44, { style: "Bold", size: 40 });
    label(f, "Focus session", cx - 90, cy + 16, 180, 20, { size: 13, color: C.ink2 });

    button(f, "Pause", 24, 520, (W - 60) / 2, 52, "primary");
    button(f, "Reset", 24 + (W - 60) / 2 + 12, 520, (W - 60) / 2, 52, "outline");

    card(f, 24, 600, W - 48, 90, { fill: C.accentSoft, stroke: C.accent, name: "Break reminder" });
    txt(f, "Break at 10:30", 40, 616, { style: "Bold", size: 14 });
    txt(f, "Quiet hours start at 22:00. Gentle nudges only, no streaks.", 40, 640, { size: 12, color: C.ink2, w: W - 80 });

    bottomNav(f, 3);
  },

  /* 08 · Settings */
  function settings(f) {
    statusBar(f);
    header(f, "Settings", "You are in control of your data.");
    let y = 124;
    const section = (title) => { txt(f, title, 24, y, { style: "Bold", size: 12, color: C.ink3 }); y += 22; };
    const row = (title, sub, on) => {
      card(f, 24, y, W - 48, sub ? 60 : 50, { name: "Setting / " + title });
      txt(f, title, 40, y + (sub ? 10 : 15), { style: "Medium", size: 15 });
      if (sub) txt(f, sub, 40, y + 32, { size: 12, color: C.ink2 });
      if (on !== undefined) switchControl(f, W - 68, y + (sub ? 18 : 13), on);
      y += (sub ? 60 : 50) + 6;
    };

    section("ACCESSIBILITY");
    row("Larger text", null, false);
    row("High contrast", null, false);
    row("Reduce motion", null, true);

    y += 6; section("PRIVACY & DATA");
    row("Keep plan on this device", "Nothing leaves your phone", true);
    row("Export my data", null, undefined);
    row("Delete all data", null, undefined);

    y += 6; section("WELL-BEING");
    row("Quiet hours", "22:00 – 07:00", true);
    row("Gentle nudges", "No streaks or shame mechanics", true);

    y += 6; section("AI TRANSPARENCY");
    row("Why this suggestion?", "See how each plan is made", undefined);

    bottomNav(f, 4);
  },
];

const SCREEN_NAMES = [
  "01 · Onboarding",
  "02 · Dashboard",
  "03 · Schedule",
  "04 · Tasks",
  "05 · Smart Composer",
  "06 · Task Detail",
  "07 · Focus",
  "08 · Settings",
];

/* ---------- main ---------- */
(async function main() {
  await Promise.all([
    figma.loadFontAsync({ family: "Inter", style: "Regular" }),
    figma.loadFontAsync({ family: "Inter", style: "Medium" }),
    figma.loadFontAsync({ family: "Inter", style: "Bold" }),
  ]);

  const page = figma.currentPage;
  const root = figma.createFrame();
  root.name = "Cadence — Student Planner";
  root.fills = [solid("#E9ECF5")];
  root.layoutMode = "NONE";
  root.resize(SCREENS.length * (W + GAP) - GAP + 160, H + 160);
  root.x = figma.viewport.center.x - root.width / 2;
  root.y = figma.viewport.center.y - root.height / 2;
  page.appendChild(root);

  const created = [];
  const SCREEN_FRAMES = {};
  const SCREEN_KEYS = ["onboard", "dashboard", "schedule", "tasks", "composer", "detail", "focus", "settings"];
  SCREENS.forEach((build, i) => {
    const f = figma.createFrame();
    f.name = SCREEN_NAMES[i];
    f.resize(W, H);
    f.x = 80 + i * (W + GAP);
    f.y = 80;
    f.fills = [solid(C.bg)];
    f.cornerRadius = 55; // iPhone 17 display corner
    f.clipsContent = true;
    root.appendChild(f);
    build(f);
    placeHotspots(f);
    created.push(f);
    SCREEN_FRAMES[SCREEN_KEYS[i]] = f;
  });

  /* wire every hotspot to its target screen */
  ALL_HOTS.forEach(({ node, to, kind }) => {
    const target = SCREEN_FRAMES[to];
    if (!target) return;
    node.reactions = [{
      trigger: { type: "ON_CLICK" },
      actions: [{
        type: "NODE",
        destinationId: target.id,
        navigation: "NAVIGATE",
        transition: TRANSITIONS[kind] || TRANSITIONS.smart,
        resetVideoPosition: false,
        resetInteractiveComponents: false,
      }],
    }];
  });

  figma.currentPage.selection = created;
  figma.viewport.scrollAndZoomIntoView(created);
  figma.notify("Cadence: 8 screens created ✦");
  figma.closePlugin();
})().catch((err) => {
  figma.notify("Cadence builder failed: " + err.message, { error: true });
  figma.closePlugin();
});
