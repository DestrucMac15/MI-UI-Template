// Dark mode: light | dark | auto (sigue al sistema). Botón: <button data-mi-toggle="theme">
const KEY = "mi-ui:theme";
const media = window.matchMedia("(prefers-color-scheme: dark)");

function stored() {
  try { return localStorage.getItem(KEY) || "auto"; } catch { return "auto"; }
}

function syncToggleButtons(resolved) {
  document.querySelectorAll('[data-mi-toggle="theme"]').forEach((btn) => {
    btn.setAttribute("aria-pressed", String(resolved === "dark"));
    const icon = btn.querySelector("i.ti-moon, i.ti-sun");
    if (icon) {
      icon.classList.toggle("ti-sun", resolved === "dark");
      icon.classList.toggle("ti-moon", resolved !== "dark");
    }
  });
}

function apply(mode) {
  const resolved = mode === "auto" ? (media.matches ? "dark" : "light") : mode;
  document.documentElement.setAttribute("data-bs-theme", resolved);
  syncToggleButtons(resolved);
}

export function setTheme(mode) {
  try { localStorage.setItem(KEY, mode); } catch {}
  apply(mode);
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute("data-bs-theme");
  setTheme(current === "dark" ? "light" : "dark");
}

let bound = false;
export function initTheme() {
  apply(stored());
  if (bound) return;
  bound = true;

  media.addEventListener("change", () => stored() === "auto" && apply("auto"));

  document.addEventListener("click", (e) => {
    const btn = e.target.closest('[data-mi-toggle="theme"]');
    if (!btn) return;
    e.preventDefault();
    btn.dataset.miTheme ? setTheme(btn.dataset.miTheme) : toggleTheme(); // data-mi-theme="auto" opcional
  });
}
