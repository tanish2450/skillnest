/* =========================================================
   ui.js – shared helpers used by every page
   - SVG icons
   - Sidebar + top bar (consistent navigation)
   - Auth guard (redirects if not logged in / wrong role)
   - Toast messages, modal dialogs, confirm dialog
   - Loading / empty / error state markup
   - Small formatting + validation helpers
   ========================================================= */

const UI = (function () {
  // ---------- Icons (Feather-style, drawn with SVG strokes) ----------
  const ICONS = {
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    bookOpen: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    map: '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    chart: '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    repeat: '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    link: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
    award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
    alert: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    arrowLeft: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>'
  };
  function icon(name) {
    return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  }

  // ---------- Navigation menus ----------
  const STUDENT_NAV = [
    { section: "Learn" },
    { href: "dashboard.html", label: "Dashboard", icon: "grid", page: "dashboard" },
    { href: "skills.html", label: "Skill Tracker", icon: "zap", page: "skills" },
    { href: "goals.html", label: "Learning Goals", icon: "target", page: "goals" },
    { href: "roadmap.html", label: "Learning Roadmap", icon: "map", page: "roadmap" },
    { href: "recommendations.html", label: "Recommendations", icon: "star", page: "recommendations" },
    { section: "Library" },
    { href: "library.html", label: "Digital Library", icon: "bookOpen", page: "library" },
    { href: "my-books.html", label: "My Books", icon: "book", page: "my-books" },
    { section: "Account" },
    { href: "profile.html", label: "Profile", icon: "user", page: "profile" }
  ];
  const ADMIN_NAV = [
    { section: "Admin" },
    { href: "admin.html#overview", label: "Dashboard", icon: "grid", page: "admin-overview" },
    { href: "admin.html#users", label: "Manage Users", icon: "users", page: "admin-users" },
    { href: "admin.html#books", label: "Manage Books", icon: "book", page: "admin-books" },
    { href: "admin.html#borrows", label: "Borrowed Books", icon: "repeat", page: "admin-borrows" },
    { href: "admin.html#resources", label: "Learning Resources", icon: "layers", page: "admin-resources" },
    { href: "admin.html#stats", label: "Skill Statistics", icon: "chart", page: "admin-stats" },
    { section: "Library" },
    { href: "library.html", label: "Digital Library", icon: "bookOpen", page: "library" },
    { section: "Account" },
    { href: "profile.html", label: "Profile", icon: "user", page: "profile" }
  ];

  // Pages a logged-in admin may also open (everything else is student-only)
  const ADMIN_ALLOWED = ["admin", "library", "book", "read", "profile"];

  /**
   * Called at the top of every logged-in page.
   * - checks the user is logged in (else -> login.html)
   * - checks the role (student pages vs admin pages)
   * - draws the sidebar and top bar
   * Returns the logged-in user.
   */
  async function initLayout({ page, title, role }) {
    if (!API.isLoggedIn()) {
      location.href = "login.html";
      return new Promise(() => {}); // stop the page script
    }
    let user;
    try {
      user = await API.getProfile();
    } catch (err) {
      // 401 = token expired/invalid -> forget it. Other errors (server down)
      // keep the token so the user is still logged in once the server is back.
      if (err.status === 401) API.logout();
      location.href = "login.html";
      return new Promise(() => {});
    }
    if (role === "admin" && user.role !== "admin") { location.href = "dashboard.html"; return new Promise(() => {}); }
    if (user.role === "admin" && !ADMIN_ALLOWED.includes(page)) { location.href = "admin.html"; return new Promise(() => {}); }

    renderSidebar(user, page);
    renderTopbar(title);
    return user;
  }

  function initials(name) {
    return name.split(" ").filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join("");
  }

  function renderSidebar(user, page) {
    const sidebar = document.getElementById("sidebar");
    const nav = user.role === "admin" ? ADMIN_NAV : STUDENT_NAV;
    const links = nav.map(item => item.section
      ? `<div class="nav-section">${item.section}</div>`
      : `<a class="nav-link" href="${item.href}" data-page="${item.page}">${icon(item.icon)}<span>${item.label}</span></a>`
    ).join("");

    sidebar.innerHTML = `
      <a class="brand" href="${user.role === "admin" ? "admin.html" : "dashboard.html"}">
        <span class="brand-logo">S</span> SkillNest
      </a>
      <nav aria-label="Main navigation">${links}</nav>
      <div class="sidebar-footer">
        <div class="sidebar-user">
          <div class="avatar">${escapeHtml(initials(user.name))}</div>
          <div><div class="name">${escapeHtml(user.name)}</div><div class="role">${user.role}</div></div>
        </div>
        <button class="nav-link logout" id="logout-btn" type="button">${icon("logout")}<span>Log out</span></button>
      </div>`;

    setActiveNav(page);
    document.getElementById("logout-btn").addEventListener("click", () => {
      API.logout();
      location.href = "login.html";
    });

    // Mobile: backdrop closes the menu
    const backdrop = document.querySelector(".sidebar-backdrop");
    if (backdrop) backdrop.addEventListener("click", closeSidebar);
  }

  // Highlight the current page in the sidebar
  function setActiveNav(page) {
    document.querySelectorAll(".nav-link[data-page]").forEach(a => {
      const active = a.dataset.page === page;
      a.classList.toggle("active", active);
      if (active) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      a.addEventListener("click", closeSidebar);
    });
  }

  function renderTopbar(title) {
    const topbar = document.getElementById("topbar");
    topbar.innerHTML = `
      <button class="btn btn-ghost btn-icon menu-btn" id="menu-btn" type="button" aria-label="Open menu">${icon("menu")}</button>
      <h1 id="page-title">${escapeHtml(title)}</h1>
      <div class="spacer"></div>
      <span class="small muted" id="today">${new Date().toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>`;
    document.getElementById("menu-btn").addEventListener("click", () => {
      document.getElementById("sidebar").classList.add("open");
      document.querySelector(".sidebar-backdrop").classList.add("show");
    });
  }
  function closeSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    const b = document.querySelector(".sidebar-backdrop");
    if (b) b.classList.remove("show");
  }

  // ---------- Toast messages ----------
  function toast(message, type = "info") {
    let root = document.getElementById("toast-root");
    if (!root) {
      root = document.createElement("div");
      root.id = "toast-root";
      root.setAttribute("aria-live", "polite");
      document.body.appendChild(root);
    }
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    root.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }

  // ---------- Modal dialog ----------
  // Usage: const m = UI.modal({ title, body: "<form>..", onSubmit: async (form) => {...} })
  function modal({ title, body, submitText = "Save", danger = false, onSubmit }) {
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <form novalidate>
          <div class="modal-header">
            <h2 id="modal-title">${escapeHtml(title)}</h2>
            <button type="button" class="btn btn-ghost btn-icon" data-close aria-label="Close">${icon("x")}</button>
          </div>
          <div class="modal-body">
            <div class="alert alert-error hidden" data-error></div>
            ${body}
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline" data-close>Cancel</button>
            <button type="submit" class="btn ${danger ? "btn-danger" : ""}">${escapeHtml(submitText)}</button>
          </div>
        </form>
      </div>`;
    document.body.appendChild(backdrop);
    const form = backdrop.querySelector("form");
    const errorBox = backdrop.querySelector("[data-error]");
    const submitBtn = form.querySelector('button[type="submit"]');

    function close() {
      backdrop.remove();
      document.removeEventListener("keydown", onKey);
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
    backdrop.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", close));
    backdrop.addEventListener("click", e => { if (e.target === backdrop) close(); });

    form.addEventListener("submit", async e => {
      e.preventDefault();
      errorBox.classList.add("hidden");
      submitBtn.disabled = true;
      const originalText = submitBtn.textContent;
      submitBtn.textContent = "Please wait…";
      try {
        await onSubmit(form);
        close();
      } catch (err) {
        // Errors from validation or the API are shown inside the modal
        errorBox.textContent = err.message;
        errorBox.classList.remove("hidden");
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });

    const first = form.querySelector("input, select, textarea");
    (first || submitBtn).focus();
    return { close, form };
  }

  // Yes/No confirmation built on top of modal()
  function confirmDialog(title, message, confirmText = "Delete") {
    return new Promise(resolve => {
      let confirmed = false;
      const m = modal({
        title, submitText: confirmText, danger: true,
        body: `<p>${escapeHtml(message)}</p>`,
        onSubmit: async () => { confirmed = true; resolve(true); }
      });
      // resolve(false) if the dialog is closed any other way
      const observer = new MutationObserver(() => {
        if (!document.body.contains(m.form)) { observer.disconnect(); if (!confirmed) resolve(false); }
      });
      observer.observe(document.body, { childList: true });
    });
  }

  // ---------- Loading / empty / error states ----------
  function loading(text = "Loading…") {
    return `<div class="state" role="status"><div class="spinner"></div>${escapeHtml(text)}</div>`;
  }
  function empty(title, text = "", actionHtml = "") {
    return `<div class="state">${icon("inbox")}<div class="title">${escapeHtml(title)}</div>
      <div class="small">${escapeHtml(text)}</div>${actionHtml ? `<div style="margin-top:12px">${actionHtml}</div>` : ""}</div>`;
  }
  function error(message) {
    return `<div class="state error" role="alert">${icon("alert")}<div class="title">Something went wrong</div>
      <div class="small">${escapeHtml(message)}</div></div>`;
  }

  // ---------- Formatting helpers ----------
  // Always escape user-entered text before putting it into innerHTML (prevents XSS)
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function formatDate(iso) {
    if (!iso) return "—";
    return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }
  // yyyy-mm-dd for <input type="date">
  function toInputDate(iso) {
    const d = iso ? new Date(iso) : new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  function daysUntil(iso) {
    return Math.ceil((new Date(iso) - new Date()) / 86400000);
  }
  function progressBar(value, variant = "") {
    const v = Math.max(0, Math.min(100, Number(value) || 0));
    return `<div class="progress ${variant}" role="progressbar" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100"><span style="width:${v}%"></span></div>`;
  }
  function proficiencyBadge(level) {
    const cls = { Beginner: "badge-warning", Intermediate: "badge-info", Advanced: "badge-success" }[level] || "";
    return `<span class="badge ${cls}">${escapeHtml(level)}</span>`;
  }
  function borrowStatusBadge(status) {
    const cls = { borrowed: "badge-primary", returned: "badge-success", overdue: "badge-danger" }[status] || "";
    return `<span class="badge ${cls}">${escapeHtml(status)}</span>`;
  }

  // Book cover: real image if provided, otherwise a generated colored cover
  const COVER_COLORS = ["#3451b2", "#18794e", "#a35c00", "#7c3aed", "#0b6aa8", "#c4302b", "#1d2a4d", "#0f766e"];
  function coverHtml(book, extraClass = "") {
    if (book.image) {
      return `<div class="cover ${extraClass}"><img src="${escapeHtml(book.image)}" alt="Cover of ${escapeHtml(book.title)}" loading="lazy"
        onerror="this.parentNode.innerHTML='';this.remove()"></div>`;
    }
    let hash = 0;
    for (const ch of book.title || "") hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    const color = COVER_COLORS[hash % COVER_COLORS.length];
    return `<div class="cover ${extraClass}" aria-hidden="true"><div class="cover-gen" style="background:linear-gradient(160deg, ${color}, #1d2a4d)">
      <span class="t">${escapeHtml(book.title)}</span><span class="a">${escapeHtml(book.author || "")}</span></div></div>`;
  }

  // ---------- Form validation helper ----------
  // rules: { fieldName: value => "error message" or "" }
  // Shows messages under each field and returns true if everything is valid.
  function validateForm(form, rules) {
    let ok = true;
    Object.entries(rules).forEach(([name, rule]) => {
      const field = form.elements[name];
      if (!field) return;
      const message = rule(field.value.trim(), form);
      field.classList.toggle("invalid", !!message);
      field.setAttribute("aria-invalid", message ? "true" : "false");
      let box = field.parentNode.querySelector(".field-error");
      if (!box) {
        box = document.createElement("div");
        box.className = "field-error";
        field.parentNode.appendChild(box);
      }
      box.textContent = message || "";
      if (message) ok = false;
    });
    return ok;
  }
  // Read all fields of a form into a plain object: { name: value, ... }
  function formData(form) {
    return Object.fromEntries(new FormData(form).entries());
  }
  // Validate, and throw (so the modal shows a message) if something is wrong
  function assertValid(form, fieldRules) {
    if (!validateForm(form, fieldRules)) throw new Error("Please fix the highlighted fields.");
  }

  const rules = {
    required: label => v => (v ? "" : `${label} is required.`),
    email: v => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Enter a valid email address."),
    minLen: (label, n) => v => (v.length >= n ? "" : `${label} must be at least ${n} characters.`),
    percent: v => (v !== "" && Number(v) >= 0 && Number(v) <= 100 ? "" : "Enter a number from 0 to 100.")
  };

  return {
    icon, initLayout, setActiveNav, toast, modal, confirmDialog,
    loading, empty, error, escapeHtml, formatDate, toInputDate, daysUntil,
    progressBar, proficiencyBadge, borrowStatusBadge, coverHtml, validateForm, assertValid, formData, rules, initials
  };
})();
