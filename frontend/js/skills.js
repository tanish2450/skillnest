/* =========================================================
   skills.js – Skill Tracker (add / edit / delete / progress)
   ========================================================= */

(async function () {
  await UI.initLayout({ page: "skills", title: "Skill Tracker" });
  const $ = id => document.getElementById(id);
  const LEVELS = ["Beginner", "Intermediate", "Advanced"];
  let mySkills = [];
  let catalog = [];   // master skill list, used for suggestions in the add form

  // ---------- Load + render ----------
  async function load() {
    $("skill-list").innerHTML = UI.loading("Loading your skills…");
    try {
      [mySkills, catalog] = await Promise.all([API.getStudentSkills(), API.getSkills()]);
      render();
    } catch (err) {
      $("skill-list").innerHTML = UI.error(err.message);
    }
  }

  function sorted() {
    const by = $("sort").value;
    return mySkills.slice().sort((a, b) => {
      if (by === "name") return a.name.localeCompare(b.name);
      if (by === "level") return LEVELS.indexOf(b.proficiency) - LEVELS.indexOf(a.proficiency);
      return b.progress - a.progress;
    });
  }

  function render() {
    const avg = mySkills.length ? Math.round(mySkills.reduce((t, s) => t + s.progress, 0) / mySkills.length) : 0;
    const advanced = mySkills.filter(s => s.proficiency === "Advanced").length;
    $("skill-stats").innerHTML = [
      { label: "Skills tracked", value: mySkills.length, icon: "zap" },
      { label: "Average progress", value: avg + "%", icon: "chart", cls: "info" },
      { label: "Advanced skills", value: advanced, icon: "award", cls: "success" }
    ].map(s => `<div class="card stat"><div class="stat-icon ${s.cls || ""}">${UI.icon(s.icon)}</div>
      <div><div class="stat-value">${s.value}</div><div class="stat-label">${s.label}</div></div></div>`).join("");

    if (!mySkills.length) {
      $("skill-list").innerHTML = UI.empty("No skills added yet", "Click “Add skill” to start tracking, e.g. JavaScript – 70%.");
      $("skill-chart").innerHTML = UI.empty("Nothing to chart yet");
      return;
    }

    $("skill-list").innerHTML = sorted().map(s => `
      <div class="list-item">
        <div class="grow">
          <div class="row between">
            <div><span class="title">${UI.escapeHtml(s.name)}</span> ${UI.proficiencyBadge(s.proficiency)}
              <span class="small muted">${UI.escapeHtml(s.category || "")}</span></div>
            <strong>${s.progress}%</strong>
          </div>
          <div style="margin-top:6px">${UI.progressBar(s.progress, s.progress >= 80 ? "success" : "")}</div>
        </div>
        <button class="btn btn-ghost btn-icon" data-edit="${s._id}" aria-label="Edit ${UI.escapeHtml(s.name)}">${UI.icon("edit")}</button>
        <button class="btn btn-ghost btn-icon" data-delete="${s._id}" aria-label="Delete ${UI.escapeHtml(s.name)}">${UI.icon("trash")}</button>
      </div>`).join("");

    Charts.bars($("skill-chart"), sorted().map(s => ({
      label: s.name, value: s.progress,
      color: s.progress >= 80 ? "#18794e" : s.progress >= 50 ? "#3451b2" : "#e8a33d"
    })), { max: 100, ariaLabel: "Skill progress chart" });
  }

  // ---------- Add / Edit form (shared) ----------
  function skillForm(skill) {
    const options = LEVELS.map(l => `<option ${skill && skill.proficiency === l ? "selected" : ""}>${l}</option>`).join("");
    const progress = skill ? skill.progress : 20;
    return `
      <div class="form-group">
        <label for="f-name">Skill name</label>
        <input id="f-name" name="name" list="skill-suggestions" value="${skill ? UI.escapeHtml(skill.name) : ""}"
          ${skill ? "disabled" : ""} placeholder="e.g. JavaScript">
        <datalist id="skill-suggestions">${catalog.map(c => `<option value="${UI.escapeHtml(c.name)}">`).join("")}</datalist>
        ${skill ? "" : '<div class="hint">Pick from the list or type a new skill.</div>'}
      </div>
      <div class="form-group">
        <label for="f-level">Proficiency level</label>
        <select id="f-level" name="proficiency">${options}</select>
      </div>
      <div class="form-group">
        <label for="f-progress">Progress: <span id="f-progress-val">${progress}</span>%</label>
        <input type="range" id="f-progress" name="progress" min="0" max="100" step="5" value="${progress}">
      </div>`;
  }
  // keep the "Progress: xx%" label in sync with the slider
  function wireSlider(form) {
    const slider = form.querySelector("#f-progress");
    slider.addEventListener("input", () => { form.querySelector("#f-progress-val").textContent = slider.value; });
  }

  $("add-skill-btn").addEventListener("click", () => {
    const m = UI.modal({
      title: "Add skill", submitText: "Add skill", body: skillForm(null),
      onSubmit: async form => {
        UI.assertValid(form, { name: UI.rules.required("Skill name") });
        const data = UI.formData(form);
        await API.addStudentSkill(data);
        UI.toast(`${data.name.trim()} added`, "success");
        load();
      }
    });
    wireSlider(m.form);
  });

  // Edit / delete buttons (one listener for the whole list)
  $("skill-list").addEventListener("click", async e => {
    const editBtn = e.target.closest("[data-edit]");
    const deleteBtn = e.target.closest("[data-delete]");

    if (editBtn) {
      const skill = mySkills.find(s => s._id === editBtn.dataset.edit);
      const m = UI.modal({
        title: `Update ${skill.name}`, submitText: "Save", body: skillForm(skill),
        onSubmit: async form => {
          await API.updateStudentSkill(skill._id, UI.formData(form));
          UI.toast("Progress updated", "success");
          load();
        }
      });
      wireSlider(m.form);
    }

    if (deleteBtn) {
      const skill = mySkills.find(s => s._id === deleteBtn.dataset.delete);
      if (await UI.confirmDialog("Delete skill", `Remove ${skill.name} from your skill tracker?`)) {
        try {
          await API.deleteStudentSkill(skill._id);
          UI.toast(`${skill.name} removed`, "success");
          load();
        } catch (err) { UI.toast(err.message, "error"); }
      }
    }
  });

  $("sort").addEventListener("change", render);
  load();
})();
