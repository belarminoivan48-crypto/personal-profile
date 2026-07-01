/* ===================================================================
   KENT IVAN B. AVILA — PERSONAL PROFILE (v2)
   script.js — all interactivity for the site.

   Sections in this file:
   1. Firebase setup (optional cloud leaderboard, falls back to localStorage)
   2. Theme toggle (dark/light, remembered in localStorage)
   3. Mobile nav + scroll-spy
   4. Hero: typing effect + animated circuit canvas + stat counters
   5. Reveal-on-scroll for [data-reveal] elements
   6. Certification filter buttons
   7. Featured project modal
   8. Back-to-top button
   9. System Diagnostic quiz game + cloud leaderboard
   =================================================================== */

/* -------------------------------------------------------------
   1. FIREBASE SETUP (OPTIONAL)
   -----------------------------------------------------------------
   This site works fully offline with a local leaderboard stored in
   the browser. To turn on the CLOUD leaderboard (shared across every
   visitor), create a free Firebase project and paste your config
   below. See README.md for the exact steps.
   ----------------------------------------------------------------- */
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("YOUR_")
);

let db = null;
let addDocFn = null, collectionFn = null, getDocsFn = null, queryFn = null, orderByFn = null, limitFn = null, serverTimestampFn = null;

async function initFirebase() {
  if (!isFirebaseConfigured) return;
  try {
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
    const firestore = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
    const app = initializeApp(firebaseConfig);
    db = firestore.getFirestore(app);
    addDocFn = firestore.addDoc;
    collectionFn = firestore.collection;
    getDocsFn = firestore.getDocs;
    queryFn = firestore.query;
    orderByFn = firestore.orderBy;
    limitFn = firestore.limit;
    serverTimestampFn = firestore.serverTimestamp;
  } catch (err) {
    console.warn("Firebase could not be loaded — using local leaderboard instead.", err);
    db = null;
  }
}

/* -------------------------------------------------------------
   2. THEME TOGGLE
   ----------------------------------------------------------------- */
function initTheme() {
  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  const saved = localStorage.getItem("kia_theme");
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;

  if (saved) {
    root.setAttribute("data-theme", saved);
  } else if (prefersLight) {
    root.setAttribute("data-theme", "light");
  }

  updateToggleLabel();

  toggle.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("kia_theme", next);
    updateToggleLabel();
  });

  function updateToggleLabel() {
    const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
    toggle.setAttribute("aria-pressed", String(current === "light"));
    toggle.setAttribute("aria-label", current === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }
}

/* -------------------------------------------------------------
   3. MOBILE NAV + SCROLL SPY
   ----------------------------------------------------------------- */
function initNav() {
  const burger = document.getElementById("nav-burger");
  const links = document.getElementById("nav-links");

  burger.addEventListener("click", () => {
    const isOpen = links.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(isOpen));
  });

  links.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      links.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    });
  });

  const sections = document.querySelectorAll("main section[id], .hero[id]");
  const navAnchors = Array.from(links.querySelectorAll("a"));

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navAnchors.forEach((a) => a.classList.remove("is-active"));
        const match = links.querySelector(`a[href="#${entry.target.id}"]`);
        if (match) match.classList.add("is-active");
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );
  sections.forEach((s) => spy.observe(s));
}

/* -------------------------------------------------------------
   4. HERO: TYPING EFFECT + CANVAS + COUNTERS
   ----------------------------------------------------------------- */
function initTypingRole() {
  const el = document.getElementById("role-text");
  const roles = [
    "Computer Science Student",
    "Software Developer",
    "Embedded Systems Enthusiast",
    "Data & ML Explorer"
  ];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) { el.textContent = roles[0]; return; }

  let roleIndex = 0, charIndex = 0, deleting = false;

  function tick() {
    const word = roles[roleIndex];
    if (!deleting) {
      charIndex++;
      el.textContent = word.slice(0, charIndex);
      if (charIndex === word.length) {
        deleting = true;
        setTimeout(tick, 1400);
        return;
      }
    } else {
      charIndex--;
      el.textContent = word.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
      }
    }
    setTimeout(tick, deleting ? 35 : 65);
  }
  tick();
}

