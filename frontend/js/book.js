/* =========================================================
   book.js – Book Details page (book.html?id=...)
   Students can borrow or return the book from here.
   ========================================================= */

(async function () {
  const user = await UI.initLayout({ page: "book", title: "Book Details" });
  const $ = id => document.getElementById(id);
  const bookId = new URLSearchParams(location.search).get("id");
  UI.setActiveNav("library"); // a book page belongs to the library section

  async function load() {
    $("book-box").innerHTML = UI.loading("Loading book…");
    if (!bookId) {
      $("book-box").innerHTML = UI.empty("No book selected", "Open a book from the library.", `<a class="btn btn-sm" href="library.html">Go to library</a>`);
      return;
    }
    try {
      const book = await API.getBook(bookId);
      // Does the student currently have this book?
      const myRecords = user.role === "student" ? await API.getMyBooks() : [];
      const active = myRecords.find(r => r.bookId === book._id && r.status !== "returned");
      document.title = `${book.title} · SkillNest`;
      render(book, active);
    } catch (err) {
      $("book-box").innerHTML = UI.error(err.message);
    }
  }

  function render(book, active) {
    let action = "";
    const readLink = `read.html?id=${encodeURIComponent(book._id)}`;
    const hasOnline = !!book.readUrl;
    if (user.role === "admin") {
      action = `<a class="btn btn-outline" href="admin.html#books">Manage in admin panel</a>
        ${hasOnline ? `<a class="btn btn-ghost" href="${readLink}">${UI.icon("bookOpen")} Preview online edition</a>` : ""}`;
    } else if (active) {
      action = `<div class="alert alert-success" style="margin:0 0 10px">You borrowed this on ${UI.formatDate(active.borrowDate)}.
          Due ${UI.formatDate(active.dueDate)} ${active.status === "overdue" ? "(overdue!)" : ""}</div>
        ${hasOnline ? `<a class="btn" href="${readLink}">${UI.icon("bookOpen")} Read online</a>` : ""}
        <button class="btn btn-outline" id="return-btn" data-id="${active._id}">Return book</button>`;
    } else if (book.availableCopies > 0) {
      action = `<button class="btn" id="borrow-btn">${UI.icon("book")} Borrow this book</button>
        <p class="hint">Loan period is 14 days. You can hold up to 3 books.${hasOnline ? " Borrowing also unlocks the free online edition, readable right here in SkillNest." : ""}</p>`;
    } else {
      action = `<button class="btn" disabled>Currently unavailable</button><p class="hint">All copies are borrowed. Check back later.</p>`;
    }

    $("book-box").innerHTML = `
      <div class="book-detail">
        ${UI.coverHtml(book)}
        <div>
          <span class="badge badge-primary">${UI.escapeHtml(book.category)}</span>
          <h2 style="font-size:1.6rem;margin-top:10px">${UI.escapeHtml(book.title)}</h2>
          <p class="muted">by ${UI.escapeHtml(book.author)}</p>
          <p>${UI.escapeHtml(book.description || "No description available.")}</p>
          <dl class="detail-list">
            <dt>ISBN</dt><dd>${UI.escapeHtml(book.isbn)}</dd>
            <dt>Category</dt><dd><a href="library.html?category=${encodeURIComponent(book.category)}">${UI.escapeHtml(book.category)}</a></dd>
            <dt>Availability</dt><dd>${book.availableCopies > 0
              ? `<span class="badge badge-success">Available</span>`
              : `<span class="badge badge-danger">Unavailable</span>`}</dd>
            <dt>Copies</dt><dd>${book.availableCopies} of ${book.totalCopies} available</dd>
          </dl>
          ${action}
        </div>
      </div>`;

    const borrowBtn = $("borrow-btn");
    if (borrowBtn) borrowBtn.addEventListener("click", async () => {
      borrowBtn.disabled = true;
      try {
        await API.borrowBook(book._id);
        UI.toast(`You borrowed “${book.title}”`, "success");
        load();
      } catch (err) {
        UI.toast(err.message, "error");
        borrowBtn.disabled = false;
      }
    });

    const returnBtn = $("return-btn");
    if (returnBtn) returnBtn.addEventListener("click", async () => {
      returnBtn.disabled = true;
      try {
        await API.returnBook(returnBtn.dataset.id);
        UI.toast("Book returned. Thank you!", "success");
        load();
      } catch (err) {
        UI.toast(err.message, "error");
        returnBtn.disabled = false;
      }
    });
  }

  load();
})();
