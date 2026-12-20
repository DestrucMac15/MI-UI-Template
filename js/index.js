// mi-ui bundle: Bootstrap JS + own plugins.
// Works both as a classic <script> (IIFE build) and as an ES module (Vite, webpack...).
// In both cases it exposes window.MiUI and window.bootstrap.
import * as bootstrap from "bootstrap";
import { initSidebar } from "./plugins/sidebar.js";
import { getTheme, initTheme, setColor, setSidebarStyle, setTheme, themeColors, toggleTheme } from "./plugins/theme.js";
import { initThemePicker } from "./plugins/theme-picker.js";
import { toast, initToasts } from "./plugins/toast.js";
import { confirm, initConfirm } from "./plugins/confirm.js";

// Initialize tooltips/popovers declared in the HTML (safe to call more than once)
function initBootstrapData(root = document) {
  root.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) => bootstrap.Tooltip.getOrCreateInstance(el));
  root.querySelectorAll('[data-bs-toggle="popover"]').forEach((el) => bootstrap.Popover.getOrCreateInstance(el));
}

function init() {
  initTheme();
  initThemePicker();
  initSidebar();
  initBootstrapData();
  initToasts();
  initConfirm();
}

const MiUI = { bootstrap, getTheme, setTheme, toggleTheme, setColor, setSidebarStyle, themeColors, initThemePicker, toast, confirm, init, initBootstrapData };

// Explicit globals: an ES module import does not create window variables on its own.
// Merge (not replace) so add-ons loaded earlier keep their API (e.g. MiUI.dataTable).
window.bootstrap = bootstrap;
window.MiUI = Object.assign(window.MiUI || {}, MiUI);

// Apply theme right away (before DOMContentLoaded) to avoid a flash of the wrong theme
initTheme();
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();

export { bootstrap, getTheme, setTheme, toggleTheme, setColor, setSidebarStyle, themeColors, initThemePicker, toast, confirm, init, initBootstrapData };
export default MiUI;
