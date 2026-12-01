/* =========================================================
   read.js – online reader (read.html?id=<bookId>)
   ---------------------------------------------------------
   Each library book is linked to a free, legal online book on
   the same topic (book.readUrl). A student can open it here
   while they have the book borrowed; admins can preview any book.
   The online book is shown inside SkillNest in an <iframe>, with
   an "Open in new tab" button in case a site doesn't load inside.
   ========================================================= */

(async function () {
  const user = await UI.initLayout({ page: "read", title: "Read Online" });
  const $ = id => document.getElementById(id);
  const esc = UI.escapeHtml;
  const bookId = new URLSearchParams(location.search).get("id");
  UI.setActiveNav(user.role === "admin" ? "admin-books" : "my-books");

  // Only links that start with http(s) are ever put into the page
  const safeUrl = url => (/^https?:\/\/\S+$/i.test(url || "") ? url : "");

  function blocked(title, text, actions) {
    $("reader-box").innerHTML = `<div class="card">${UI.empty(title, text, actions)}</div>`;
  }

  async function load() {
    $("reader-box").innerHTML = `<div class="card">${UI.loading("Opening book…")}</div>`;
    if (!bookId) {
      return blocked("No book selected", "Open a book from My Books.", `<a class="btn btn-sm" href="my-books.html">My Books</a>`);
    }
    let book, active = null;
    try {
      book = await API.getBook(bookId);
      if (user.role === "student") {
        const records = await API.getMyBooks();
        active = records.find(r => r.bookId === book._id && r.status !== "returned") || null;
      }
    } catch (err) {
      $("reader-box").innerHTML = `<div class="card">${UI.error(err.message)}</div>`;
      return;
    }

    const url = safeUrl(book.readUrl);
    if (!url) {
      return blocked("No online edition yet", "This book doesn't have an online version linked yet.",
        `<a class="btn btn-sm" href="book.html?id=${encodeURIComponent(book._id)}">Back to book</a>`);
    }
    // Students read only the books they currently hold
    if (user.role === "student" && !active) {
      return blocked("Borrow this book to read it online",
        "The online edition is available while the book is borrowed by you.",
        `<a class="btn btn-sm" href="book.html?id=${encodeURIComponent(book._id)}">Go to book</a>`);
    }
    render(book, active, url);
  }

  function render(book, active, url) {
    document.title = `Reading: ${book.title} · SkillNest`;
    let loanInfo = `<span class="badge badge-warning">Admin preview</span>`;
    if (active) {
      const days = UI.daysUntil(active.dueDate);
      loanInfo = days >= 0
        ? `<span class="badge badge-success">${days} day${days === 1 ? "" : "s"} left</span> <span class="small muted">Due ${UI.formatDate(active.dueDate)}</span>`
        : `<span class="badge badge-danger">${-days} day${days === -1 ? "" : "s"} overdue</span> <span class="small muted">Please return it soon.</span>`;
    }

    $("reader-box").innerHTML = `
      <div class="card reader-head">
        <div class="reader-cover">${UI.coverHtml(book)}</div>
        <div class="grow">
          <h2 class="reader-title">${esc(book.title)}</h2>
          <div class="small muted">Online edition: <strong>${esc(book.readTitle || "Free online book")}</strong></div>
          <div class="reader-meta">${loanInfo}</div>
        </div>
        <div class="reader-actions">
          <a class="btn btn-sm btn-outline" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open in new tab ↗</a>
          <a class="btn btn-sm btn-ghost" href="${user.role === "admin" ? "admin.html#books" : "my-books.html"}">Close</a>
        </div>
      </div>
      <div class="reader-frame-wrap">
        <iframe class="reader-frame" id="reader-frame" title="${esc(book.readTitle || book.title)}"
          src="${esc(url)}" loading="eager" referrerpolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"></iframe>
      </div>
      <p class="hint">This is a free, legally published online book on the same topic as the library copy.
        If the page stays blank, use <strong>Open in new tab</strong>.</p>`;

    // Some sites scroll their own content into view when they load, which can
    // also scroll SkillNest's page – put the reader header back in view.
    $("reader-frame").addEventListener("load", () => {
      window.scrollTo(0, 0);
      setTimeout(() => window.scrollTo(0, 0), 800);
    });
  }

  load();
})();
