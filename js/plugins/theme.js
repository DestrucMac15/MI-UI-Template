// Theme: mode (light | dark | auto, which follows the system), preset color and sidebar style.
// Toggle button: <button data-mi-toggle="theme">. Full picker: see theme-picker.js.
const MODE_KEY = "mi-ui:theme";
const COLOR_KEY = "mi-ui:color";
const SIDEBAR_KEY = "mi-ui:sidebar-style";
const SIDEBAR_STYLES = ["light", "dark", "primary"]; // .sidebar-light (default), .sidebar-dark, .sidebar-primary
const media = window.matchMedia("(prefers-color-scheme: dark)");
const root = document.documentElement;

// Preset colors and their labels, in the order the picker shows them.
// Their values live in $theme-presets (scss/_accent.scss).
export const themeColors = {
  default: "Predeterminado",
  indigo: "Índigo",
  violet: "Violeta",
  pink: "Rosa",
  red: "Rojo",
  orange: "Naranja",
  yellow: "Amarillo",
  green: "Verde",
  teal: "Turquesa",
  slate: "Pizarra",
};

function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function write(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

let mode = read(MODE_KEY) || "auto";

// The app's sidebar is the first one in the page
const getSidebar = () => document.querySelector(".sidebar");

// Current choice: { mode: "light" | "dark" | "auto", color: "default" | "teal" | ...,
//                   sidebar: "light" | "dark" | "primary", or null in a page without sidebar }
export function getTheme() {
  const sidebar = getSidebar();
  return {
    mode,
    color: root.getAttribute("data-mi-color") || "default",
    sidebar: sidebar && (SIDEBAR_STYLES.find((s) => sidebar.classList.contains(`sidebar-${s}`)) || "light"),
  };
}

function notify() {
  document.dispatchEvent(new CustomEvent("mi-ui:theme", { detail: getTheme() }));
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

function applyMode() {
  const resolved = mode === "auto" ? (media.matches ? "dark" : "light") : mode;
  root.setAttribute("data-bs-theme", resolved);
  syncToggleButtons(resolved);
}

export function setTheme(value) {
  mode = value;
  write(MODE_KEY, value);
  applyMode();
  notify();
}

export function toggleTheme() {
  setTheme(root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark");
}

export function setColor(name) {
  if (!Object.hasOwn(themeColors, name)) {
    console.warn(`[mi-ui] setColor: unknown color "${name}"`);
    return;
  }
  write(COLOR_KEY, name);
  root.setAttribute("data-mi-color", name);
  notify();
}

function applySidebar(style) {
  const sidebar = getSidebar();
  if (!sidebar || !SIDEBAR_STYLES.includes(style)) return;
  sidebar.classList.remove(...SIDEBAR_STYLES.map((s) => `sidebar-${s}`));
  sidebar.classList.add(`sidebar-${style}`);
}

export function setSidebarStyle(style) {
  if (!SIDEBAR_STYLES.includes(style)) {
    console.warn(`[mi-ui] setSidebarStyle: unknown style "${style}"`);
    return;
  }
  write(SIDEBAR_KEY, style);
  applySidebar(style);
  notify();
}

let bound = false;
export function initTheme() {
  applyMode();
  applySidebar(read(SIDEBAR_KEY)); // without a stored choice, the class in the HTML is the default
  if (bound) return;
  bound = true;

  // Without a stored choice, data-mi-color on <html> is the app's default color
  const color = read(COLOR_KEY);
  if (color) root.setAttribute("data-mi-color", color);

  media.addEventListener("change", () => mode === "auto" && applyMode());

  document.addEventListener("click", (e) => {
    const btn = e.target.closest('[data-mi-toggle="theme"]');
    if (!btn) return;
    e.preventDefault();
    btn.dataset.miTheme ? setTheme(btn.dataset.miTheme) : toggleTheme(); // data-mi-theme="auto" opcional
  });
}
