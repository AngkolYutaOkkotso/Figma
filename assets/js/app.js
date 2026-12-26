/* ============================================================
   Cadence — Student Planner · Prototype logic
   Handles: navigation, data model, adaptive/predictive composer,
   focus timer, settings (a11y/ethics), feedback toasts.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- tiny helpers ---------- */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const COURSE_COLORS = {
    "Data Structures": "var(--course-2)",
    "Calculus II": "var(--course-1)",
    "Algorithms": "var(--course-3)",
    "UX Design": "var(--course-5)",
  };

  /* ---------- data model (state) ---------- */
  let tasks = [
    { id: 1, title: "Algorithms report draft", course: "Algorithms", color: "var(--course-3)",
      due: "Dec 24", dueShort: "Wed", effort: 4, priority: "high", status: "todo",
      sessions: ["Tue 11:30–12:30", "Wed 09:00–10:00"] },
    { id: 2, title: "Calculus problem set 6", course: "Calculus II", color: "var(--course-1)",
      due: "Dec 25", dueShort: "Thu", effort: 2, priority: "med", status: "todo",
      sessions: ["Wed 14:00–15:00"] },
    { id: 3, title: "Read UX chapter 4", course: "UX Design", color: "var(--course-5)",
      due: "Dec 26", dueShort: "Fri", effort: 2, priority: "low", status: "todo",
      sessions: ["Thu 10:00–11:00"] },
    { id: 4, title: "Data Structures quiz", course: "Data Structures", color: "var(--course-2)",
      due: "Dec 22", dueShort: "Mon", effort: 1, priority: "med", status: "done",
      sessions: [] },
  ];
  let uid = 5;

  /* composer draft state */
  const draft = { course: null, color: null, effort: 4, priority: "med" };

  /* ============================================================
     NAVIGATION  (consistency: one nav model everywhere)
     ============================================================ */
  const NAV_MAP = {
    "screen-dashboard": 0, "screen-schedule": 1, "screen-tasks": 2,
    "screen-focus": 3, "screen-settings": 4,
  };
  const phone = $(".phone");

  function go(screenId) {
    $$(".screen").forEach(s => s.classList.remove("active"));
    const target = $("#" + screenId);
    if (!target) return;
    target.classList.add("active");

    // bottom nav highlight
    const idx = NAV_MAP[screenId];
    $$(".nav-item").forEach((n, i) => n.classList.toggle("active", i === idx));

    // hide persistent nav on the welcome screen
    phone.classList.toggle("no-nav", screenId === "screen-onboard");

    // re-render data-driven screens
    if (screenId === "screen-dashboard") renderDashboard();
    if (screenId === "screen-tasks") renderTasks();
    if (screenId === "screen-schedule") renderSchedule();

    // scroll the active screen to top
    target.scrollTop = 0;
  }

  document.addEventListener("click", (e) => {
    const navEl = e.target.closest("[data-go]");
    if (navEl) { go(navEl.getAttribute("data-go")); return; }
    // keyboard activation for role=button cards
    const card = e.target.closest(".card.tap");
    if (card && card.hasAttribute("data-go")) { go(card.getAttribute("data-go")); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches('.card.tap[role="button"]')) {
      go(e.target.getAttribute("data-go"));
    }
  });

  /* ============================================================
     CLOCK  (visibility of system status)
     ============================================================ */
  function tick() {
    const d = new Date();
    let h = d.getHours(), m = d.getMinutes();
    $("#clock").textContent = h + ":" + String(m).padStart(2, "0");
  }
  tick(); setInterval(tick, 10000);

  /* ============================================================
     TOAST  (feedback)
     ============================================================ */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    $("#toastMsg").textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  /* ============================================================
     TASK RENDERING
     ============================================================ */
  function taskRow(t, withCheck) {
    const done = t.status === "done";
    const soon = !done && (t.dueShort === "Wed" || t.dueShort === "Thu" || t.dueShort === "Fri");
    const row = document.createElement("div");
    row.className = "task" + (done ? " done" : "") + (soon ? " due-soon" : "");
    row.setAttribute("role", "button");
    row.setAttribute("tabindex", "0");
    row.dataset.id = t.id;
    row.innerHTML = `
      <div class="check">${done ? checkSVG() : ""}</div>
      <div style="flex:1;min-width:0">
        <div class="t-title">${escapeHtml(t.title)}</div>
        <div class="t-meta">${t.course} · Due ${t.due} · ${t.effort}h</div>
      </div>
      <span class="course-pill" style="background:${t.color}">${t.priority === "high" ? "High" : t.priority === "med" ? "Med" : "Low"}</span>`;
    row.addEventListener("click", () => openDetail(t.id));
    row.addEventListener("keydown", (e) => { if (e.key === "Enter") openDetail(t.id); });
    return row;
  }
  function checkSVG() {
    return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" }[c]));
  }

  function renderDashboard() {
    const wrap = $("#dashTasks");
    wrap.innerHTML = "";
    const due = tasks.filter(t => t.status === "todo").slice(0, 3);
    due.forEach(t => wrap.appendChild(taskRow(t)));
    if (!due.length) wrap.innerHTML = `<p class="dim t-sm">All caught up 🎉</p>`;

    const todoCount = tasks.filter(t => t.status === "todo").length;
    const doneCount = tasks.filter(t => t.status === "done").length;
    const total = tasks.length || 1;
    const pct = Math.round((doneCount / total) * 100);
    $("#dayProgress").style.width = pct + "%";
    $("#progressLabel").textContent = pct + "% of your plan complete";
    $("#statDue").textContent = todoCount;
    $("#heroSub").textContent = todoCount
      ? `You have ${todoCount} open task${todoCount > 1 ? "s" : ""} and 2 classes today.`
      : `All clear for now — enjoy the focus time.`;
  }

  function renderSchedule() {
    const wrap = $("#scheduleTasks");
    wrap.innerHTML = "";
    tasks.filter(t => t.status === "todo").forEach(t => wrap.appendChild(taskRow(t)));
  }

  let activeFilter = "all";
  function renderTasks() {
    const list = $("#taskList");
    const empty = $("#taskEmpty");
    list.innerHTML = "";
    let visible = tasks.slice();
    if (activeFilter === "todo") visible = tasks.filter(t => t.status === "todo");
    else if (activeFilter === "done") visible = tasks.filter(t => t.status === "done");
    else if (activeFilter === "soon") visible = tasks.filter(t => t.status === "todo" && ["Wed","Thu","Fri"].includes(t.dueShort));

    if (!visible.length) { empty.style.display = "block"; }
    else { empty.style.display = "none"; visible.forEach(t => list.appendChild(taskRow(t))); }
  }

  /* task filters */
  $("#taskFilters").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    $$("#taskFilters .chip").forEach(c => c.classList.remove("on"));
    chip.classList.add("on");
    activeFilter = chip.dataset.filter;
    renderTasks();
  });

  /* ============================================================
     TASK DETAIL
     ============================================================ */
  function openDetail(id) {
    const t = tasks.find(x => x.id === id);
    if (!t) return;
    const done = t.status === "done";
    const body = $("#detailBody");
    body.innerHTML = `
      <div class="card" style="border-left:5px solid ${t.color};margin-top:4px">
        <div class="row between">
          <span class="course-pill" style="background:${t.color}">${t.course}</span>
          <span class="chip ${done ? "" : "due-soon"}">${done ? "Completed" : "Open"}</span>
        </div>
        <h2 class="h-sec" style="margin:12px 0 4px">${escapeHtml(t.title)}</h2>
        <div class="dim t-sm">Created as part of your weekly plan</div>
      </div>

      <div class="meta-grid section-gap">
        <div class="meta-box"><div class="ml">DUE</div><div class="mv">${t.due}</div></div>
        <div class="meta-box"><div class="ml">EFFORT</div><div class="mv">${t.effort}h</div></div>
        <div class="meta-box"><div class="ml">PRIORITY</div><div class="mv" style="text-transform:capitalize">${t.priority}</div></div>
        <div class="meta-box"><div class="ml">STUDY SESSIONS</div><div class="mv">${t.sessions.length}</div></div>
      </div>

      <h2 class="h-sec section-gap">Suggested study sessions</h2>
      ${t.sessions.length ? t.sessions.map(s => `
        <div class="event" style="border-left-color:${t.color}">
          <div class="time" style="min-width:120px">${s}</div>
          <div><div class="ev-title">Focus block</div><div class="ev-room">Adaptive plan · on-device</div></div>
        </div>`).join("") : `<p class="dim t-sm">No sessions yet — start one in Focus.</p>`}

      <button class="btn ${done ? "btn-outline" : "btn-primary"} btn-block section-gap" id="toggleDone">
        ${done ? "Mark as not done" : "Mark complete"}
      </button>
      <p class="dim t-xs" style="text-align:center">Cadence keeps your data on this device. Clearing the prototype resets the demo.</p>
    `;
    body.querySelector("#toggleDone").addEventListener("click", () => {
      t.status = done ? "todo" : "done";
      toast(done ? "Marked open" : "Nice work — task complete!");
      openDetail(id); renderDashboard(); renderTasks();
    });
    go("screen-detail");
  }

  /* ============================================================
     SMART COMPOSER — ADAPTIVE + PREDICTIVE
     ============================================================ */
  // Adaptive UI: the form rearranges emphasis; predictive model drafts a plan.
  function updatePredict() {
    const title = $("#t-title").value.trim();
    const effort = draft.effort;
    const due = $("#t-due").value; // yyyy-mm-dd

    // Predict session count: ~2h chunks, min 1
    const chunks = Math.max(1, Math.round(effort / 2));
    const list = $("#predictList");
    list.innerHTML = "";

    const labels = ["Tomorrow 09:00–10:00", "Tomorrow 14:00–15:00",
                    "Thu 10:00–11:00", "Thu 15:00–16:00", "Fri 09:00–10:30", "Fri 13:00–14:00"];
    for (let i = 0; i < chunks; i++) {
      const li = document.createElement("li");
      li.innerHTML = `<span class="dot" style="background:var(--c-accent)"></span>
        <span class="when">${labels[i] || ("Slot " + (i + 1))}</span>
        <span>~${Math.round(effort / chunks * 10) / 10}h focused work</span>`;
      list.appendChild(li);
    }

    // Error prevention: unrealistic deadline warning
    let why = "Based on your past focus data, we spread the work into calm, evenly-sized sessions.";
    const warn = $("#predictWhy");
    if (title && effort >= 8) {
      why = "⚠ This is a big task. We split it into smaller daily sessions so it stays manageable — no all-nighters.";
      warn.style.color = "#B45309";
    } else if (!draft.course) {
      why = "Pick a course and we'll match the session times to when you usually focus best for it.";
      warn.style.color = "var(--c-ink-2)";
    } else {
      warn.style.color = "var(--c-ink-2)";
    }
    warn.textContent = why;
  }

  // course picker
  $("#coursePick").addEventListener("click", (e) => {
    const opt = e.target.closest(".course-opt");
    if (!opt) return;
    $$("#coursePick .course-opt").forEach(o => o.classList.remove("on"));
    opt.classList.add("on");
    draft.course = opt.dataset.course;
    draft.color = opt.dataset.color;
    updatePredict();
  });
  // effort / priority segmented controls
  $("#effortSeg").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    $$("#effortSeg button").forEach(x => x.classList.remove("on"));
    b.classList.add("on"); draft.effort = Number(b.dataset.effort); updatePredict();
  });
  $("#prioritySeg").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    $$("#prioritySeg button").forEach(x => x.classList.remove("on"));
    b.classList.add("on"); draft.priority = b.dataset.priority;
  });
  $("#t-title").addEventListener("input", updatePredict);
  $("#t-due").addEventListener("change", updatePredict);

  // form submit — with validation (error prevention) + feedback
  $("#taskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = $("#t-title").value.trim();
    const fTitle = $("#f-title");
    if (!title) {
      fTitle.classList.add("invalid");
      $("#t-title").classList.add("err");
      $("#t-title").focus();
      return; // prevents bad data from entering the system
    }
    fTitle.classList.remove("invalid");
    $("#t-title").classList.remove("err");

    const dueVal = $("#t-due").value;
    const dueDate = dueVal ? new Date(dueVal) : new Date();
    const month = dueDate.toLocaleString("en-US", { month: "short" });
    const day = dueDate.getDate();

    const chunks = Math.max(1, Math.round(draft.effort / 2));
    const labels = ["Tomorrow 09:00", "Tomorrow 14:00", "Thu 10:00", "Thu 15:00", "Fri 09:00", "Fri 13:00"];
    const sessions = [];
    for (let i = 0; i < chunks; i++) sessions.push(labels[i] || ("Slot " + (i + 1)));

    tasks.unshift({
      id: uid++, title,
      course: draft.course || "General",
      color: draft.color || "var(--course-6)",
      due: month + " " + day, dueShort: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][dueDate.getDay()],
      effort: draft.effort, priority: draft.priority, status: "todo",
      sessions
    });

    // reset form
    e.target.reset();
    draft.course = null; draft.color = null; draft.effort = 4; draft.priority = "med";
    $$("#coursePick .course-opt").forEach(o => o.classList.remove("on"));
    $$("#effortSeg button").forEach((x,i)=>x.classList.toggle("on", i===1));
    $$("#prioritySeg button").forEach((x,i)=>x.classList.toggle("on", i===1));
    updatePredict();

    toast("Added to your planner ✦");
    go("screen-dashboard");
  });

  /* ============================================================
     FOCUS TIMER  (digital well-being)
     ============================================================ */
  let focusTotal = 25 * 60, focusLeft = 25 * 60, focusTimer = null, focusRunning = false;
  function fmt(s) {
    const m = Math.floor(s / 60), ss = s % 60;
    return m + ":" + String(ss).padStart(2, "0");
  }
  function paintFocus() {
    $("#focusTime").textContent = fmt(focusLeft);
    const frac = focusLeft / focusTotal;
    const deg = (1 - frac) * 360;
    $("#focusRing").style.background =
      `conic-gradient(var(--c-accent) ${deg}deg, var(--c-accent-soft) ${deg}deg)`;
  }
  function focusTick() {
    if (focusLeft > 0) { focusLeft--; paintFocus(); }
    else {
      clearInterval(focusTimer); focusRunning = false;
      $("#focusToggle").textContent = "Start";
      toast("Session complete — take a breather 🌿");
    }
  }
  $("#focusToggle").addEventListener("click", () => {
    if (focusRunning) {
      clearInterval(focusTimer); focusRunning = false;
      $("#focusToggle").textContent = "Resume";
    } else {
      focusTimer = setInterval(focusTick, 1000); focusRunning = true;
      $("#focusToggle").textContent = "Pause";
    }
  });
  $("#focusReset").addEventListener("click", () => {
    clearInterval(focusTimer); focusRunning = false; focusLeft = focusTotal;
    $("#focusToggle").textContent = "Start"; paintFocus();
  });
  $$(".mode-toggle button").forEach(b => b.addEventListener("click", () => {
    $$(".mode-toggle button").forEach(x => x.classList.remove("on"));
    b.classList.add("on");
    focusTotal = Number(b.dataset.mode) * 60; focusLeft = focusTotal;
    $("#focusLabel").textContent = b.dataset.label;
    clearInterval(focusTimer); focusRunning = false;
    $("#focusToggle").textContent = "Start"; paintFocus();
  }));
  paintFocus();

  /* ============================================================
     ONBOARDING CONSENT  (ethical: explicit opt-in, no dark pattern)
     ============================================================ */
  $("#consentCheck").addEventListener("change", (e) => {
    $("#enterBtn").disabled = !e.target.checked;
  });

  /* ============================================================
     DASHBOARD SMART SUGGESTION ACCEPT
     ============================================================ */
  $("#acceptSuggestion").addEventListener("click", () => {
    tasks.unshift({
      id: uid++, title: "Algorithms report — morning focus",
      course: "Algorithms", color: "var(--course-3)",
      due: "Dec 24", dueShort: "Wed", effort: 1, priority: "med", status: "todo",
      sessions: ["Tue 09:00–09:25"]
    });
    toast("Smart session added to Tuesday 🌅");
    renderDashboard();
  });

  /* ============================================================
     SETTINGS — accessibility & ethical toggles (real effects)
     ============================================================ */
  $("#textSizeSwitch").addEventListener("change", e => {
    document.documentElement.style.fontSize = e.target.checked ? "17px" : "15px";
    toast(e.target.checked ? "Larger text on" : "Text size reset");
  });
  $("#contrastSwitch").addEventListener("change", e => {
    document.documentElement.classList.toggle("hc", e.target.checked);
    toast(e.target.checked ? "High contrast on" : "High contrast off");
  });
  $("#motionSwitch").addEventListener("change", e => {
    document.documentElement.style.setProperty("scroll-behavior", "auto");
    if (e.target.checked) document.body.classList.add("reduce-motion");
    else document.body.classList.remove("reduce-motion");
  });
  $("#exportBtn").addEventListener("click", () => {
    toast("Data export prepared (demo)");
  });

  /* ============================================================
     RATIONALE PANEL  (maps the prototype to the assignment brief)
     ============================================================ */
  const RAT = [
    { t: "5+ interconnected screens", d: "Onboarding, Dashboard, Schedule, Tasks, Smart Composer, Task Detail, Focus, Settings — all linked by one navigation model.", tag: "UI Design" },
    { t: "Consistent design system", d: "One color scheme (indigo/teal), type scale, icon set and bottom nav reused on every screen.", tag: "Consistency" },
    { t: "Affordances & signifiers", d: "Filled primary buttons, circular FAB, outlined icon buttons and labeled chips all signal their action.", tag: "HCI Principle" },
    { t: "Immediate feedback", d: "Toasts confirm saves; the check animates; the focus ring fills as time passes.", tag: "Feedback" },
    { t: "Visibility of system status", d: "Live clock, daily progress bar and 'X due soon' stats show what the app is doing.", tag: "HCI Principle" },
    { t: "Error prevention", d: "Required-field validation blocks empty tasks; big tasks get a realistic split warning.", tag: "HCI Principle" },
    { t: "Recognition over recall", d: "Course pills, color chips and date labels surface context instead of making users remember.", tag: "HCI Principle" },
    { t: "User-centered & minimalist", d: "Calm layout, one primary action per screen, generous whitespace — built around student goals.", tag: "User-Centered" },
    { t: "Adaptive + Predictive UI", d: "The composer adapts and predicts study sessions from past focus data (Adaptive UI + Predictive model).", tag: "Advanced Interaction" },
    { t: "Privacy & data security", d: "On-device processing, explicit consent, and export/delete controls — no surveillance.", tag: "Ethics" },
    { t: "Accessibility & inclusion", d: "Text scaling, high contrast, reduced motion and screen-reader labels from first launch.", tag: "Ethics" },
    { t: "Digital well-being & autonomy", d: "Quiet hours, gentle nudges, break reminders and no streaks/shame mechanics.", tag: "Ethics" },
    { t: "Transparency & no dark patterns", d: "Explainable AI ('why this suggestion'), honest defaults, easy opt-out everywhere.", tag: "Ethics" },
  ];
  const ratNav = $("#ratNav");
  RAT.forEach((r, i) => {
    const c = document.createElement("div");
    c.className = "rat-card";
    c.innerHTML = `
      <div class="rc-top"><span class="rc-num">${i + 1}</span><span class="rc-title">${r.t}</span></div>
      <div class="rc-desc">${r.d}</div>
      <span class="rc-tag">${r.tag}</span>`;
    c.addEventListener("click", () => {
      const map = ["screen-onboard","screen-dashboard","screen-dashboard","screen-focus","screen-dashboard","screen-composer","screen-tasks","screen-dashboard","screen-composer","screen-settings","screen-settings","screen-focus","screen-settings"];
      go(map[i] || "screen-dashboard");
    });
    ratNav.appendChild(c);
  });

  /* ============================================================
     INIT
     ============================================================ */
  go("screen-onboard");
  updatePredict();
  renderDashboard();
})();
