/* =========================================================
   recommendations.js – AI Recommendations page
   Shows recommended skills, books, resources and a roadmap.
   ========================================================= */

(async function () {
  await UI.initLayout({ page: "recommendations", title: "Recommendations" });
  const $ = id => document.getElementById(id);
  let books = [], resources = [], mySkills = [];

  // Fill the dropdown: the student's goals + every career track
  async function loadOptions() {
    const goals = await API.getGoals();
    const goalOptions = goals.filter(g => g.status !== "completed")
      .map(g => `<option value="goal:${g._id}">Goal: ${UI.escapeHtml(g.title)}</option>`).join("");
    const trackOptions = Recommender.TRACKS
      .map(t => `<option value="track:${UI.escapeHtml(t.name)}">Explore: ${UI.escapeHtml(t.name)}</option>`).join("");
    $("goal-select").innerHTML = `<option value="">Auto (use my current goal)</option>
      ${goalOptions ? `<optgroup label="My goals">${goalOptions}</optgroup>` : ""}
      <optgroup label="Career tracks">${trackOptions}</optgroup>`;
  }

  async function load() {
    $("rec-box").innerHTML = UI.loading("Loading recommendations…");
    try {
      await loadOptions();
      [books, resources, mySkills] = await Promise.all([API.getBooks(), API.getResources(), API.getStudentSkills()]);
      const rec = await API.getRecommendations();
      if (rec) render(rec);
      else $("rec-box").innerHTML = `<div class="card">${UI.empty("No recommendations yet",
        "Click “Generate” to analyse your skills and goal.")}</div>`;
    } catch (err) {
      $("rec-box").innerHTML = UI.error(err.message);
    }
  }

  function render(rec) {
    const recBooks = rec.recommendedBooks.map(id => books.find(b => b._id === id)).filter(Boolean);
    const recResources = rec.resources.map(id => resources.find(r => r._id === id)).filter(Boolean);
    const have = new Set(mySkills.map(s => s.name.toLowerCase()));

    $("rec-box").innerHTML = `
      <section class="card" style="margin-bottom:18px">
        <div class="row between">
          <div>
            <span class="badge badge-primary">${UI.escapeHtml(rec.track)}</span>
            ${rec.goalTitle ? `<span class="small muted"> for goal “${UI.escapeHtml(rec.goalTitle)}”</span>` : ""}
          </div>
          <span class="small muted">Generated ${UI.formatDate(rec.createdAt)} · ${rec.source === "ai" ? "AI model" : "Rule-based engine"}</span>
        </div>
        <p style="margin:12px 0 0">${UI.escapeHtml(rec.summary)}</p>
      </section>

      <div class="grid grid-2" style="margin-bottom:18px">
        <section class="card">
          <h2>Recommended skills</h2>
          <div class="stack">${rec.recommendedSkills.length ? rec.recommendedSkills.map((s, i) => `
            <div class="rec-skill">
              <span class="rec-rank">${i + 1}</span>
              <div style="flex:1">
                <strong>${UI.escapeHtml(s.name)}</strong>
                <div class="small muted">${UI.escapeHtml(s.reason)}</div>
              </div>
              ${have.has(s.name.toLowerCase())
                ? '<a class="btn btn-sm btn-ghost" href="skills.html">Update</a>'
                : `<button class="btn btn-sm btn-outline" data-add-skill="${UI.escapeHtml(s.name)}">+ Track</button>`}
            </div>`).join("") : UI.empty("Nothing to add!", "You already cover every core skill for this track.")}
          </div>
        </section>

        <section class="card">
          <h2>Suggested learning resources</h2>
          ${recResources.length ? recResources.map(r => `
            <div class="list-item">
              <div class="stat-icon info" style="width:36px;height:36px">${UI.icon("link")}</div>
              <div class="grow">
                <a class="title" href="${UI.escapeHtml(r.url)}" target="_blank" rel="noopener">${UI.escapeHtml(r.title)}</a>
                <div class="small muted">${UI.escapeHtml(r.skill)} · ${UI.escapeHtml(r.type)}</div>
              </div>
            </div>`).join("") : UI.empty("No resources for these skills yet", "Ask your librarian to add some.")}
        </section>
      </div>

      <section class="card" style="margin-bottom:18px">
        <h2>Recommended books</h2>
        ${recBooks.length ? `<div class="book-grid">${recBooks.map(b => `
          <a class="card book-card" href="book.html?id=${b._id}">
            ${UI.coverHtml(b)}
            <div class="title">${UI.escapeHtml(b.title)}</div>
            <div class="author">${UI.escapeHtml(b.author)}</div>
            <div class="meta">${b.availableCopies > 0
              ? '<span class="badge badge-success">Available</span>'
              : '<span class="badge badge-danger">Unavailable</span>'}</div>
          </a>`).join("")}</div>`
          : UI.empty("No matching books found", "Browse the full library instead.", '<a class="btn btn-sm" href="library.html">Open library</a>')}
      </section>

      <section class="card">
        <div class="card-header">
          <h2>Basic learning roadmap</h2>
          <button class="btn btn-sm" id="use-roadmap" data-track="${UI.escapeHtml(rec.track)}">Use this roadmap</button>
        </div>
        <div class="mini-roadmap">${rec.roadmap.map((step, i) =>
          `${i ? '<span class="arrow">→</span>' : ""}<span class="step ${have.has(step.toLowerCase()) ? "done" : ""}">${UI.escapeHtml(step)}</span>`
        ).join("")}</div>
        <p class="hint" style="margin-top:10px">Green steps are skills already in your tracker.</p>
      </section>`;
  }

  // Generate new recommendations
  $("generate-form").addEventListener("submit", async e => {
    e.preventDefault();
    const btn = $("generate-btn");
    const [kind, value] = $("goal-select").value.split(/:(.*)/);
    btn.disabled = true;
    btn.textContent = "Analysing…";
    $("rec-box").innerHTML = UI.loading("Analysing your skills and goal…");
    try {
      const rec = await API.generateRecommendations(kind === "goal" ? { goalId: value } : kind === "track" ? { track: value } : {});
      mySkills = await API.getStudentSkills();
      render(rec);
      UI.toast("New recommendations ready", "success");
    } catch (err) {
      $("rec-box").innerHTML = UI.error(err.message);
    }
    btn.disabled = false;
    btn.textContent = "Generate";
  });

  // Buttons inside the results
  $("rec-box").addEventListener("click", async e => {
    const addBtn = e.target.closest("[data-add-skill]");
    if (addBtn) {
      addBtn.disabled = true;
      try {
        await API.addStudentSkill({ name: addBtn.dataset.addSkill, proficiency: "Beginner", progress: 0 });
        UI.toast(`${addBtn.dataset.addSkill} added to your skill tracker`, "success");
        addBtn.outerHTML = '<a class="btn btn-sm btn-ghost" href="skills.html">Update</a>';
      } catch (err) {
        UI.toast(err.message, "error");
        addBtn.disabled = false;
      }
    }
    if (e.target.id === "use-roadmap") {
      try {
        await API.updateRoadmap({ track: e.target.dataset.track });
        location.href = "roadmap.html";
      } catch (err) { UI.toast(err.message, "error"); }
    }
  });

  load();
})();
