/* =========================================================
   goals.js – Learning Goals (create / edit / complete / delete)
   ========================================================= */

(async function () {
  await UI.initLayout({ page: "goals", title: "Learning Goals" });
  const $ = id => document.getElementById(id);
  let goals = [];
  let filter = "all";

  async function load() {
    $("goal-list").innerHTML = `<div style="grid-column:1/-1">${UI.loading("Loading goals…")}</div>`;
    try {
      goals = await API.getGoals();
      render();
    } catch (err) {
      $("goal-list").innerHTML = `<div style="grid-column:1/-1">${UI.error(err.message)}</div>`;
    }
  }

  function render() {
    const list = goals.filter(g => filter === "all" || g.status === filter);
    if (!list.length) {
      $("goal-list").innerHTML = `<div class="card" style="grid-column:1/-1">${
        UI.empty(filter === "completed" ? "No completed goals yet" : "No goals here",
          "Example: “Become a Full-Stack Developer” by the end of the semester.")}</div>`;
      return;
    }
    $("goal-list").innerHTML = list.map(g => {
      const done = g.status === "completed";
      const days = UI.daysUntil(g.targetDate);
      const when = done ? "Completed" : days >= 0 ? `${days} days left` : `${-days} days overdue`;
      return `
        <article class="card goal-card ${done ? "completed" : ""}">
          <div class="row between">
            <span class="badge ${done ? "badge-success" : days < 0 ? "badge-danger" : "badge-warning"}">${when}</span>
            <span class="small muted">${UI.icon("clock")} ${UI.formatDate(g.targetDate)}</span>
          </div>
          <div class="title">${UI.escapeHtml(g.title)}</div>
          <p class="small muted" style="margin:0">${UI.escapeHtml(g.description || "No description")}</p>
          <div>
            <div class="row between small"><span>Progress</span><strong>${g.progress}%</strong></div>
            <div style="margin-top:5px">${UI.progressBar(g.progress, done ? "success" : "accent")}</div>
          </div>
          <div class="row" style="margin-top:auto">
            ${done
              ? `<button class="btn btn-sm btn-outline" data-action="reopen" data-id="${g._id}">Reopen</button>`
              : `<button class="btn btn-sm btn-success" data-action="complete" data-id="${g._id}">${UI.icon("check")} Mark completed</button>`}
            <button class="btn btn-sm btn-ghost" data-action="edit" data-id="${g._id}">Edit</button>
            <button class="btn btn-sm btn-ghost" data-action="delete" data-id="${g._id}" aria-label="Delete goal">${UI.icon("trash")}</button>
          </div>
        </article>`;
    }).join("");
  }

  function goalForm(g) {
    const progress = g ? g.progress : 0;
    const date = UI.toInputDate(g ? g.targetDate : new Date(Date.now() + 30 * 86400000).toISOString());
    return `
      <div class="form-group">
        <label for="g-title">Goal title</label>
        <input id="g-title" name="title" value="${g ? UI.escapeHtml(g.title) : ""}" placeholder="e.g. Become a Full-Stack Developer">
      </div>
      <div class="form-group">
        <label for="g-desc">Description</label>
        <textarea id="g-desc" name="description" placeholder="What do you want to achieve?">${g ? UI.escapeHtml(g.description) : ""}</textarea>
      </div>
      <div class="form-group">
        <label for="g-date">Target date</label>
        <input type="date" id="g-date" name="targetDate" value="${date}">
      </div>
      <div class="form-group">
        <label for="g-progress">Progress: <span id="g-progress-val">${progress}</span>%</label>
        <input type="range" id="g-progress" name="progress" min="0" max="100" step="5" value="${progress}">
      </div>
      <p class="hint">Tip: include a career goal like “Data Scientist” or “Full-Stack Developer” to get better recommendations.</p>`;
  }

  function openForm(goal) {
    const isNew = !goal;
    const m = UI.modal({
      title: isNew ? "New learning goal" : "Edit goal",
      submitText: isNew ? "Create goal" : "Save",
      body: goalForm(goal),
      onSubmit: async form => {
        UI.assertValid(form, {
          title: UI.rules.minLen("Title", 3),
          targetDate: UI.rules.required("Target date")
        });
        const data = UI.formData(form);
        if (isNew) await API.createGoal(data);
        else await API.updateGoal(goal._id, data);
        UI.toast(isNew ? "Goal created" : "Goal updated", "success");
        load();
      }
    });
    const slider = m.form.querySelector("#g-progress");
    slider.addEventListener("input", () => { m.form.querySelector("#g-progress-val").textContent = slider.value; });
  }

  $("add-goal-btn").addEventListener("click", () => openForm(null));

  $("goal-list").addEventListener("click", async e => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const goal = goals.find(g => g._id === btn.dataset.id);
    try {
      if (btn.dataset.action === "edit") openForm(goal);
      if (btn.dataset.action === "complete") {
        await API.updateGoal(goal._id, { status: "completed", progress: 100 });
        UI.toast("🎉 Goal completed!", "success");
        load();
      }
      if (btn.dataset.action === "reopen") {
        await API.updateGoal(goal._id, { status: "in-progress", progress: 90 });
        UI.toast("Goal reopened");
        load();
      }
      if (btn.dataset.action === "delete" && await UI.confirmDialog("Delete goal", `Delete “${goal.title}”?`)) {
        await API.deleteGoal(goal._id);
        UI.toast("Goal deleted", "success");
        load();
      }
    } catch (err) {
      UI.toast(err.message, "error");
    }
  });

  // Filter chips
  $("goal-filter").addEventListener("click", e => {
    const chip = e.target.closest("[data-filter]");
    if (!chip) return;
    filter = chip.dataset.filter;
    document.querySelectorAll("#goal-filter .chip").forEach(c => c.classList.toggle("active", c === chip));
    render();
  });

  load();
})();
