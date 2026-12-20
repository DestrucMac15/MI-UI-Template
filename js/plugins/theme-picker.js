// Theme picker: color, light/dark/auto and sidebar style. Renders inside any empty element, e.g. a settings
// card or an offcanvas panel opened from the sidebar (see the templates). The choice is saved
// in the browser (localStorage).
//
//   <div data-mi-theme-picker></div>
import { getTheme, setColor, setSidebarStyle, setTheme, themeColors } from "./theme.js";

const MODES = [
  ["light", "Claro", "ti-sun"],
  ["dark", "Oscuro", "ti-moon"],
  ["auto", "Automático", "ti-device-desktop"],
];

const SIDEBARS = [
  ["light", "Claro"],
  ["dark", "Oscuro"],
  ["primary", "Color"],
];

let uid = 0;

function option(name, value, text, visual, onSelect) {
  const label = document.createElement("label");
  label.className = "theme-option";

  const input = document.createElement("input");
  input.type = "radio";
  input.name = name;
  input.value = value;
  input.addEventListener("change", () => onSelect(value));
  // Not part of a surrounding form
  input.setAttribute("form", "");

  const content = document.createElement("span");
  content.className = "theme-option-label";
  visual.setAttribute("aria-hidden", "true");
  content.append(visual, text);

  label.append(input, content);
  return label;
}

function group(title, className, options) {
  const fieldset = document.createElement("fieldset");
  const legend = document.createElement("legend");
  legend.textContent = title;
  const list = document.createElement("div");
  list.className = className;
  list.append(...options);
  fieldset.append(legend, list);
  return fieldset;
}

function render(host) {
  const id = ++uid;
  const colors = Object.entries(themeColors).map(([value, text]) => {
    const swatch = document.createElement("span");
    swatch.className = "theme-swatch";
    swatch.dataset.miSwatch = value;
    return option(`mi-color-${id}`, value, text, swatch, setColor);
  });
  const modes = MODES.map(([value, text, icon]) => {
    const i = document.createElement("i");
    i.className = `ti ${icon}`;
    return option(`mi-mode-${id}`, value, text, i, setTheme);
  });

  const sidebars = SIDEBARS.map(([value, text]) => {
    const preview = document.createElement("span");
    preview.className = "theme-sidebar-preview";
    preview.dataset.miSidebar = value;
    return option(`mi-sidebar-${id}`, value, text, preview, setSidebarStyle);
  });

  const picker = document.createElement("div");
  picker.className = "theme-picker";
  picker.append(group("Color", "theme-colors", colors), group("Modo", "theme-modes", modes));
  if (getTheme().sidebar) picker.append(group("Barra lateral", "theme-sidebars", sidebars));
  host.replaceChildren(picker);
}

function sync() {
  const { mode, color, sidebar } = getTheme();
  document.querySelectorAll(".theme-picker").forEach((picker) => {
    picker.querySelectorAll(".theme-colors input").forEach((el) => { el.checked = el.value === color; });
    picker.querySelectorAll(".theme-modes input").forEach((el) => { el.checked = el.value === mode; });
    picker.querySelectorAll(".theme-sidebars input").forEach((el) => { el.checked = el.value === sidebar; });
  });
}

let bound = false;
export function initThemePicker(root = document) {
  root.querySelectorAll("[data-mi-theme-picker]").forEach((host) => {
    if (!host.querySelector(".theme-picker")) render(host);
  });
  sync();
  if (bound) return;
  bound = true;
  document.addEventListener("mi-ui:theme", sync);
}
