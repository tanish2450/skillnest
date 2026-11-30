/* =========================================================
   profile.js – view and edit the logged-in user's profile
   ========================================================= */

(async function () {
  let user = await UI.initLayout({ page: "profile", title: "Profile" });
  const $ = id => document.getElementById(id);
  const form = $("profile-form");
  const field = name => form.elements.namedItem(name);

  function renderSummary() {
    $("profile-summary").innerHTML = `
      <div class="row" style="gap:16px;margin-bottom:16px">
        <div class="avatar" style="width:64px;height:64px;font-size:1.4rem">${UI.escapeHtml(UI.initials(user.name))}</div>
        <div>
          <h2 style="margin:0">${UI.escapeHtml(user.name)}</h2>
          <span class="badge badge-primary" style="text-transform:capitalize">${user.role}</span>
        </div>
      </div>
      <dl class="detail-list">
        <dt>Email</dt><dd>${UI.escapeHtml(user.email)}</dd>
        <dt>Department</dt><dd>${UI.escapeHtml(user.department || "—")}</dd>
        ${user.role === "student" ? `<dt>Semester</dt><dd>${user.semester || "—"}</dd>` : ""}
        <dt>Member since</dt><dd>${UI.formatDate(user.createdAt)}</dd>
      </dl>`;
  }

  function fillForm() {
    field("name").value = user.name;
    field("email").value = user.email;
    field("department").value = user.department || "";
    field("semester").value = user.semester || 1;
    $("semester-group").classList.toggle("hidden", user.role !== "student");
  }

  function showMessage(text, ok) {
    const box = $("profile-msg");
    box.textContent = text;
    box.className = `alert ${ok ? "alert-success" : "alert-error"}`;
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const valid = UI.validateForm(form, {
      name: UI.rules.minLen("Name", 2),
      newPassword: v => (!v || v.length >= 6 ? "" : "New password must be at least 6 characters."),
      currentPassword: v => (field("newPassword").value && !v ? "Enter your current password." : "")
    });
    if (!valid) return;

    const btn = $("save-btn");
    btn.disabled = true;
    btn.textContent = "Saving…";
    try {
      user = await API.updateProfile(UI.formData(form));
      field("currentPassword").value = "";
      field("newPassword").value = "";
      renderSummary();
      // refresh the name shown in the sidebar
      document.querySelector(".sidebar-user .name").textContent = user.name;
      showMessage("Profile updated successfully.", true);
    } catch (err) {
      showMessage(err.message, false);
    }
    btn.disabled = false;
    btn.textContent = "Save changes";
  });

  $("reset-btn").addEventListener("click", async () => {
    if (await UI.confirmDialog("Reset demo data", "This restores all the original sample data and logs you out.", "Reset")) {
      API.resetDemoData();
      API.logout();
      location.href = "login.html";
    }
  });

  renderSummary();
  fillForm();
})();
