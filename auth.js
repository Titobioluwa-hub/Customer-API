// auth.js is loaded on EVERY page. It holds the shared helpers
// (API_URL, api(), notify(), esc()) and the login/register logic.

const API_URL = "http://127.0.0.1:8000"; // where your FastAPI app runs

// The logged-in user ({id, username, email}) lives in localStorage
const user = JSON.parse(localStorage.getItem("user") || "null");
const $ = (id) => document.getElementById(id);

// One function for every request so error handling lives in one place
async function api(path, method = "GET", body = null) {
  const options = { method, headers: { "Content-Type": "application/json" } };
  if (body) options.body = JSON.stringify(body);
  const response = await fetch(API_URL + path, options);
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const detail = data && data.detail; // FastAPI error format
    throw new Error(typeof detail === "string" ? detail : "Something went wrong. Check your input.");
  }
  return data;
}

function notify(text, isError = false) {
  const box = $("message");
  box.textContent = text;
  box.className = isError ? "error" : "";
  box.hidden = false;
  setTimeout(() => (box.hidden = true), 4000);
}

// Makes server text safe before putting it in innerHTML
function esc(text) {
  const div = document.createElement("div");
  div.textContent = text ?? "";
  return div.innerHTML;
}

// Runs handler(data, form) on submit; errors show as messages
function onSubmit(id, handler) {
  $(id).addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    try { await handler(data, e.target); } catch (err) { notify(err.message, true); }
  });
}

// Call this at the top of any page that needs a logged-in user
function requireLogin() {
  if (!user) window.location.href = "index.html";
}

function logout() {
  localStorage.removeItem("user");
  window.location.href = "index.html";
}

// ---------- Page setup ----------
if ($("logout")) {                      // pages with the header
  requireLogin();
  $("logout").addEventListener("click", logout);
  if (user) $("who").textContent = user.username;
}

if ($("login-form")) {                  // index.html only
  if (user) window.location.href = "dashboard.html";

  onSubmit("register-form", async (data, form) => {
    await api("/register", "POST", data);
    form.reset();
    notify("Account created. You can log in now.");
  });

  onSubmit("login-form", async (data) => {
    const loggedIn = await api("/login", "POST", data);
    localStorage.setItem("user", JSON.stringify(loggedIn));
    window.location.href = "dashboard.html";
  });
}