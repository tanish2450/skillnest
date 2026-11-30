/* =========================================================
   auth.js – Login and Register pages
   ========================================================= */

const errorBox = document.getElementById("form-error");
const submitBtn = document.getElementById("submit-btn");

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
}

// After logging in, send each role to its own dashboard
function goHome(user) {
  location.href = user.role === "admin" ? "admin.html" : "dashboard.html";
}

// Disable the button while the "request" is running
function setBusy(busy, text) {
  submitBtn.disabled = busy;
  submitBtn.textContent = text;
}

// ---------- LOGIN ----------
const loginForm = document.getElementById("login-form");
if (loginForm) {
  // Demo buttons fill the form with sample credentials
  document.querySelectorAll("[data-demo]").forEach(btn => {
    btn.addEventListener("click", () => {
      const isAdmin = btn.dataset.demo === "admin";
      loginForm.elements.namedItem("email").value = isAdmin ? "admin@skillnest.com" : "student@skillnest.com";
      loginForm.elements.namedItem("password").value = isAdmin ? "admin123" : "student123";
    });
  });

  loginForm.addEventListener("submit", async e => {
    e.preventDefault();
    errorBox.classList.add("hidden");
    const valid = UI.validateForm(loginForm, {
      email: UI.rules.email,
      password: UI.rules.required("Password")
    });
    if (!valid) return;

    setBusy(true, "Logging in…");
    try {
      const user = await API.login(loginForm.elements.namedItem("email").value, loginForm.elements.namedItem("password").value);
      goHome(user);
    } catch (err) {
      showError(err.message);
      setBusy(false, "Log in");
    }
  });
}

// ---------- REGISTER ----------
const registerForm = document.getElementById("register-form");
if (registerForm) {
  registerForm.addEventListener("submit", async e => {
    e.preventDefault();
    errorBox.classList.add("hidden");
    const valid = UI.validateForm(registerForm, {
      name: UI.rules.minLen("Name", 2),
      email: UI.rules.email,
      department: UI.rules.required("Department"),
      semester: UI.rules.required("Semester"),
      password: UI.rules.minLen("Password", 6),
      confirm: (v, form) => (v === form.elements.namedItem("password").value ? "" : "Passwords do not match.")
    });
    if (!valid) return;

    setBusy(true, "Creating account…");
    try {
      const user = await API.register({
        name: registerForm.elements.namedItem("name").value,
        email: registerForm.elements.namedItem("email").value,
        department: registerForm.elements.namedItem("department").value,
        semester: registerForm.elements.namedItem("semester").value,
        password: registerForm.elements.namedItem("password").value
      });
      goHome(user);
    } catch (err) {
      showError(err.message);
      setBusy(false, "Create account");
    }
  });
}

// Already logged in? Skip the form.
if (API.isLoggedIn()) {
  API.getProfile().then(goHome).catch(err => {
    if (err.status === 401) API.logout(); // expired token -> show the form
  });
}