function initCircuitCanvas() {
  const canvas = document.getElementById("circuit-canvas");
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width, height, nodes;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = canvas.width = rect.width;
    height = canvas.height = rect.height;
  }

  function makeNodes() {
    const count = Math.min(46, Math.floor((width * height) / 26000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(201,135,75,0.18)";
    ctx.fillStyle = "rgba(95,217,201,0.55)";

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!reduceMotion) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }
      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dx = n.x - m.x, dy = n.y - m.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) {
          ctx.globalAlpha = 1 - dist / 130;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reduceMotion) requestAnimationFrame(draw);
  }

  resize();
  makeNodes();
  draw();
  window.addEventListener("resize", () => { resize(); makeNodes(); if (reduceMotion) draw(); });
}

function initCounters() {
  const counters = document.querySelectorAll(".counter");
  const yearLevelEl = document.getElementById("year-level");

  const enrollYear = 2023;
  const now = new Date();
  const yearLevel = Math.min(4, Math.max(1, now.getFullYear() - enrollYear + 1));
  yearLevelEl.textContent = `Year ${yearLevel}`;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 900;
      const start = performance.now();

      function step(now2) {
        const progress = Math.min(1, (now2 - start) / duration);
        el.textContent = Math.round(progress * target);
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, { threshold: 0.6 });

  counters.forEach((c) => observer.observe(c));
}

/* -------------------------------------------------------------
   5. REVEAL ON SCROLL
   ----------------------------------------------------------------- */
function initReveal() {
  const items = document.querySelectorAll("[data-reveal]");
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  items.forEach((i) => observer.observe(i));
}

/* -------------------------------------------------------------
   6. CERTIFICATION FILTER
   ----------------------------------------------------------------- */
function initCertFilter() {
  const buttons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll("#cert-grid .cert");
  const emptyNote = document.getElementById("cert-empty");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const filter = btn.dataset.filter;
      let visibleCount = 0;

      cards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !show);
        if (show) visibleCount++;
      });
      emptyNote.hidden = visibleCount !== 0;
    });
  });
}

/* -------------------------------------------------------------
   7. PROJECT MODAL
   ----------------------------------------------------------------- */
function initModal() {
  const modal = document.getElementById("project-modal");
  const openBtn = document.getElementById("open-project-modal");

  function open() {
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function close() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  openBtn.addEventListener("click", open);
  modal.querySelectorAll("[data-close-modal]").forEach((el) => el.addEventListener("click", close));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) close();
  });
}

/* -------------------------------------------------------------
   8. BACK TO TOP
   ----------------------------------------------------------------- */
