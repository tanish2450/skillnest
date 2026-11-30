/* =========================================================
   dashboard.js – Student Dashboard
   Shows: welcome + overall progress, statistics, skills,
   goals, roadmap, recommendations, recently borrowed books
   ========================================================= */

(async function () {
  const user = await UI.initLayout({ page: "dashboard", title: "Dashboard" });
  const $ = id => document.getElementById(id);

  // Show spinners while data loads
  ["skills-box", "goals-box", "roadmap-box", "rec-skills-box", "rec-books-box", "borrowed-box"]
    .forEach(id => { $(id).innerHTML = UI.loading(); });

  try {
    // Load everything at the same time (faster than one after another)
    let [skills, goals, myBooks, rec, roadmap, books] = await Promise.all([
      API.getStudentSkills(),
      API.getGoals(),
      API.getMyBooks(),
      API.getRecommendations(),
      API.getRoadmap(),
      API.getBooks()
    ]);
    // First visit: create recommendations automatically
    if (!rec) rec = await API.generateRecommendations();

    const avg = skills.length ? Math.round(skills.reduce((t, s) => t + s.progress, 0) / skills.length) : 0;
    const completedGoals = goals.filter(g => g.status === "completed").length;
    const returned = myBooks.filter(r => r.status === "returned").length;
    const doneSteps = roadmap.steps.filter(s => s.completed).length;
    const roadmapPct = Math.round((doneSteps / roadmap.steps.length) * 100);
    // Prefer a career-style goal (e.g. "Full-Stack Developer") as the headline goal
    const openGoalList = goals.filter(g => g.status !== "completed");
    const mainGoal = openGoalList.find(g => Recommender.detectTrack(g).name !== "Software Engineer") || openGoalList[0];

    // ---- Welcome card ----
    $("welcome").innerHTML = `
      <div class="row between">
        <div>
          <h2 style="font-size:1.4rem">Hello, ${UI.escapeHtml(user.name.split(" ")[0])} 👋</h2>
          <p class="muted" style="margin:0">${UI.escapeHtml(user.department || "")}${user.semester ? " · Semester " + user.semester : ""}</p>
          ${mainGoal ? `<p style="margin:8px 0 0">Current goal: <strong>${UI.escapeHtml(mainGoal.title)}</strong></p>` : ""}
        </div>
        <div style="min-width:240px;flex:0 1 320px">
          <div class="row between small"><span>Overall skill progress</span><strong>${avg}%</strong></div>
          <div style="margin-top:6px">${UI.progressBar(avg, "progress-lg")}</div>
        </div>
      </div>`;

    // ---- Statistics tiles ----
    const stats = [
      { label: "Skills tracked", value: skills.length, icon: "zap" },
      { label: "Average skill progress", value: avg + "%", icon: "chart", cls: "info" },
      { label: "Books borrowed", value: myBooks.length, icon: "book", cls: "accent" },
      { label: "Books returned", value: returned, icon: "repeat", cls: "success" },
      { label: "Goals completed", value: `${completedGoals}/${goals.length}`, icon: "award", cls: "success" },
      { label: "Roadmap progress", value: roadmapPct + "%", icon: "map", cls: "info" }
    ];
    $("stats").innerHTML = stats.map(s => `
      <div class="card stat">
        <div class="stat-icon ${s.cls || ""}">${UI.icon(s.icon)}</div>
        <div><div class="stat-value">${s.value}</div><div class="stat-label">${s.label}</div></div>
      </div>`).join("");

    // ---- Skills ----
    $("skills-box").innerHTML = skills.length
      ? skills.sort((a, b) => b.progress - a.progress).slice(0, 6).map(s => `
          <div class="skill-row">
            <div><strong>${UI.escapeHtml(s.name)}</strong> ${UI.proficiencyBadge(s.proficiency)}</div>
            ${UI.progressBar(s.progress)}
            <div class="pct">${s.progress}%</div>
          </div>`).join("")
      : UI.empty("No skills yet", "Add the skills you know to track progress.", `<a class="btn btn-sm" href="skills.html">Add skills</a>`);

    // ---- Goals ----
    const openGoals = goals.filter(g => g.status !== "completed").slice(0, 3);
    $("goals-box").innerHTML = openGoals.length
      ? openGoals.map(g => {
          const d = UI.daysUntil(g.targetDate);
          return `<div class="list-item">
            <div class="grow">
              <div class="title">${UI.escapeHtml(g.title)}</div>
              <div class="small muted">Target ${UI.formatDate(g.targetDate)} · ${d >= 0 ? d + " days left" : "overdue"}</div>
              <div style="margin-top:6px">${UI.progressBar(g.progress, "accent")}</div>
            </div>
            <strong>${g.progress}%</strong>
          </div>`;
        }).join("")
      : UI.empty("No active goals", "Set a goal to stay focused.", `<a class="btn btn-sm" href="goals.html">Create goal</a>`);

    // ---- Roadmap (compact) ----
    $("roadmap-box").innerHTML = `
      <p class="small muted">${UI.escapeHtml(roadmap.track)} · ${doneSteps} of ${roadmap.steps.length} steps completed</p>
      <div class="mini-roadmap">${roadmap.steps.map((s, i) =>
        `${i ? '<span class="arrow">→</span>' : ""}<span class="step ${s.completed ? "done" : ""}">${s.completed ? "✓ " : ""}${UI.escapeHtml(s.name)}</span>`
      ).join("")}</div>`;

    // ---- Recommended skills ----
    $("rec-skills-box").innerHTML = rec.recommendedSkills.length
      ? rec.recommendedSkills.slice(0, 4).map((s, i) => `
          <div class="list-item">
            <span class="rec-rank">${i + 1}</span>
            <div class="grow"><div class="title">${UI.escapeHtml(s.name)}</div><div class="small muted">${UI.escapeHtml(s.reason)}</div></div>
          </div>`).join("")
      : UI.empty("You're all caught up!", "No new skills to recommend for this goal.");

    // ---- Recommended books ----
    const recBooks = rec.recommendedBooks.map(id => books.find(b => b._id === id)).filter(Boolean);
    $("rec-books-box").innerHTML = recBooks.length
      ? recBooks.slice(0, 4).map(b => `
          <div class="list-item">
            <div class="cover-sm">${UI.coverHtml(b)}</div>
            <div class="grow"><a class="title" href="book.html?id=${b._id}">${UI.escapeHtml(b.title)}</a>
              <div class="small muted">${UI.escapeHtml(b.author)}</div></div>
            ${b.availableCopies > 0 ? '<span class="badge badge-success">Available</span>' : '<span class="badge badge-danger">Out</span>'}
          </div>`).join("")
      : UI.empty("No book suggestions yet", "Try generating new recommendations.", `<a class="btn btn-sm" href="recommendations.html">Recommendations</a>`);

    // ---- Recently borrowed ----
    $("borrowed-box").innerHTML = myBooks.length
      ? myBooks.slice(0, 4).map(r => `
          <div class="list-item">
            <div class="cover-sm">${UI.coverHtml(r.book)}</div>
            <div class="grow"><div class="title">${UI.escapeHtml(r.book.title)}</div>
              <div class="small muted">Borrowed ${UI.formatDate(r.borrowDate)} · Due ${UI.formatDate(r.dueDate)}</div></div>
            ${UI.borrowStatusBadge(r.status)}
          </div>`).join("")
      : UI.empty("No books borrowed yet", "Explore the digital library.", `<a class="btn btn-sm" href="library.html">Browse books</a>`);

    // ---- Goal status chart ----
    Charts.donut($("goal-chart"), [
      { label: "Completed", value: completedGoals, color: "#18794e" },
      { label: "In progress", value: goals.length - completedGoals, color: "#e8a33d" }
    ], `${goals.length ? Math.round((completedGoals / goals.length) * 100) : 0}%`);
  } catch (err) {
    $("content").innerHTML = UI.error(err.message);
  }
})();
