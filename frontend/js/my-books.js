/* =========================================================
   my-books.js – currently borrowed books + borrowing history
   ========================================================= */

(async function () {
  await UI.initLayout({ page: "my-books", title: "My Books" });
  const $ = id => document.getElementById(id);

  async function load() {
    $("current-box").innerHTML = UI.loading();
    $("history-box").innerHTML = UI.loading();
    try {
      const records = await API.getMyBooks();
      render(records);
    } catch (err) {
      $("current-box").innerHTML = UI.error(err.message);
      $("history-box").innerHTML = "";
    }
  }

  function render(records) {
    const current = records.filter(r => r.status !== "returned");
    const returned = records.filter(r => r.status === "returned");
    const overdue = current.filter(r => r.status === "overdue");

    $("book-stats").innerHTML = [
      { label: "Total borrowed", value: records.length, icon: "book" },
      { label: "Currently holding", value: `${current.length}/3`, icon: "bookOpen", cls: "info" },
      { label: "Returned", value: returned.length, icon: "repeat", cls: "success" },
      { label: "Overdue", value: overdue.length, icon: "alert", cls: "accent" }
    ].map(s => `<div class="card stat"><div class="stat-icon ${s.cls || ""}">${UI.icon(s.icon)}</div>
      <div><div class="stat-value">${s.value}</div><div class="stat-label">${s.label}</div></div></div>`).join("");

    // ---- Current books ----
    $("current-box").innerHTML = current.length
      ? current.map(r => {
          const days = UI.daysUntil(r.dueDate);
          return `<div class="list-item">
            <div class="cover-sm">${UI.coverHtml(r.book)}</div>
            <div class="grow">
              <a class="title" href="book.html?id=${r.bookId}">${UI.escapeHtml(r.book.title)}</a>
              <div class="small muted">${UI.escapeHtml(r.book.author)} · Borrowed ${UI.formatDate(r.borrowDate)}</div>
              <div class="small ${days < 0 ? "" : "muted"}" style="${days < 0 ? "color:var(--danger);font-weight:600" : ""}">
                Due ${UI.formatDate(r.dueDate)} · ${days >= 0 ? days + " days left" : -days + " days overdue"}</div>
            </div>
            ${UI.borrowStatusBadge(r.status)}
            ${r.book.readUrl ? `<a class="btn btn-sm" href="read.html?id=${encodeURIComponent(r.bookId)}">${UI.icon("bookOpen")} Read</a>` : ""}
            <button class="btn btn-sm btn-outline" data-return="${r._id}">Return</button>
          </div>`;
        }).join("")
      : UI.empty("You have no borrowed books", "Find something to read in the library.", `<a class="btn btn-sm" href="library.html">Browse library</a>`);

    // ---- History table ----
    $("history-box").innerHTML = records.length
      ? `<div class="table-wrap"><table>
          <thead><tr><th>Book</th><th>Borrowed</th><th>Due</th><th>Returned</th><th>Status</th></tr></thead>
          <tbody>${records.map(r => `
            <tr>
              <td><strong>${UI.escapeHtml(r.book.title)}</strong><div class="small muted">${UI.escapeHtml(r.book.author)}</div></td>
              <td>${UI.formatDate(r.borrowDate)}</td>
              <td>${UI.formatDate(r.dueDate)}</td>
              <td>${UI.formatDate(r.returnDate)}</td>
              <td>${UI.borrowStatusBadge(r.status)}</td>
            </tr>`).join("")}</tbody></table></div>`
      : UI.empty("No borrowing history yet");
  }

  $("current-box").addEventListener("click", async e => {
    const btn = e.target.closest("[data-return]");
    if (!btn) return;
    btn.disabled = true;
    try {
      await API.returnBook(btn.dataset.return);
      UI.toast("Book returned. Thank you!", "success");
      load();
    } catch (err) {
      UI.toast(err.message, "error");
      btn.disabled = false;
    }
  });

  load();
})();
