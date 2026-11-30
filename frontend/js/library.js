/* =========================================================
   library.js – Digital Library (search + category filter)
   ========================================================= */

(async function () {
  await UI.initLayout({ page: "library", title: "Digital Library" });
  const $ = id => document.getElementById(id);
  let category = new URLSearchParams(location.search).get("category") || "All";
  let searchTimer = null;

  // Build category chips from the books themselves
  async function loadCategories() {
    try {
      const all = await API.getBooks();
      const categories = ["All", ...new Set(all.map(b => b.category))].sort((a, b) => a === "All" ? -1 : a.localeCompare(b));
      $("category-chips").innerHTML = categories.map(c =>
        `<button type="button" class="chip ${c === category ? "active" : ""}" data-cat="${UI.escapeHtml(c)}">${UI.escapeHtml(c)}</button>`
      ).join("");
    } catch (err) { /* the grid below shows the error */ }
  }

  async function loadBooks() {
    $("book-grid").innerHTML = `<div style="grid-column:1/-1">${UI.loading("Searching books…")}</div>`;
    try {
      let books = await API.getBooks({ search: $("search-input").value, category });
      if ($("available-only").checked) books = books.filter(b => b.availableCopies > 0);
      $("result-count").textContent = `${books.length} book${books.length === 1 ? "" : "s"} found`;

      if (!books.length) {
        $("book-grid").innerHTML = `<div class="card" style="grid-column:1/-1">${UI.empty("No books match your search", "Try a different keyword or category.")}</div>`;
        return;
      }
      $("book-grid").innerHTML = books.map(b => `
        <a class="card book-card" href="book.html?id=${b._id}">
          ${UI.coverHtml(b)}
          <div class="title">${UI.escapeHtml(b.title)}</div>
          <div class="author">${UI.escapeHtml(b.author)}</div>
          <div class="meta">
            <span class="badge">${UI.escapeHtml(b.category)}</span>
            ${b.availableCopies > 0
              ? `<span class="badge badge-success">${b.availableCopies} available</span>`
              : '<span class="badge badge-danger">Unavailable</span>'}
          </div>
        </a>`).join("");
    } catch (err) {
      $("book-grid").innerHTML = `<div style="grid-column:1/-1">${UI.error(err.message)}</div>`;
    }
  }

  // Search as you type (waits 300 ms after the last key press)
  $("search-input").addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadBooks, 300);
  });
  $("search-form").addEventListener("submit", e => { e.preventDefault(); loadBooks(); });
  $("available-only").addEventListener("change", loadBooks);

  $("category-chips").addEventListener("click", e => {
    const chip = e.target.closest("[data-cat]");
    if (!chip) return;
    category = chip.dataset.cat;
    document.querySelectorAll("#category-chips .chip").forEach(c => c.classList.toggle("active", c === chip));
    loadBooks();
  });

  loadCategories();
  loadBooks();
})();
