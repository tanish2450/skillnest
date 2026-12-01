/* =========================================================
   api.js – the ONLY file that talks to the "server"
   ---------------------------------------------------------
   Every page calls the functions in this file. Each function is
   labelled with its REST endpoint.

   REAL (fetch → Express backend):
     Stage 4  auth (register, login, profile) + admin users
   STILL MOCK (sample data in localStorage) until their stage:
     skills (5), library + resources (6), borrowing + admin stats (7),
     goals (8), recommendations + roadmap (9)

   As each stage is connected, only the inside of these functions
   changes to http(...) – the page scripts stay the same.
   ========================================================= */

const API = (function () {
  const DB_KEY = "skillnest_db";
  const TOKEN_KEY = "skillnest_token";   // the JWT from the backend
  const USER_KEY = "skillnest_user";     // copy of the logged-in user
  const BORROW_DAYS = 14;    // loan period
  const MAX_BORROWS = 3;     // max books a student can hold at once

  // ---------- localStorage "database" helpers ----------
  function loadDB() {
    try {
      const saved = localStorage.getItem(DB_KEY);
      if (saved) return addReadingLinks(JSON.parse(saved));
    } catch (e) { /* corrupted or blocked storage -> fall back to seed data */ }
    const fresh = JSON.parse(JSON.stringify(SEED_DATA)); // deep copy
    saveDB(fresh);
    return fresh;
  }
  function saveDB(db) {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) { /* ignore */ }
  }
  // Data saved before the online reader existed has no reading links:
  // copy them from the sample data (only for books that don't have one yet).
  function addReadingLinks(db) {
    (db.books || []).forEach(b => {
      if (b.readUrl !== undefined) return;
      const seed = SEED_DATA.books.find(s => s._id === b._id);
      b.readUrl = seed ? seed.readUrl : "";
      b.readTitle = seed ? seed.readTitle : "";
    });
    return db;
  }
  function newId(prefix) {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  // Wrap a function so it behaves like an async HTTP call
  function request(fn) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try { resolve(fn(loadDB())); }
        catch (err) { reject(err); }
      }, 250);
    });
  }

  // Throw an error with an HTTP-like status code
  function fail(message, status = 400) {
    const err = new Error(message);
    err.status = status;
    throw err;
  }

  // =========================================================
  // REAL BACKEND
  // =========================================================

  // Served by Express (http://localhost:5000) -> same address, "/api".
  // Opened from Live Server (port 5500) or as a file -> call port 5000.
  const API_BASE = location.protocol.startsWith("http") && location.port !== "5500"
    ? "/api"
    : "http://localhost:5000/api";

  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY); } catch (e) { return null; }
  }
  function saveSession(token, user) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (e) { /* storage blocked – the user will have to log in again */ }
  }
  function clearSession() {
    try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); } catch (e) { /* ignore */ }
  }
  function cachedUser() {
    try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch (e) { return null; }
  }

  /**
   * Calls the Express API and returns the JSON body.
   * Errors are thrown as Error objects with .status and .errors (field messages),
   * so the page scripts can show err.message, exactly like with the mock API.
   */
  async function http(method, path, body) {
    const headers = { "Content-Type": "application/json" };
    const token = getToken();
    if (token) headers.Authorization = "Bearer " + token;

    let res;
    try {
      res = await fetch(API_BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
    } catch (e) {
      fail("Can't reach the SkillNest server. Start it with \"npm run dev\" in the backend folder.", 0);
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (res.status === 401 && token) clearSession(); // token expired or account deleted
      // Show the field messages ("Email is required.") instead of a generic text
      const message = data.errors ? Object.values(data.errors).join(" ") : data.message;
      const err = new Error(message || `Request failed (${res.status})`);
      err.status = res.status;
      err.errors = data.errors;
      throw err;
    }
    return data;
  }

  // =========================================================
  // MOCK DATA BRIDGE (until Stages 5–9)
  // ---------------------------------------------------------
  // The real user (from MongoDB) is matched to the sample data
  // by email, so the demo accounts still see their sample skills,
  // books and goals. A brand-new account gets an empty entry.
  // =========================================================
  function currentUser(db) {
    const real = cachedUser();
    if (!real || !getToken()) fail("Please log in to continue.", 401);
    let user = db.users.find(u => u.email === real.email);
    if (!user) {
      user = { _id: real._id, createdAt: real.createdAt };
      db.users.push(user);
    }
    Object.assign(user, {
      name: real.name, email: real.email, department: real.department,
      semester: real.semester, role: real.role
    });
    saveDB(db);
    return user;
  }
  function requireAdmin(db) {
    const user = currentUser(db);
    if (user.role !== "admin") fail("Admin access only.", 403);
    return user;
  }

  // Never send the password back to the page (the real API does the same)
  function publicUser(u) {
    const { password, ...rest } = u;
    return rest;
  }

  // Is a borrow record overdue?
  function withStatus(record) {
    const overdue = record.status === "borrowed" && new Date(record.dueDate) < new Date();
    return { ...record, status: overdue ? "overdue" : record.status };
  }

  // Attach the skill name/category to each StudentSkill (like Mongoose populate)
  function populateStudentSkills(db, studentId) {
    return db.studentSkills
      .filter(s => s.studentId === studentId)
      .map(s => {
        const skill = db.skills.find(k => k._id === s.skillId) || { name: "Unknown", category: "" };
        return { ...s, name: skill.name, category: skill.category };
      });
  }

  return {
    // =========== AUTH ===========

    // POST /api/auth/register   -> { token, user }
    async register(data) {
      const { token, user } = await http("POST", "/auth/register", data);
      saveSession(token, user);
      return user;
    },

    // POST /api/auth/login   -> { token, user }
    async login(email, password) {
      const { token, user } = await http("POST", "/auth/login", { email, password });
      saveSession(token, user);
      return user;
    },

    // Logging out = forgetting the token (a JWT can't be "deleted" on the server;
    // it simply expires after JWT_EXPIRES_IN)
    logout() {
      clearSession();
    },

    isLoggedIn() {
      return !!getToken();
    },

    // GET /api/auth/profile   -> { user }
    async getProfile() {
      const { user } = await http("GET", "/auth/profile");
      saveSession(null, user);
      return user;
    },

    // PUT /api/auth/profile   -> { user, token? }  (new token after a password change)
    async updateProfile(data) {
      const { token, user } = await http("PUT", "/auth/profile", data);
      saveSession(token, user);
      return user;
    },

    // =========== SKILLS (master list) ===========

    // GET /api/skills
    getSkills() {
      return request(db => db.skills.slice().sort((a, b) => a.name.localeCompare(b.name)));
    },

    // POST /api/skills (admin)
    createSkill(data) {
      return request(db => {
        requireAdmin(db);
        if (!data.name || !data.name.trim()) fail("Skill name is required.");
        if (db.skills.some(s => s.name.toLowerCase() === data.name.trim().toLowerCase())) fail("Skill already exists.", 409);
        const skill = { _id: newId("s"), name: data.name.trim(), category: data.category || "General", description: data.description || "" };
        db.skills.push(skill);
        saveDB(db);
        return skill;
      });
    },

    // PUT /api/skills/:id (admin)
    updateSkill(id, data) {
      return request(db => {
        requireAdmin(db);
        const skill = db.skills.find(s => s._id === id);
        if (!skill) fail("Skill not found.", 404);
        if (!data.name || !data.name.trim()) fail("Skill name is required.");
        Object.assign(skill, { name: data.name.trim(), category: data.category || "General", description: data.description || "" });
        saveDB(db);
        return skill;
      });
    },

    // DELETE /api/skills/:id (admin)
    deleteSkill(id) {
      return request(db => {
        requireAdmin(db);
        db.skills = db.skills.filter(s => s._id !== id);
        db.studentSkills = db.studentSkills.filter(s => s.skillId !== id);
        saveDB(db);
        return { message: "Skill deleted" };
      });
    },

    // =========== STUDENT SKILLS ===========

    // GET /api/student-skills
    getStudentSkills() {
      return request(db => populateStudentSkills(db, currentUser(db)._id));
    },

    // POST /api/student-skills
    // Accepts a skill name; creates it in the master list if it doesn't exist yet.
    addStudentSkill(data) {
      return request(db => {
        const user = currentUser(db);
        const name = (data.name || "").trim();
        if (!name) fail("Skill name is required.");
        if (!["Beginner", "Intermediate", "Advanced"].includes(data.proficiency)) fail("Choose a valid proficiency level.");
        const progress = Number(data.progress);
        if (!(progress >= 0 && progress <= 100)) fail("Progress must be between 0 and 100.");

        let skill = db.skills.find(s => s.name.toLowerCase() === name.toLowerCase());
        if (!skill) {
          skill = { _id: newId("s"), name, category: data.category || "General", description: "" };
          db.skills.push(skill);
        }
        if (db.studentSkills.some(s => s.studentId === user._id && s.skillId === skill._id)) {
          fail(`You already track ${skill.name}. Edit it instead.`, 409);
        }
        const record = { _id: newId("ss"), studentId: user._id, skillId: skill._id, proficiency: data.proficiency, progress };
        db.studentSkills.push(record);
        saveDB(db);
        return { ...record, name: skill.name, category: skill.category };
      });
    },

    // PUT /api/student-skills/:id
    updateStudentSkill(id, data) {
      return request(db => {
        const user = currentUser(db);
        const record = db.studentSkills.find(s => s._id === id && s.studentId === user._id);
        if (!record) fail("Skill not found.", 404);
        if (data.proficiency !== undefined) {
          if (!["Beginner", "Intermediate", "Advanced"].includes(data.proficiency)) fail("Choose a valid proficiency level.");
          record.proficiency = data.proficiency;
        }
        if (data.progress !== undefined) {
          const p = Number(data.progress);
          if (!(p >= 0 && p <= 100)) fail("Progress must be between 0 and 100.");
          record.progress = p;
        }
        saveDB(db);
        return record;
      });
    },

    // DELETE /api/student-skills/:id
    deleteStudentSkill(id) {
      return request(db => {
        const user = currentUser(db);
        db.studentSkills = db.studentSkills.filter(s => !(s._id === id && s.studentId === user._id));
        saveDB(db);
        return { message: "Skill removed" };
      });
    },

    // =========== BOOKS ===========

    // GET /api/books?search=&category=
    getBooks(params = {}) {
      return request(db => {
        const q = (params.search || "").trim().toLowerCase();
        return db.books.filter(b => {
          const matchesSearch = !q || [b.title, b.author, b.isbn, b.category].some(f => f.toLowerCase().includes(q));
          const matchesCategory = !params.category || params.category === "All" || b.category === params.category;
          return matchesSearch && matchesCategory;
        });
      });
    },

    // GET /api/books/:id
    getBook(id) {
      return request(db => {
        const book = db.books.find(b => b._id === id);
        if (!book) fail("Book not found.", 404);
        return book;
      });
    },

    // Shared validation for create/update book
    _validateBook(data) {
      if (!data.title || !data.title.trim()) fail("Title is required.");
      if (!data.author || !data.author.trim()) fail("Author is required.");
      if (!data.category || !data.category.trim()) fail("Category is required.");
      if (!/^[0-9-]{10,17}$/.test(data.isbn || "")) fail("ISBN must be 10–17 digits/hyphens.");
      const total = Number(data.totalCopies), avail = Number(data.availableCopies);
      if (!(Number.isInteger(total) && total >= 0)) fail("Total copies must be a whole number ≥ 0.");
      if (!(Number.isInteger(avail) && avail >= 0 && avail <= total)) fail("Available copies must be between 0 and total copies.");
      if (data.readUrl && !/^https?:\/\/\S+$/.test(data.readUrl.trim())) fail("Online reading link must start with http:// or https://");
    },

    // The book fields the admin form can set (shared by create/update)
    _bookFields(data) {
      return {
        title: data.title.trim(), author: data.author.trim(), category: data.category.trim(),
        description: (data.description || "").trim(), isbn: data.isbn, image: (data.image || "").trim(),
        totalCopies: Number(data.totalCopies), availableCopies: Number(data.availableCopies),
        readTitle: (data.readTitle || "").trim(), readUrl: (data.readUrl || "").trim()
      };
    },

    // POST /api/books (admin)
    createBook(data) {
      return request(db => {
        requireAdmin(db);
        this._validateBook(data);
        if (db.books.some(b => b.isbn === data.isbn)) fail("A book with this ISBN already exists.", 409);
        const book = { _id: newId("b"), ...this._bookFields(data) };
        db.books.push(book);
        saveDB(db);
        return book;
      });
    },

    // PUT /api/books/:id (admin)
    updateBook(id, data) {
      return request(db => {
        requireAdmin(db);
        const book = db.books.find(b => b._id === id);
        if (!book) fail("Book not found.", 404);
        this._validateBook(data);
        if (db.books.some(b => b.isbn === data.isbn && b._id !== id)) fail("Another book already uses this ISBN.", 409);
        Object.assign(book, this._bookFields(data));
        saveDB(db);
        return book;
      });
    },

    // DELETE /api/books/:id (admin)
    deleteBook(id) {
      return request(db => {
        requireAdmin(db);
        if (db.borrowRecords.some(r => r.bookId === id && r.status === "borrowed")) {
          fail("This book is currently borrowed. It can be deleted after all copies are returned.");
        }
        db.books = db.books.filter(b => b._id !== id);
        saveDB(db);
        return { message: "Book deleted" };
      });
    },

    // =========== BORROWING ===========

    // POST /api/borrow   body: { bookId }
    borrowBook(bookId) {
      return request(db => {
        const user = currentUser(db);
        if (user.role !== "student") fail("Only students can borrow books.", 403);
        const book = db.books.find(b => b._id === bookId);
        if (!book) fail("Book not found.", 404);
        if (book.availableCopies <= 0) fail("No copies available right now.");
        const active = db.borrowRecords.filter(r => r.studentId === user._id && r.status === "borrowed");
        if (active.some(r => r.bookId === bookId)) fail("You already have this book.");
        if (active.length >= MAX_BORROWS) fail(`You can borrow at most ${MAX_BORROWS} books at a time.`);

        const now = new Date();
        const due = new Date();
        due.setDate(due.getDate() + BORROW_DAYS);
        const record = { _id: newId("br"), studentId: user._id, bookId, borrowDate: now.toISOString(),
          dueDate: due.toISOString(), returnDate: null, status: "borrowed" };
        db.borrowRecords.push(record);
        book.availableCopies -= 1;
        saveDB(db);
        return record;
      });
    },

    // PUT /api/borrow/:id/return
    returnBook(recordId) {
      return request(db => {
        const user = currentUser(db);
        const record = db.borrowRecords.find(r => r._id === recordId);
        if (!record) fail("Borrow record not found.", 404);
        // students can only return their own books; admins can mark any book returned
        if (user.role !== "admin" && record.studentId !== user._id) fail("Not allowed.", 403);
        if (record.status === "returned") fail("This book was already returned.");
        record.status = "returned";
        record.returnDate = new Date().toISOString();
        const book = db.books.find(b => b._id === record.bookId);
        if (book) book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
        saveDB(db);
        return record;
      });
    },

    // GET /api/borrow/my-books  (current + history, newest first, with book info)
    getMyBooks() {
      return request(db => {
        const user = currentUser(db);
        return db.borrowRecords
          .filter(r => r.studentId === user._id)
          .sort((a, b) => new Date(b.borrowDate) - new Date(a.borrowDate))
          .map(r => ({ ...withStatus(r), book: db.books.find(b => b._id === r.bookId) || { title: "Deleted book", author: "" } }));
      });
    },

    // GET /api/borrow  (admin: all records)
    getAllBorrows() {
      return request(db => {
        requireAdmin(db);
        return db.borrowRecords
          .sort((a, b) => new Date(b.borrowDate) - new Date(a.borrowDate))
          .map(r => ({
            ...withStatus(r),
            book: db.books.find(b => b._id === r.bookId) || { title: "Deleted book" },
            student: publicUser(db.users.find(u => u._id === r.studentId) || { name: "Deleted user" })
          }));
      });
    },

    // =========== LEARNING GOALS ===========

    // GET /api/goals
    getGoals() {
      return request(db => {
        const user = currentUser(db);
        return db.goals.filter(g => g.studentId === user._id)
          .sort((a, b) => new Date(a.targetDate) - new Date(b.targetDate));
      });
    },

    _validateGoal(data) {
      if (!data.title || data.title.trim().length < 3) fail("Goal title must be at least 3 characters.");
      if (!data.targetDate || isNaN(new Date(data.targetDate))) fail("Please choose a valid target date.");
      const p = Number(data.progress);
      if (!(p >= 0 && p <= 100)) fail("Progress must be between 0 and 100.");
    },

    // POST /api/goals
    createGoal(data) {
      return request(db => {
        const user = currentUser(db);
        this._validateGoal(data);
        const progress = Number(data.progress);
        const goal = { _id: newId("g"), studentId: user._id, title: data.title.trim(), description: (data.description || "").trim(),
          targetDate: new Date(data.targetDate).toISOString(), progress,
          status: progress >= 100 ? "completed" : "in-progress" };
        db.goals.push(goal);
        saveDB(db);
        return goal;
      });
    },

    // PUT /api/goals/:id
    updateGoal(id, data) {
      return request(db => {
        const user = currentUser(db);
        const goal = db.goals.find(g => g._id === id && g.studentId === user._id);
        if (!goal) fail("Goal not found.", 404);
        const merged = { ...goal, ...data };
        this._validateGoal(merged);
        goal.title = merged.title.trim();
        goal.description = (merged.description || "").trim();
        goal.targetDate = new Date(merged.targetDate).toISOString();
        goal.progress = Number(merged.progress);
        // status follows progress unless explicitly set
        goal.status = data.status || (goal.progress >= 100 ? "completed" : "in-progress");
        if (goal.status === "completed") goal.progress = 100;
        saveDB(db);
        return goal;
      });
    },

    // DELETE /api/goals/:id
    deleteGoal(id) {
      return request(db => {
        const user = currentUser(db);
        db.goals = db.goals.filter(g => !(g._id === id && g.studentId === user._id));
        saveDB(db);
        return { message: "Goal deleted" };
      });
    },

    // =========== RECOMMENDATIONS ===========

    // GET /api/recommendations  (latest saved recommendation, or null)
    getRecommendations() {
      return request(db => {
        const user = currentUser(db);
        const mine = db.recommendations.filter(r => r.studentId === user._id);
        return mine.length ? mine[mine.length - 1] : null;
      });
    },

    // POST /api/recommendations/generate   body: { goalId?, track? }
    generateRecommendations(options = {}) {
      return request(db => {
        const user = currentUser(db);
        const goals = db.goals.filter(g => g.studentId === user._id);
        const goal = goals.find(g => g._id === options.goalId)
          || goals.find(g => g.status !== "completed" && Recommender.detectTrack(g).name !== "Software Engineer")
          || goals.find(g => g.status !== "completed")
          || null;

        const result = Recommender.generate({
          goal,
          trackName: options.track,
          studentSkills: populateStudentSkills(db, user._id),
          borrowRecords: db.borrowRecords.filter(r => r.studentId === user._id),
          books: db.books,
          resources: db.resources
        });

        const rec = { _id: newId("rec"), studentId: user._id, ...result, createdAt: new Date().toISOString() };
        db.recommendations.push(rec);
        // keep only the last 5 per student so storage doesn't grow forever
        const mine = db.recommendations.filter(r => r.studentId === user._id);
        if (mine.length > 5) db.recommendations = db.recommendations.filter(r => r !== mine[0]);
        // Point the roadmap at this track if the student hasn't chosen one yet
        if (!db.roadmapProgress[user._id]) db.roadmapProgress[user._id] = { track: result.track, completed: [] };
        saveDB(db);
        return rec;
      });
    },

    // =========== ROADMAP ===========

    // GET /api/roadmap
    getRoadmap() {
      return request(db => {
        const user = currentUser(db);
        let progress = db.roadmapProgress[user._id];
        if (!progress) {
          // No roadmap yet -> pick a track from the student's first open goal
          const goal = db.goals.find(g => g.studentId === user._id && g.status !== "completed");
          progress = { track: Recommender.detectTrack(goal).name, completed: [] };
          db.roadmapProgress[user._id] = progress;
          saveDB(db);
        }
        const track = Recommender.getTrack(progress.track);
        const skills = populateStudentSkills(db, user._id);
        const steps = track.steps.concat(track.project).map(name => {
          const s = skills.find(k => k.name.toLowerCase() === name.toLowerCase());
          return { name, completed: progress.completed.includes(name), trackerProgress: s ? s.progress : null };
        });
        return { track: track.name, steps, tracks: Recommender.TRACKS.map(t => t.name) };
      });
    },

    // PUT /api/roadmap   body: { track?, step?, completed? }
    updateRoadmap(data) {
      return request(db => {
        const user = currentUser(db);
        const progress = db.roadmapProgress[user._id] || { track: Recommender.getTrack().name, completed: [] };
        if (data.track && data.track !== progress.track) {
          progress.track = Recommender.getTrack(data.track).name;
          progress.completed = []; // new track -> fresh start
        }
        if (data.step) {
          progress.completed = progress.completed.filter(s => s !== data.step);
          if (data.completed) progress.completed.push(data.step);
        }
        db.roadmapProgress[user._id] = progress;
        saveDB(db);
        return progress;
      });
    },

    // =========== LEARNING RESOURCES ===========

    // GET /api/resources
    getResources() {
      return request(db => db.resources.slice());
    },

    _validateResource(data) {
      if (!data.title || !data.title.trim()) fail("Title is required.");
      if (!/^https?:\/\/\S+$/.test(data.url || "")) fail("URL must start with http:// or https://");
      if (!data.skill || !data.skill.trim()) fail("Related skill is required.");
    },

    // POST /api/resources (admin)
    createResource(data) {
      return request(db => {
        requireAdmin(db);
        this._validateResource(data);
        const r = { _id: newId("r"), title: data.title.trim(), url: data.url.trim(), skill: data.skill.trim(), type: data.type || "Tutorial" };
        db.resources.push(r);
        saveDB(db);
        return r;
      });
    },

    // PUT /api/resources/:id (admin)
    updateResource(id, data) {
      return request(db => {
        requireAdmin(db);
        const r = db.resources.find(x => x._id === id);
        if (!r) fail("Resource not found.", 404);
        this._validateResource(data);
        Object.assign(r, { title: data.title.trim(), url: data.url.trim(), skill: data.skill.trim(), type: data.type || "Tutorial" });
        saveDB(db);
        return r;
      });
    },

    // DELETE /api/resources/:id (admin)
    deleteResource(id) {
      return request(db => {
        requireAdmin(db);
        db.resources = db.resources.filter(r => r._id !== id);
        saveDB(db);
        return { message: "Resource deleted" };
      });
    },

    // =========== ADMIN ===========

    // GET /api/admin/users   (each user + skillCount, avgProgress, activeBorrows)
    getUsers() {
      return http("GET", "/admin/users");
    },

    // PUT /api/admin/users/:id
    updateUser(id, data) {
      return http("PUT", "/admin/users/" + encodeURIComponent(id), data);
    },

    // DELETE /api/admin/users/:id
    deleteUser(id) {
      return http("DELETE", "/admin/users/" + encodeURIComponent(id));
    },

    // (still mock until Stage 7)
    // GET /api/admin/stats
    getAdminStats() {
      return request(db => {
        requireAdmin(db);
        const students = db.users.filter(u => u.role === "student");
        const active = db.borrowRecords.filter(r => r.status === "borrowed");

        // Popular books = most borrowed overall
        const counts = {};
        db.borrowRecords.forEach(r => { counts[r.bookId] = (counts[r.bookId] || 0) + 1; });
        const popularBooks = Object.entries(counts)
          .map(([bookId, count]) => ({ book: db.books.find(b => b._id === bookId), count }))
          .filter(x => x.book)
          .sort((a, b) => b.count - a.count)
          .slice(0, 6);

        // Skill statistics: how many students have each skill + average progress
        const skillStats = db.skills.map(skill => {
          const rows = db.studentSkills.filter(s => s.skillId === skill._id);
          const avg = rows.length ? Math.round(rows.reduce((t, s) => t + s.progress, 0) / rows.length) : 0;
          return { name: skill.name, category: skill.category, students: rows.length, avgProgress: avg };
        }).filter(s => s.students > 0).sort((a, b) => b.students - a.students || b.avgProgress - a.avgProgress);

        return {
          totalStudents: students.length,
          totalBooks: db.books.length,
          totalCopies: db.books.reduce((t, b) => t + b.totalCopies, 0),
          availableCopies: db.books.reduce((t, b) => t + b.availableCopies, 0),
          activeBorrows: active.length,
          overdue: active.filter(r => new Date(r.dueDate) < new Date()).length,
          totalResources: db.resources.length,
          popularBooks,
          skillStats
        };
      });
    },

    // (prototype only) restore the original sample data
    resetDemoData() {
      localStorage.removeItem(DB_KEY);
      loadDB();
    }
  };
})();
