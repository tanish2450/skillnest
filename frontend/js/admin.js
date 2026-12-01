/* =========================================================
   admin.js – Admin / Librarian Dashboard
   Tabs (also linked from the sidebar via admin.html#tab):
     overview  – library + student statistics, popular books
     users     – manage students/users (edit role, delete)
     books     – add / edit / delete books, manage availability
     borrows   – all borrowed books, mark as returned
     resources – manage learning resources
     stats     – student skill statistics + skill catalogue
   ========================================================= */

(async function () {
  await UI.initLayout({ page: "admin", title: "Admin Dashboard", role: "admin" });
  const $ = id => document.getElementById(id);
  const esc = UI.escapeHtml;
  const panel = $("admin-panel");
  const TABS = ["overview", "users", "books", "borrows", "resources", "stats"];
  const TITLES = { overview: "Admin Dashboard", users: "Manage Users", books: "Manage Books",
    borrows: "Borrowed Books", resources: "Learning Resources", stats: "Skill Statistics" };

  // ---------- Tab switching (driven by the URL hash) ----------
  function currentTab() {
    const tab = location.hash.replace("#", "");
    return TABS.includes(tab) ? tab : "overview";
  }
  function showTab() {
    const tab = currentTab();
    document.querySelectorAll("#admin-tabs .tab").forEach(t => {
      t.classList.toggle("active", t.dataset.tab === tab);
      t.setAttribute("aria-selected", t.dataset.tab === tab);
    });
    UI.setActiveNav("admin-" + tab);
    $("page-title").textContent = TITLES[tab];
    panel.innerHTML = UI.loading();
    const renderers = { overview, users, books, borrows, resources, stats };
    renderers[tab]().catch(err => { panel.innerHTML = UI.error(err.message); });
  }
  $("admin-tabs").addEventListener("click", e => {
    const tab = e.target.closest("[data-tab]");
    if (tab) location.hash = tab.dataset.tab;
  });
  window.addEventListener("hashchange", showTab);

  // Small helper for stat tiles
  const tile = (label, value, iconName, cls = "") => `
    <div class="card stat"><div class="stat-icon ${cls}">${UI.icon(iconName)}</div>
    <div><div class="stat-value">${value}</div><div class="stat-label">${label}</div></div></div>`;

  // Run an action, show a toast, then re-render the current tab
  async function run(action, successMessage) {
    try {
      await action();
      UI.toast(successMessage, "success");
      showTab();
    } catch (err) {
      UI.toast(err.message, "error");
    }
  }

  // =========================================================
  // OVERVIEW
  // =========================================================
  async function overview() {
    const [s, records] = await Promise.all([API.getAdminStats(), API.getAllBorrows()]);
    panel.innerHTML = `
      <div class="grid grid-3 stat-grid" style="margin-bottom:18px">
        ${tile("Students", s.totalStudents, "users")}
        ${tile("Book titles", s.totalBooks, "book", "info")}
        ${tile("Copies available", `${s.availableCopies}/${s.totalCopies}`, "bookOpen", "success")}
        ${tile("Active borrows", s.activeBorrows, "repeat", "accent")}
        ${tile("Overdue books", s.overdue, "alert", "accent")}
        ${tile("Learning resources", s.totalResources, "layers", "info")}
      </div>
      <div class="grid grid-2">
        <section class="card">
          <div class="card-header"><h2>Popular books</h2><a class="btn btn-sm btn-outline" href="#books">Manage books</a></div>
          <div id="popular-chart"></div>
          ${s.popularBooks.length ? `<div class="stack" style="margin-top:12px">${s.popularBooks.map((p, i) => `
            <div class="row between small"><span>${i + 1}. ${esc(p.book.title)}</span><strong>${p.count} borrows</strong></div>`).join("")}</div>` : ""}
        </section>
        <section class="card">
          <div class="card-header"><h2>Recent borrowing</h2><a class="btn btn-sm btn-outline" href="#borrows">View all</a></div>
          ${records.length ? records.slice(0, 6).map(r => `
            <div class="list-item">
              <div class="grow"><div class="title">${esc(r.book.title)}</div>
                <div class="small muted">${esc(r.student.name)} · ${UI.formatDate(r.borrowDate)}</div></div>
              ${UI.borrowStatusBadge(r.status)}
            </div>`).join("") : UI.empty("No borrowing activity yet")}
        </section>
      </div>`;
    if (s.popularBooks.length) {
      Charts.columns($("popular-chart"), s.popularBooks.map(p => ({ label: p.book.title, value: p.count })),
        { ariaLabel: "Most borrowed books" });
    } else {
      $("popular-chart").innerHTML = UI.empty("No borrows yet");
    }
  }

  // =========================================================
  // USERS
  // =========================================================
  let userFilter = "all";
  async function users() {
    const list = await API.getUsers();
    const shown = list.filter(u => userFilter === "all" || u.role === userFilter);
    panel.innerHTML = `
      <div class="row between" style="margin-bottom:14px">
        <div class="chips" id="user-filter">
          ${["all", "student", "admin"].map(f => `<button class="chip ${f === userFilter ? "active" : ""}" data-filter="${f}">
            ${f === "all" ? "All users" : f === "student" ? "Students" : "Admins"}</button>`).join("")}
        </div>
        <span class="small muted">${shown.length} user(s)</span>
      </div>
      ${shown.length ? `<div class="table-wrap"><table>
        <thead><tr><th>Name</th><th>Email</th><th>Department</th><th>Sem</th><th>Role</th><th>Skills</th><th>Avg progress</th><th>Books out</th><th></th></tr></thead>
        <tbody>${shown.map(u => `
          <tr>
            <td><strong>${esc(u.name)}</strong></td>
            <td>${esc(u.email)}</td>
            <td>${esc(u.department || "—")}</td>
            <td>${u.semester || "—"}</td>
            <td><span class="badge ${u.role === "admin" ? "badge-warning" : "badge-primary"}">${u.role}</span></td>
            <td>${u.role === "student" ? u.skillCount : "—"}</td>
            <td style="min-width:110px">${u.role === "student" ? `${UI.progressBar(u.avgProgress)}<span class="small">${u.avgProgress}%</span>` : "—"}</td>
            <td>${u.role === "student" ? u.activeBorrows : "—"}</td>
            <td><div class="row">
              <button class="btn btn-ghost btn-icon" data-edit-user="${u._id}" aria-label="Edit ${esc(u.name)}">${UI.icon("edit")}</button>
              <button class="btn btn-ghost btn-icon" data-delete-user="${u._id}" aria-label="Delete ${esc(u.name)}">${UI.icon("trash")}</button>
            </div></td>
          </tr>`).join("")}</tbody></table></div>` : UI.empty("No users found")}`;

    $("user-filter").onclick = e => {
      const chip = e.target.closest("[data-filter]");
      if (chip) { userFilter = chip.dataset.filter; users(); }
    };
    panel.onclick = async e => {
      const editBtn = e.target.closest("[data-edit-user]");
      const delBtn = e.target.closest("[data-delete-user]");
      if (editBtn) editUser(list.find(u => u._id === editBtn.dataset.editUser));
      if (delBtn) {
        const u = list.find(x => x._id === delBtn.dataset.deleteUser);
        if (await UI.confirmDialog("Delete user", `Delete ${u.name}? Their skills, goals and recommendations will also be removed.`)) {
          run(() => API.deleteUser(u._id), "User deleted");
        }
      }
    };
  }

  function editUser(u) {
    const semOptions = [1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option ${u.semester === n ? "selected" : ""}>${n}</option>`).join("");
    UI.modal({
      title: `Edit ${u.name}`,
      body: `
        <div class="form-group"><label for="u-name">Name</label><input id="u-name" name="name" value="${esc(u.name)}"></div>
        <div class="form-group"><label for="u-dept">Department</label><input id="u-dept" name="department" value="${esc(u.department || "")}"></div>
        <div class="form-row">
          <div class="form-group"><label for="u-sem">Semester</label><select id="u-sem" name="semester">${semOptions}</select></div>
          <div class="form-group"><label for="u-role">Role</label>
            <select id="u-role" name="role">
              <option value="student" ${u.role === "student" ? "selected" : ""}>Student</option>
              <option value="admin" ${u.role === "admin" ? "selected" : ""}>Admin</option>
            </select></div>
        </div>`,
      onSubmit: async form => {
        UI.assertValid(form, { name: UI.rules.minLen("Name", 2) });
        await API.updateUser(u._id, UI.formData(form));
        UI.toast("User updated", "success");
        showTab();
      }
    });
  }

  // =========================================================
  // BOOKS
  // =========================================================
  let bookSearch = "";
  async function books() {
    const list = await API.getBooks({ search: bookSearch });
    panel.innerHTML = `
      <div class="row" style="margin-bottom:14px">
        <div class="search">${UI.icon("search")}
          <label for="book-search" class="sr-only">Search books</label>
          <input type="search" id="book-search" placeholder="Search title, author, ISBN…" value="${esc(bookSearch)}">
        </div>
        <button class="btn" id="add-book">+ Add book</button>
      </div>
      ${list.length ? `<div class="table-wrap"><table>
        <thead><tr><th>Book</th><th>Category</th><th>ISBN</th><th>Available / Total</th><th></th></tr></thead>
        <tbody>${list.map(b => `
          <tr>
            <td><div class="row"><div class="cover-sm">${UI.coverHtml(b)}</div>
              <div><a href="book.html?id=${b._id}"><strong>${esc(b.title)}</strong></a><div class="small muted">${esc(b.author)}</div></div></div></td>
            <td>${esc(b.category)}</td>
            <td class="small">${esc(b.isbn)}</td>
            <td><div class="row">
              <button class="btn btn-outline btn-sm" data-copies="${b._id}" data-delta="-1" aria-label="One fewer available copy" ${b.availableCopies <= 0 ? "disabled" : ""}>−</button>
              <strong style="min-width:48px;text-align:center">${b.availableCopies} / ${b.totalCopies}</strong>
              <button class="btn btn-outline btn-sm" data-copies="${b._id}" data-delta="1" aria-label="One more available copy" ${b.availableCopies >= b.totalCopies ? "disabled" : ""}>+</button>
            </div></td>
            <td><div class="row">
              <button class="btn btn-ghost btn-icon" data-edit-book="${b._id}" aria-label="Edit ${esc(b.title)}">${UI.icon("edit")}</button>
              <button class="btn btn-ghost btn-icon" data-delete-book="${b._id}" aria-label="Delete ${esc(b.title)}">${UI.icon("trash")}</button>
            </div></td>
          </tr>`).join("")}</tbody></table></div>` : UI.empty("No books found", bookSearch ? "Try another search." : "Add your first book.")}`;

    // Search (re-render after the user stops typing)
    let timer;
    const input = $("book-search");
    input.oninput = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { bookSearch = input.value; books().then(() => {
        const again = $("book-search"); again.focus(); again.setSelectionRange(again.value.length, again.value.length);
      }); }, 350);
    };
    $("add-book").onclick = () => bookForm(null);

    panel.onclick = async e => {
      const editBtn = e.target.closest("[data-edit-book]");
      const delBtn = e.target.closest("[data-delete-book]");
      const copyBtn = e.target.closest("[data-copies]");
      if (editBtn) bookForm(list.find(b => b._id === editBtn.dataset.editBook));
      if (delBtn) {
        const b = list.find(x => x._id === delBtn.dataset.deleteBook);
        if (await UI.confirmDialog("Delete book", `Delete “${b.title}” from the library?`)) run(() => API.deleteBook(b._id), "Book deleted");
      }
      if (copyBtn) {
        const b = list.find(x => x._id === copyBtn.dataset.copies);
        run(() => API.updateBook(b._id, { ...b, availableCopies: b.availableCopies + Number(copyBtn.dataset.delta) }), "Availability updated");
      }
    };
  }

  function bookForm(b) {
    const isNew = !b;
    const v = key => (b ? esc(b[key]) : "");
    UI.modal({
      title: isNew ? "Add book" : "Edit book",
      submitText: isNew ? "Add book" : "Save",
      body: `
        <div class="form-group"><label for="b-title">Title</label><input id="b-title" name="title" value="${v("title")}"></div>
        <div class="form-row">
          <div class="form-group"><label for="b-author">Author</label><input id="b-author" name="author" value="${v("author")}"></div>
          <div class="form-group"><label for="b-cat">Category</label><input id="b-cat" name="category" list="cat-list" value="${v("category")}">
            <datalist id="cat-list">${["Programming", "Web Development", "Database", "Data Science", "Computer Science", "Tools", "DevOps", "Mathematics"]
              .map(c => `<option value="${c}">`).join("")}</datalist></div>
        </div>
        <div class="form-group"><label for="b-isbn">ISBN</label><input id="b-isbn" name="isbn" value="${v("isbn")}" placeholder="978-0-00-000000-0"></div>
        <div class="form-group"><label for="b-desc">Description</label><textarea id="b-desc" name="description">${v("description")}</textarea></div>
        <div class="form-group"><label for="b-img">Cover image URL <span class="muted small">(optional)</span></label>
          <input id="b-img" name="image" value="${v("image")}" placeholder="https://…"></div>
        <div class="form-group"><label for="b-read">Online reading link <span class="muted small">(optional – a free, legal online edition)</span></label>
          <input id="b-read" name="readUrl" value="${v("readUrl")}" placeholder="https://…"></div>
        <div class="form-group"><label for="b-readt">Online edition title <span class="muted small">(optional)</span></label>
          <input id="b-readt" name="readTitle" value="${v("readTitle")}" placeholder="e.g. Eloquent JavaScript – Marijn Haverbeke"></div>
        <div class="form-row">
          <div class="form-group"><label for="b-total">Total copies</label><input type="number" min="0" id="b-total" name="totalCopies" value="${b ? b.totalCopies : 1}"></div>
          <div class="form-group"><label for="b-avail">Available copies</label><input type="number" min="0" id="b-avail" name="availableCopies" value="${b ? b.availableCopies : 1}"></div>
        </div>`,
      onSubmit: async form => {
        UI.assertValid(form, {
          title: UI.rules.required("Title"),
          author: UI.rules.required("Author"),
          category: UI.rules.required("Category"),
          isbn: val => (/^[0-9-]{10,17}$/.test(val) ? "" : "ISBN must be 10–17 digits or hyphens."),
          totalCopies: val => (Number.isInteger(Number(val)) && Number(val) >= 0 && val !== "" ? "" : "Enter a whole number."),
          availableCopies: (val, f) => (val !== "" && Number(val) >= 0 && Number(val) <= Number(f.elements.namedItem("totalCopies").value)
            ? "" : "Must be between 0 and total copies.")
        });
        const data = UI.formData(form);
        if (isNew) await API.createBook(data); else await API.updateBook(b._id, data);
        UI.toast(isNew ? "Book added" : "Book updated", "success");
        showTab();
      }
    });
  }

  // =========================================================
  // BORROWED BOOKS
  // =========================================================
  let borrowFilter = "borrowed";
  async function borrows() {
    const all = await API.getAllBorrows();
    const shown = all.filter(r => borrowFilter === "all" || r.status === borrowFilter
      || (borrowFilter === "borrowed" && r.status === "overdue"));
    const labels = { borrowed: "Currently borrowed", overdue: "Overdue", returned: "Returned", all: "All records" };
    panel.innerHTML = `
      <div class="chips" id="borrow-filter" style="margin-bottom:14px">
        ${Object.entries(labels).map(([k, l]) => `<button class="chip ${k === borrowFilter ? "active" : ""}" data-filter="${k}">${l}</button>`).join("")}
      </div>
      ${shown.length ? `<div class="table-wrap"><table>
        <thead><tr><th>Book</th><th>Student</th><th>Borrowed</th><th>Due</th><th>Returned</th><th>Status</th><th></th></tr></thead>
        <tbody>${shown.map(r => `
          <tr>
            <td><strong>${esc(r.book.title)}</strong></td>
            <td>${esc(r.student.name)}<div class="small muted">${esc(r.student.email || "")}</div></td>
            <td>${UI.formatDate(r.borrowDate)}</td>
            <td>${UI.formatDate(r.dueDate)}</td>
            <td>${UI.formatDate(r.returnDate)}</td>
            <td>${UI.borrowStatusBadge(r.status)}</td>
            <td>${r.status !== "returned" ? `<button class="btn btn-sm btn-outline" data-return="${r._id}">Mark returned</button>` : ""}</td>
          </tr>`).join("")}</tbody></table></div>` : UI.empty("No records in this list")}`;

    $("borrow-filter").onclick = e => {
      const chip = e.target.closest("[data-filter]");
      if (chip) { borrowFilter = chip.dataset.filter; borrows(); }
    };
    panel.onclick = e => {
      const btn = e.target.closest("[data-return]");
      if (btn) { btn.disabled = true; run(() => API.returnBook(btn.dataset.return), "Marked as returned"); }
    };
  }

  // =========================================================
  // LEARNING RESOURCES
  // =========================================================
  async function resources() {
    const [list, skills] = await Promise.all([API.getResources(), API.getSkills()]);
    panel.innerHTML = `
      <div class="row between" style="margin-bottom:14px">
        <p class="muted small" style="margin:0">Resources are suggested to students by the recommendation engine based on the related skill.</p>
        <button class="btn" id="add-res">+ Add resource</button>
      </div>
      ${list.length ? `<div class="table-wrap"><table>
        <thead><tr><th>Title</th><th>Skill</th><th>Type</th><th>Link</th><th></th></tr></thead>
        <tbody>${list.map(r => `
          <tr>
            <td><strong>${esc(r.title)}</strong></td>
            <td><span class="badge badge-primary">${esc(r.skill)}</span></td>
            <td>${esc(r.type)}</td>
            <td><a href="${esc(r.url)}" target="_blank" rel="noopener" class="small">Open ↗</a></td>
            <td><div class="row">
              <button class="btn btn-ghost btn-icon" data-edit-res="${r._id}" aria-label="Edit ${esc(r.title)}">${UI.icon("edit")}</button>
              <button class="btn btn-ghost btn-icon" data-delete-res="${r._id}" aria-label="Delete ${esc(r.title)}">${UI.icon("trash")}</button>
            </div></td>
          </tr>`).join("")}</tbody></table></div>` : UI.empty("No learning resources yet")}`;

    $("add-res").onclick = () => resourceForm(null, skills);
    panel.onclick = async e => {
      const editBtn = e.target.closest("[data-edit-res]");
      const delBtn = e.target.closest("[data-delete-res]");
      if (editBtn) resourceForm(list.find(r => r._id === editBtn.dataset.editRes), skills);
      if (delBtn) {
        const r = list.find(x => x._id === delBtn.dataset.deleteRes);
        if (await UI.confirmDialog("Delete resource", `Delete “${r.title}”?`)) run(() => API.deleteResource(r._id), "Resource deleted");
      }
    };
  }

  function resourceForm(r, skills) {
    const types = ["Documentation", "Tutorial", "Course", "Video", "Book", "Interactive"];
    UI.modal({
      title: r ? "Edit resource" : "Add resource",
      body: `
        <div class="form-group"><label for="r-title">Title</label><input id="r-title" name="title" value="${r ? esc(r.title) : ""}"></div>
        <div class="form-group"><label for="r-url">URL</label><input id="r-url" name="url" value="${r ? esc(r.url) : ""}" placeholder="https://"></div>
        <div class="form-row">
          <div class="form-group"><label for="r-skill">Related skill</label>
            <select id="r-skill" name="skill">${skills.map(s => `<option ${r && r.skill === s.name ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select></div>
          <div class="form-group"><label for="r-type">Type</label>
            <select id="r-type" name="type">${types.map(t => `<option ${r && r.type === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>
        </div>`,
      onSubmit: async form => {
        UI.assertValid(form, {
          title: UI.rules.required("Title"),
          url: v => (/^https?:\/\/\S+$/.test(v) ? "" : "URL must start with http:// or https://")
        });
        const data = UI.formData(form);
        if (r) await API.updateResource(r._id, data); else await API.createResource(data);
        UI.toast(r ? "Resource updated" : "Resource added", "success");
        showTab();
      }
    });
  }

  // =========================================================
  // SKILL STATISTICS + SKILL CATALOGUE
  // =========================================================
  async function stats() {
    const [s, skills] = await Promise.all([API.getAdminStats(), API.getSkills()]);
    panel.innerHTML = `
      <div class="grid grid-2" style="margin-bottom:18px">
        <section class="card">
          <h2>Average progress per skill</h2>
          <div id="skill-avg-chart"></div>
        </section>
        <section class="card">
          <h2>Students per skill</h2>
          ${s.skillStats.length ? `<div class="table-wrap"><table>
            <thead><tr><th>Skill</th><th>Category</th><th>Students</th><th>Avg</th></tr></thead>
            <tbody>${s.skillStats.map(k => `<tr><td><strong>${esc(k.name)}</strong></td><td>${esc(k.category)}</td>
              <td>${k.students}</td><td>${k.avgProgress}%</td></tr>`).join("")}</tbody></table></div>`
            : UI.empty("No students are tracking skills yet")}
        </section>
      </div>
      <section class="card">
        <div class="card-header"><h2>Skill catalogue</h2><button class="btn btn-sm" id="add-skill">+ Add skill</button></div>
        <p class="small muted">These skills appear as suggestions when students add skills.</p>
        <div class="table-wrap"><table>
          <thead><tr><th>Name</th><th>Category</th><th>Description</th><th></th></tr></thead>
          <tbody>${skills.map(k => `<tr>
            <td><strong>${esc(k.name)}</strong></td><td>${esc(k.category)}</td><td class="small">${esc(k.description)}</td>
            <td><div class="row">
              <button class="btn btn-ghost btn-icon" data-edit-skill="${k._id}" aria-label="Edit ${esc(k.name)}">${UI.icon("edit")}</button>
              <button class="btn btn-ghost btn-icon" data-delete-skill="${k._id}" aria-label="Delete ${esc(k.name)}">${UI.icon("trash")}</button>
            </div></td></tr>`).join("")}</tbody></table></div>
      </section>`;

    if (s.skillStats.length) {
      Charts.bars($("skill-avg-chart"), s.skillStats.map(k => ({ label: k.name, value: k.avgProgress })),
        { max: 100, ariaLabel: "Average progress per skill" });
    } else {
      $("skill-avg-chart").innerHTML = UI.empty("No data yet");
    }

    $("add-skill").onclick = () => skillForm(null);
    panel.onclick = async e => {
      const editBtn = e.target.closest("[data-edit-skill]");
      const delBtn = e.target.closest("[data-delete-skill]");
      if (editBtn) skillForm(skills.find(k => k._id === editBtn.dataset.editSkill));
      if (delBtn) {
        const k = skills.find(x => x._id === delBtn.dataset.deleteSkill);
        if (await UI.confirmDialog("Delete skill", `Delete ${k.name}? It will also be removed from every student's tracker.`)) {
          run(() => API.deleteSkill(k._id), "Skill deleted");
        }
      }
    };
  }

  function skillForm(k) {
    UI.modal({
      title: k ? "Edit skill" : "Add skill",
      body: `
        <div class="form-group"><label for="k-name">Name</label><input id="k-name" name="name" value="${k ? esc(k.name) : ""}"></div>
        <div class="form-group"><label for="k-cat">Category</label><input id="k-cat" name="category" value="${k ? esc(k.category) : ""}" placeholder="e.g. Backend"></div>
        <div class="form-group"><label for="k-desc">Description</label><textarea id="k-desc" name="description">${k ? esc(k.description) : ""}</textarea></div>`,
      onSubmit: async form => {
        UI.assertValid(form, { name: UI.rules.required("Name") });
        const data = UI.formData(form);
        if (k) await API.updateSkill(k._id, data); else await API.createSkill(data);
        UI.toast(k ? "Skill updated" : "Skill added", "success");
        showTab();
      }
    });
  }

  showTab();
})();
