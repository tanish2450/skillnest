/* =========================================================
   roadmap.js – visual learning path
   HTML → CSS → JavaScript → Git → Node.js → ... → Project
   Students can mark each step as completed.
   ========================================================= */

(async function () {
  await UI.initLayout({ page: "roadmap", title: "Learning Roadmap" });
  const $ = id => document.getElementById(id);

  async function load() {
    $("roadmap").innerHTML = `<div style="width:100%">${UI.loading("Loading roadmap…")}</div>`;
    try {
      render(await API.getRoadmap());
    } catch (err) {
      $("roadmap").innerHTML = `<div style="width:100%">${UI.error(err.message)}</div>`;
    }
  }

  function render(roadmap) {
    $("track-title").textContent = `${roadmap.track} roadmap`;
    $("track-select").innerHTML = roadmap.tracks
      .map(t => `<option ${t === roadmap.track ? "selected" : ""}>${UI.escapeHtml(t)}</option>`).join("");

    const done = roadmap.steps.filter(s => s.completed).length;
    const pct = Math.round((done / roadmap.steps.length) * 100);
    $("rm-pct").textContent = `${pct}% (${done}/${roadmap.steps.length})`;
    $("rm-bar").innerHTML = UI.progressBar(pct, "success");

    // The "current" step is the first one not yet completed
    const currentIndex = roadmap.steps.findIndex(s => !s.completed);

    $("roadmap").innerHTML = roadmap.steps.map((s, i) => {
      const state = s.completed ? "done" : i === currentIndex ? "current" : "";
      const tracker = s.trackerProgress !== null
        ? `<div class="small muted" style="margin-bottom:8px">Tracker: ${s.trackerProgress}%</div>`
        : `<div class="small muted" style="margin-bottom:8px">${i === roadmap.steps.length - 1 ? "Final step" : "Not started"}</div>`;
      return `
        <div class="rm-step">
          <div class="rm-node ${state}">
            <div class="num">${s.completed ? "✓" : i + 1}</div>
            <div class="name">${UI.escapeHtml(s.name)}</div>
            ${tracker}
            ${state === "current" ? '<span class="badge badge-primary" style="margin-bottom:8px">Up next</span><br>' : ""}
            <button class="btn btn-sm ${s.completed ? "btn-ghost" : "btn-outline"}" data-step="${UI.escapeHtml(s.name)}"
              data-completed="${s.completed}">${s.completed ? "Undo" : "Mark done"}</button>
          </div>
          <div class="rm-arrow" aria-hidden="true">→</div>
        </div>`;
    }).join("");

    if (done === roadmap.steps.length) UI.toast("🎉 Roadmap complete! Great work.", "success");
  }

  // Toggle a step
  $("roadmap").addEventListener("click", async e => {
    const btn = e.target.closest("[data-step]");
    if (!btn) return;
    btn.disabled = true;
    try {
      await API.updateRoadmap({ step: btn.dataset.step, completed: btn.dataset.completed !== "true" });
      render(await API.getRoadmap());
    } catch (err) {
      UI.toast(err.message, "error");
      btn.disabled = false;
    }
  });

  // Switch to another career track
  $("track-select").addEventListener("change", async e => {
    if (!(await UI.confirmDialog("Switch roadmap", `Switch to the ${e.target.value} track? Your completed steps on the current track will be reset.`, "Switch"))) {
      load();
      return;
    }
    try {
      await API.updateRoadmap({ track: e.target.value });
      UI.toast(`Switched to ${e.target.value}`, "success");
      load();
    } catch (err) { UI.toast(err.message, "error"); }
  });

  load();
})();