function initBackToTop() {
  const btn = document.getElementById("back-to-top");
  window.addEventListener("scroll", () => {
    btn.classList.toggle("is-visible", window.scrollY > 600);
  });
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* -------------------------------------------------------------
   9. SYSTEM DIAGNOSTIC — quiz game + leaderboard
   ----------------------------------------------------------------- */
const QUIZ_QUESTIONS = [
  { q: "What does CPU stand for?", options: ["Central Processing Unit", "Computer Personal Unit", "Central Program Utility", "Central Processor Undertaking"], answer: 0 },
  { q: "Which language is primarily used to style web pages?", options: ["HTML", "CSS", "SQL", "Python"], answer: 1 },
  { q: "What does HTML stand for?", options: ["HyperText Markup Language", "HighText Machine Language", "HyperTransfer Markup Language", "HyperText Modern Language"], answer: 0 },
  { q: "Which data structure follows First-In-First-Out (FIFO)?", options: ["Stack", "Queue", "Tree", "Graph"], answer: 1 },
  { q: "What does RAM stand for?", options: ["Read Access Memory", "Random Access Memory", "Run Access Memory", "Rapid Access Module"], answer: 1 },
  { q: "What is the binary equivalent of the decimal number 10?", options: ["1100", "1010", "1001", "1110"], answer: 1 },
  { q: "What does SQL stand for?", options: ["Structured Query Language", "Simple Query Logic", "Structured Question Language", "System Query Language"], answer: 0 },
  { q: "Which protocol is used to securely transfer data over the web?", options: ["FTP", "HTTP", "HTTPS", "SMTP"], answer: 2 },
  { q: "What does IoT stand for?", options: ["Internet of Things", "Input/Output Technology", "Integration of Technology", "Internet Operating Terminal"], answer: 0 },
  { q: "Which of these sorting algorithms generally performs best on average?", options: ["Bubble Sort", "Selection Sort", "Quicksort", "They perform equally"], answer: 2 }
];

const LB_KEY = "kia_diagnostic_leaderboard";

function getRank(score, total) {
  const pct = score / total;
  if (pct >= 0.9) return "ROOT ACCESS GRANTED";
  if (pct >= 0.7) return "SYSTEM STABLE";
  if (pct >= 0.5) return "PARTIAL BOOT";
  if (pct >= 0.3) return "KERNEL WARNING";
  return "SYSTEM REBOOT REQUIRED";
}

function initDiagnostic() {
  const body = document.getElementById("terminal-body");
  const state = { index: 0, score: 0, phase: "boot", locked: false };

  renderBoot();

  body.addEventListener("click", (e) => {
    const startBtn = e.target.closest("[data-action='start']");
    if (startBtn) { startQuiz(); return; }

    const optBtn = e.target.closest(".term-option");
    if (optBtn && !state.locked) { selectOption(Number(optBtn.dataset.i)); return; }

    const nextBtn = e.target.closest("[data-action='next']");
    if (nextBtn) { nextQuestion(); return; }

    const restartBtn = e.target.closest("[data-action='restart']");
    if (restartBtn) { state.index = 0; state.score = 0; startQuiz(); return; }

    const saveBtn = e.target.closest("[data-action='save']");
    if (saveBtn) { handleSaveScore(); return; }
  });

  function renderBoot() {
    body.innerHTML = `
      <div class="term-line"><span class="prompt">$</span>./diagnostic.sh --init</div>
      <div class="term-line term-muted">Loading CS/ICT knowledge module... OK</div>
      <div class="term-line term-muted">${QUIZ_QUESTIONS.length} checks queued.</div>
      <div class="term-line" style="margin-top:16px;">
        <button class="term-btn" type="button" data-action="start">[ RUN DIAGNOSTIC ]</button>
      </div>
    `;
  }

  function startQuiz() {
    state.phase = "running";
    state.locked = false;
    renderQuestion();
  }

  function renderQuestion() {
    const q = QUIZ_QUESTIONS[state.index];
    const total = QUIZ_QUESTIONS.length;
    const pct = Math.round((state.index / total) * 100);
    const letters = ["A", "B", "C", "D"];

    body.innerHTML = `
      <div class="term-progress"><div class="term-progress__bar" style="width:${pct}%"></div></div>
      <div class="term-question"><span class="qnum">[Q${state.index + 1}/${total}]</span> ${q.q}</div>
      <div class="term-options">
        ${q.options.map((opt, i) => `
          <button class="term-option" type="button" data-i="${i}">
            <span class="k">${letters[i]}.</span><span>${opt}</span>
          </button>
        `).join("")}
      </div>
      <div class="term-feedback" id="term-feedback"></div>
    `;
  }

  function selectOption(i) {
    state.locked = true;
    const q = QUIZ_QUESTIONS[state.index];
    const buttons = body.querySelectorAll(".term-option");
    const feedback = document.getElementById("term-feedback");

    buttons.forEach((b) => b.disabled = true);
    buttons[i].classList.add(i === q.answer ? "is-correct" : "is-wrong");
    if (i !== q.answer) buttons[q.answer].classList.add("is-correct");

    if (i === q.answer) { state.score++; feedback.textContent = "Correct."; }
    else { feedback.textContent = "Incorrect — correct answer highlighted above."; }

    const isLast = state.index === QUIZ_QUESTIONS.length - 1;
    const btnLabel = isLast ? "[ VIEW REPORT ]" : "[ NEXT ]";
    feedback.insertAdjacentHTML("afterend", `<button class="term-btn" type="button" data-action="next">${btnLabel}</button>`);
  }

  function nextQuestion() {
    state.locked = false;
    if (state.index < QUIZ_QUESTIONS.length - 1) {
      state.index++;
      renderQuestion();
    } else {
      renderReport();
    }
  }

  function renderReport() {
    const total = QUIZ_QUESTIONS.length;
    const rank = getRank(state.score, total);
    body.innerHTML = `
      <div class="term-result">
        <div class="term-line"><span class="prompt">$</span>./diagnostic.sh --report</div>
        <div class="rank">${rank}</div>
        <div class="score-line">Score: ${state.score} / ${total} checks passed</div>
        <div class="term-line term-muted" style="margin-bottom:14px;">Add your name to the leaderboard, or run the check again.</div>
        <div class="term-form">
          <input class="term-input" id="lb-name" type="text" maxlength="24" placeholder="Your name" autocomplete="off">
          <button class="term-btn" type="button" data-action="save">[ SAVE SCORE ]</button>
          <button class="term-btn" type="button" data-action="restart">[ RUN AGAIN ]</button>
        </div>
        <div class="term-feedback" id="save-feedback"></div>
      </div>
    `;
  }

  async function handleSaveScore() {
    const input = document.getElementById("lb-name");
    const feedback = document.getElementById("save-feedback");
    const name = (input.value || "Anonymous").trim().slice(0, 24) || "Anonymous";
    const score = state.score;
    const total = QUIZ_QUESTIONS.length;

    feedback.textContent = "Saving...";
    try {
      await saveScore(name, score, total);
      feedback.textContent = "Saved. Check the leaderboard below.";
      loadLeaderboard();
    } catch (err) {
      console.warn(err);
      feedback.textContent = "Could not save score — please try again.";
    }
  }
}

/* --- leaderboard persistence (Firestore if configured, else localStorage) --- */
function getLocalScores() {
  try { return JSON.parse(localStorage.getItem(LB_KEY)) || []; }
  catch { return []; }
}
function setLocalScores(scores) {
  localStorage.setItem(LB_KEY, JSON.stringify(scores));
}

async function saveScore(name, score, total) {
  if (db) {
    await addDocFn(collectionFn(db, "leaderboard"), {
      name, score, total, createdAt: serverTimestampFn()
    });
    return;
  }
  const scores = getLocalScores();
  scores.push({ name, score, total, createdAt: new Date().toISOString() });
  scores.sort((a, b) => b.score - a.score);
  setLocalScores(scores.slice(0, 20));
}

async function loadLeaderboard() {
  const listEl = document.getElementById("leaderboard-list");
  const statusEl = document.getElementById("leaderboard-status");
  let scores = [];
  let live = false;

  if (db) {
    try {
      const q = queryFn(collectionFn(db, "leaderboard"), orderByFn("score", "desc"), limitFn(8));
      const snap = await getDocsFn(q);
      snap.forEach((doc) => scores.push(doc.data()));
      live = true;
    } catch (err) {
      console.warn("Cloud leaderboard unavailable, showing local scores.", err);
    }
  }

  if (!live) {
    scores = getLocalScores().slice(0, 8);
  }

  statusEl.textContent = live ? "Live · Firebase Firestore" : "Local only · add Firebase config to sync";
  statusEl.classList.toggle("is-live", live);
  statusEl.classList.toggle("is-local", !live);

  listEl.innerHTML = "";
  if (scores.length === 0) {
    const li = document.createElement("li");
    li.className = "leaderboard__empty";
    li.textContent = "No scores yet — be the first to run the diagnostic.";
    listEl.appendChild(li);
    return;
  }

  scores.forEach((s, i) => {
    const li = document.createElement("li");

    const rankEl = document.createElement("span");
    rankEl.className = "rank-num";
    rankEl.textContent = `#${i + 1}`;

    const nameEl = document.createElement("span");
    nameEl.className = "lb-name";
    nameEl.textContent = s.name || "Anonymous"; // textContent avoids any HTML/script injection

    const scoreEl = document.createElement("span");
    scoreEl.className = "lb-score";
    scoreEl.textContent = `${s.score}/${s.total ?? QUIZ_QUESTIONS.length}`;

    const dateEl = document.createElement("span");
    dateEl.className = "lb-date";
    const rawDate = s.createdAt?.toDate ? s.createdAt.toDate() : s.createdAt ? new Date(s.createdAt) : null;
    dateEl.textContent = rawDate ? rawDate.toLocaleDateString() : "";

    li.append(rankEl, nameEl, scoreEl, dateEl);
    listEl.appendChild(li);
  });
}

/* -------------------------------------------------------------
   INIT
   ----------------------------------------------------------------- */
document.getElementById("footer-year").textContent = new Date().getFullYear();

initTheme();
initNav();
initTypingRole();
initCircuitCanvas();
initCounters();
initReveal();
initCertFilter();
initModal();
initBackToTop();
initDiagnostic();

initFirebase().finally(loadLeaderboard);