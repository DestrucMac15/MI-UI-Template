// js/index.js
import * as bootstrap from "bootstrap";

// js/plugins/sidebar-rail.js
var PARENT = '[data-bs-toggle="collapse"]';
var CLOSE_DELAY = 150;
var GAP = 8;
var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
var uid = 0;
function returnFocusTo(link, el) {
  const type = link.dataset.bsToggle;
  if (type !== "offcanvas" && type !== "modal") return;
  const panel = document.querySelector(link.dataset.bsTarget || link.getAttribute("href"));
  panel?.addEventListener(`hidden.bs.${type}`, () => el.focus({ preventScroll: true }), { once: true });
}
function initSidebarRail({ sidebar, isRail, mobileQuery: mobileQuery2 }) {
  const flyoutEnabled = sidebar.dataset.miFlyout !== "false";
  const canHover = window.matchMedia("(hover: hover)");
  const isRTL = () => getComputedStyle(sidebar).direction === "rtl";
  function placeBeside(el, top) {
    const rail = sidebar.getBoundingClientRect();
    const maxTop = window.innerHeight - el.offsetHeight - GAP;
    el.style.top = `${Math.max(GAP, Math.min(top, maxTop))}px`;
    el.style.left = isRTL() ? `${rail.left - GAP - el.offsetWidth}px` : `${rail.right + GAP}px`;
  }
  const labelOf = (link) => (link.querySelector(":scope > span")?.textContent || link.textContent).trim();
  const isParent = (link) => flyoutEnabled && link.matches(PARENT);
  let tip = null;
  let tipFor = null;
  function showTip(link) {
    if (!isRail() || link === flyoutParent) return;
    const text = labelOf(link);
    if (!text) return;
    if (!tip) {
      tip = document.createElement("div");
      tip.className = "sidebar-tooltip";
      tip.setAttribute("aria-hidden", "true");
      document.body.appendChild(tip);
    }
    tip.textContent = text;
    tipFor = link;
    const r = link.getBoundingClientRect();
    placeBeside(tip, r.top + r.height / 2 - tip.offsetHeight / 2);
    tip.classList.add("show");
  }
  function hideTip() {
    tipFor = null;
    tip?.classList.remove("show");
  }
  let panel = null;
  let flyoutParent = null;
  let openedBy = null;
  let closeTimer = null;
  const submenuOf = (parent) => {
    const ref = parent.getAttribute("data-bs-target") || parent.getAttribute("href") || "";
    return ref.startsWith("#") ? document.getElementById(ref.slice(1)) : null;
  };
  const panelLinks = () => panel ? [...panel.querySelectorAll(".sidebar-flyout-link")] : [];
  function build3(parent, submenu) {
    const id = `mi-flyout-${++uid}`;
    const nav = document.createElement("nav");
    nav.className = "sidebar-flyout";
    nav.id = id;
    nav.setAttribute("aria-labelledby", `${id}-title`);
    const header = document.createElement("div");
    header.className = "sidebar-flyout-header";
    header.id = `${id}-title`;
    header.textContent = labelOf(parent);
    const list = document.createElement("ul");
    submenu.querySelectorAll("a.sidebar-link[href]").forEach((src) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "sidebar-flyout-link";
      a.href = src.getAttribute("href");
      a.textContent = labelOf(src);
      if (src.classList.contains("active")) a.classList.add("active");
      if (src.hasAttribute("aria-current")) a.setAttribute("aria-current", src.getAttribute("aria-current"));
      if (src.dataset.bsToggle) {
        a.setAttribute("role", "button");
        a.addEventListener("click", (e) => {
          e.preventDefault();
          closeFlyout({ restoreFocus: true });
          returnFocusTo(src, parent);
          src.click();
        });
      }
      li.appendChild(a);
      list.appendChild(li);
    });
    nav.append(header, list);
    return nav;
  }
  function openFlyout(parent, how, { focus = false } = {}) {
    clearTimeout(closeTimer);
    if (flyoutParent === parent) {
      if (how === "click") openedBy = "click";
      if (focus) panelLinks()[0]?.focus();
      return;
    }
    closeFlyout();
    const submenu = submenuOf(parent);
    if (!submenu) return;
    hideTip();
    panel = build3(parent, submenu);
    document.body.appendChild(panel);
    flyoutParent = parent;
    openedBy = how;
    parent.dataset.miControls = parent.getAttribute("aria-controls") || "";
    parent.setAttribute("aria-controls", panel.id);
    parent.setAttribute("aria-expanded", "true");
    placeBeside(panel, parent.getBoundingClientRect().top);
    requestAnimationFrame(() => panel?.classList.add("show"));
    if (focus) panelLinks()[0]?.focus();
  }
  function closeFlyout({ restoreFocus = false } = {}) {
    clearTimeout(closeTimer);
    if (!panel) return;
    const parent = flyoutParent;
    const submenu = submenuOf(parent);
    panel.remove();
    panel = null;
    flyoutParent = null;
    openedBy = null;
    if (parent.dataset.miControls) parent.setAttribute("aria-controls", parent.dataset.miControls);
    else parent.removeAttribute("aria-controls");
    delete parent.dataset.miControls;
    parent.setAttribute("aria-expanded", String(!!submenu?.classList.contains("show")));
    if (restoreFocus) parent.focus({ preventScroll: true });
  }
  const scheduleClose = () => {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => closeFlyout(), CLOSE_DELAY);
  };
  function focusAfterParent() {
    const all = [...document.querySelectorAll(FOCUSABLE)].filter(
      (el) => el.offsetParent !== null && !panel.contains(el) && !el.closest("[inert]")
    );
    const next = all[all.indexOf(flyoutParent) + 1];
    closeFlyout();
    next?.focus();
  }
  window.addEventListener(
    "click",
    (e) => {
      const parent = e.target.closest(`.sidebar ${PARENT}`);
      if (parent && isRail() && flyoutEnabled) {
        e.preventDefault();
        e.stopPropagation();
        if (flyoutParent === parent && openedBy === "click") closeFlyout();
        else openFlyout(parent, "click", { focus: e.detail === 0 });
        return;
      }
      if (panel && !panel.contains(e.target)) closeFlyout();
    },
    true
  );
  sidebar.addEventListener("pointerover", (e) => {
    const link = e.target.closest(".sidebar-link");
    if (!link || !isRail() || link.contains(e.relatedTarget)) return;
    if (isParent(link) && canHover.matches) openFlyout(link, "hover");
    else showTip(link);
  });
  sidebar.addEventListener("pointerout", (e) => {
    const link = e.target.closest(".sidebar-link");
    if (!link || link.contains(e.relatedTarget)) return;
    if (link === tipFor) hideTip();
    if (link === flyoutParent && openedBy === "hover" && !panel?.contains(e.relatedTarget)) scheduleClose();
  });
  document.addEventListener("pointerover", (e) => {
    if (panel?.contains(e.target)) clearTimeout(closeTimer);
  });
  document.addEventListener("pointerout", (e) => {
    if (!panel?.contains(e.target) || panel.contains(e.relatedTarget)) return;
    if (openedBy === "hover" && !flyoutParent?.contains(e.relatedTarget)) scheduleClose();
  });
  sidebar.addEventListener("focusin", (e) => {
    const link = e.target.closest(".sidebar-link");
    if (link && isRail()) showTip(link);
  });
  sidebar.addEventListener("focusout", hideTip);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      hideTip();
      if (panel && (panel.contains(document.activeElement) || document.activeElement === flyoutParent)) {
        closeFlyout({ restoreFocus: true });
      }
      return;
    }
    if (!panel) return;
    if (document.activeElement === flyoutParent && e.key === "ArrowDown") {
      e.preventDefault();
      panelLinks()[0]?.focus();
      return;
    }
    if (!panel.contains(document.activeElement)) return;
    const links = panelLinks();
    const i = links.indexOf(document.activeElement);
    const go = (n) => {
      e.preventDefault();
      links[(n + links.length) % links.length]?.focus();
    };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(links.length - 1);
    else if (e.key === "Tab") {
      if (e.shiftKey && i === 0) {
        e.preventDefault();
        closeFlyout({ restoreFocus: true });
      } else if (!e.shiftKey && i === links.length - 1) {
        e.preventDefault();
        focusAfterParent();
      }
    }
  });
  const reset = () => {
    hideTip();
    closeFlyout();
  };
  sidebar.querySelector(".sidebar-nav")?.addEventListener("scroll", reset, { passive: true });
  window.addEventListener("resize", reset);
  mobileQuery2.addEventListener("change", reset);
  new MutationObserver(() => {
    if (!isRail()) reset();
  }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
}

// js/plugins/sidebar.js
var KEY = "mi-ui:sidebar-collapsed";
var FOCUSABLE2 = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
function mobileQuery() {
  const bp = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--mi-sidebar-breakpoint")) || 992;
  return window.matchMedia(`(max-width: ${bp - 0.02}px)`);
}
var closeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
var bound = false;
function initSidebar() {
  if (bound) return;
  const body = document.body;
  const sidebar = document.querySelector(".sidebar");
  if (!sidebar) return;
  bound = true;
  const MOBILE = mobileQuery();
  if (!sidebar.id) sidebar.id = "mi-sidebar";
  let lastTrigger = null;
  try {
    if (localStorage.getItem(KEY) === "1" && !MOBILE.matches) body.classList.add("sidebar-collapsed");
  } catch {
  }
  let backdrop = document.querySelector(".sidebar-backdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.className = "sidebar-backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    (document.querySelector(".page") || body).appendChild(backdrop);
  }
  if (!sidebar.querySelector('[data-mi-dismiss="sidebar"]')) {
    const close2 = document.createElement("button");
    close2.type = "button";
    close2.className = "sidebar-close";
    close2.dataset.miDismiss = "sidebar";
    close2.setAttribute("aria-label", sidebar.dataset.miCloseLabel || "Cerrar men\xFA");
    close2.innerHTML = closeIcon;
    sidebar.appendChild(close2);
  }
  const toggles = () => document.querySelectorAll('[data-mi-toggle="sidebar"]');
  const isOpen = () => body.classList.contains("sidebar-open");
  function syncA11y() {
    const mobile = MOBILE.matches;
    const expanded = mobile ? isOpen() : !body.classList.contains("sidebar-collapsed");
    toggles().forEach((t) => {
      t.setAttribute("aria-controls", sidebar.id);
      t.setAttribute("aria-expanded", String(expanded));
    });
    if (mobile && !isOpen()) sidebar.setAttribute("inert", "");
    else sidebar.removeAttribute("inert");
    if (mobile && isOpen()) {
      sidebar.setAttribute("role", "dialog");
      sidebar.setAttribute("aria-modal", "true");
    } else {
      sidebar.removeAttribute("role");
      sidebar.removeAttribute("aria-modal");
    }
  }
  function open(trigger) {
    lastTrigger = trigger || document.activeElement;
    body.classList.add("sidebar-open");
    syncA11y();
    sidebar.querySelector('[data-mi-dismiss="sidebar"]')?.focus({ preventScroll: true });
  }
  function close({ restoreFocus = true } = {}) {
    if (!isOpen()) return;
    body.classList.remove("sidebar-open");
    syncA11y();
    if (restoreFocus && lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
    lastTrigger = null;
  }
  document.addEventListener("click", (e) => {
    const toggle = e.target.closest('[data-mi-toggle="sidebar"]');
    if (toggle) {
      e.preventDefault();
      if (MOBILE.matches) {
        isOpen() ? close() : open(toggle);
      } else {
        const collapsed = body.classList.toggle("sidebar-collapsed");
        try {
          localStorage.setItem(KEY, collapsed ? "1" : "0");
        } catch {
        }
        syncA11y();
      }
      return;
    }
    if (e.target.closest('[data-mi-dismiss="sidebar"]') || e.target === backdrop) {
      close();
      return;
    }
    const link = e.target.closest(".sidebar a[href]");
    if (link && MOBILE.matches && isOpen() && !link.matches('[data-bs-toggle="collapse"]')) {
      if (lastTrigger) returnFocusTo(link, lastTrigger);
      close({ restoreFocus: false });
    }
  });
  document.addEventListener("keydown", (e) => {
    if (!isOpen()) return;
    if (e.key === "Escape") {
      close();
      return;
    }
    if (e.key === "Tab") {
      const items = [...sidebar.querySelectorAll(FOCUSABLE2)].filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  MOBILE.addEventListener("change", () => {
    body.classList.remove("sidebar-open");
    syncA11y();
  });
  syncA11y();
  initSidebarRail({
    sidebar,
    mobileQuery: MOBILE,
    isRail: () => body.classList.contains("sidebar-collapsed") && !MOBILE.matches
  });
  const path = location.pathname.replace(/\/$/, "");
  document.querySelectorAll(".sidebar-link[href]").forEach((a) => {
    if (a.getAttribute("href").startsWith("#")) return;
    const href = new URL(a.href, location.origin).pathname.replace(/\/$/, "");
    if (href && href === path) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
      const sub = a.closest(".collapse");
      if (sub) {
        sub.classList.add("show");
        document.querySelector(`[href="#${sub.id}"],[data-bs-target="#${sub.id}"]`)?.setAttribute("aria-expanded", "true");
      }
    }
  });
}

// js/plugins/theme.js
var MODE_KEY = "mi-ui:theme";
var COLOR_KEY = "mi-ui:color";
var SIDEBAR_KEY = "mi-ui:sidebar-style";
var SIDEBAR_STYLES = ["light", "dark", "primary"];
var media = window.matchMedia("(prefers-color-scheme: dark)");
var root = document.documentElement;
var themeColors = {
  default: "Predeterminado",
  indigo: "\xCDndigo",
  violet: "Violeta",
  pink: "Rosa",
  red: "Rojo",
  orange: "Naranja",
  yellow: "Amarillo",
  green: "Verde",
  teal: "Turquesa",
  slate: "Pizarra"
};
function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
  }
}
var mode = read(MODE_KEY) || "auto";
var getSidebar = () => document.querySelector(".sidebar");
function getTheme() {
  const sidebar = getSidebar();
  return {
    mode,
    color: root.getAttribute("data-mi-color") || "default",
    sidebar: sidebar && (SIDEBAR_STYLES.find((s) => sidebar.classList.contains(`sidebar-${s}`)) || "light")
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
  const resolved = mode === "auto" ? media.matches ? "dark" : "light" : mode;
  root.setAttribute("data-bs-theme", resolved);
  syncToggleButtons(resolved);
}
function setTheme(value) {
  mode = value;
  write(MODE_KEY, value);
  applyMode();
  notify();
}
function toggleTheme() {
  setTheme(root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark");
}
function setColor(name) {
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
function setSidebarStyle(style) {
  if (!SIDEBAR_STYLES.includes(style)) {
    console.warn(`[mi-ui] setSidebarStyle: unknown style "${style}"`);
    return;
  }
  write(SIDEBAR_KEY, style);
  applySidebar(style);
  notify();
}
var bound2 = false;
function initTheme() {
  applyMode();
  applySidebar(read(SIDEBAR_KEY));
  if (bound2) return;
  bound2 = true;
  const color = read(COLOR_KEY);
  if (color) root.setAttribute("data-mi-color", color);
  media.addEventListener("change", () => mode === "auto" && applyMode());
  document.addEventListener("click", (e) => {
    const btn = e.target.closest('[data-mi-toggle="theme"]');
    if (!btn) return;
    e.preventDefault();
    btn.dataset.miTheme ? setTheme(btn.dataset.miTheme) : toggleTheme();
  });
}

// js/plugins/theme-picker.js
var MODES = [
  ["light", "Claro", "ti-sun"],
  ["dark", "Oscuro", "ti-moon"],
  ["auto", "Autom\xE1tico", "ti-device-desktop"]
];
var SIDEBARS = [
  ["light", "Claro"],
  ["dark", "Oscuro"],
  ["primary", "Color"]
];
var uid2 = 0;
function option(name, value, text, visual, onSelect) {
  const label = document.createElement("label");
  label.className = "theme-option";
  const input = document.createElement("input");
  input.type = "radio";
  input.name = name;
  input.value = value;
  input.addEventListener("change", () => onSelect(value));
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
  const id = ++uid2;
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
  const { mode: mode2, color, sidebar } = getTheme();
  document.querySelectorAll(".theme-picker").forEach((picker) => {
    picker.querySelectorAll(".theme-colors input").forEach((el) => {
      el.checked = el.value === color;
    });
    picker.querySelectorAll(".theme-modes input").forEach((el) => {
      el.checked = el.value === mode2;
    });
    picker.querySelectorAll(".theme-sidebars input").forEach((el) => {
      el.checked = el.value === sidebar;
    });
  });
}
var bound3 = false;
function initThemePicker(root2 = document) {
  root2.querySelectorAll("[data-mi-theme-picker]").forEach((host) => {
    if (!host.querySelector(".theme-picker")) render(host);
  });
  sync();
  if (bound3) return;
  bound3 = true;
  document.addEventListener("mi-ui:theme", sync);
}

// js/plugins/toast.js
var DEFAULTS = {
  title: "",
  message: "",
  html: null,
  variant: "primary",
  position: "top-end",
  autohide: true,
  duration: 5e3,
  progress: true,
  dismissible: true,
  icon: true,
  closeLabel: "Cerrar"
};
var POSITIONS = ["top-start", "top-end", "top-center", "bottom-start", "bottom-end"];
var svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
var ICONS = {
  success: svg('<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>'),
  danger: svg('<circle cx="12" cy="12" r="9"/><path d="m9.5 9.5 5 5m0-5-5 5"/>'),
  warning: svg('<path d="M12 9v4m0 3.5h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>'),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/>'),
  default: svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>')
};
function stackFor(position) {
  const pos = POSITIONS.includes(position) ? position : DEFAULTS.position;
  let stack = document.querySelector(`.toast-stack-${pos}`);
  if (!stack) {
    stack = document.createElement("div");
    stack.className = `toast-stack toast-stack-${pos}`;
    document.body.appendChild(stack);
  }
  return stack;
}
function build(opts) {
  const el = document.createElement("div");
  const urgent = opts.variant === "danger" || opts.variant === "warning";
  el.className = `toast show toast-${opts.variant} toast-enter`;
  el.setAttribute("role", urgent ? "alert" : "status");
  el.setAttribute("aria-live", urgent ? "assertive" : "polite");
  el.setAttribute("aria-atomic", "true");
  el.style.setProperty("--mi-toast-duration", `${Math.max(0, Number(opts.duration) || 0)}ms`);
  const body = document.createElement("div");
  body.className = "toast-body";
  if (opts.icon) {
    const icon = document.createElement("span");
    icon.className = "toast-icon";
    icon.innerHTML = typeof opts.icon === "string" ? opts.icon : ICONS[opts.variant] || ICONS.default;
    body.appendChild(icon);
  }
  const content = document.createElement("div");
  content.className = "toast-content";
  const title = document.createElement("p");
  title.className = "toast-title";
  title.textContent = opts.title || "";
  const message = document.createElement("p");
  message.className = "toast-message";
  if (opts.html != null) message.innerHTML = opts.html;
  else message.textContent = opts.message || "";
  content.append(title, message);
  body.appendChild(content);
  if (opts.dismissible) {
    const close = document.createElement("button");
    close.type = "button";
    close.className = "btn-close";
    close.setAttribute("aria-label", opts.closeLabel);
    close.dataset.miToastClose = "";
    body.appendChild(close);
  }
  el.appendChild(body);
  if (opts.progress && opts.duration > 0) {
    const bar = document.createElement("div");
    bar.className = "toast-progress";
    bar.setAttribute("aria-hidden", "true");
    el.appendChild(bar);
  }
  return el;
}
function hide(el) {
  if (!el || el.dataset.miToastState === "leaving") return;
  el.dataset.miToastState = "leaving";
  el.classList.remove("toast-enter");
  el.classList.add("toast-leave");
  const collapse = () => {
    const h = el.offsetHeight;
    el.style.height = `${h}px`;
    el.style.overflow = "hidden";
    void el.offsetHeight;
    el.style.transition = "height .2s ease, margin .2s ease";
    el.style.height = "0px";
    el.style.marginBottom = "0px";
    let removed = false;
    const remove = () => {
      if (removed) return;
      removed = true;
      const stack = el.parentElement;
      el.dispatchEvent(new CustomEvent("mi:toast:hidden", { bubbles: true }));
      el.remove();
      if (stack && !stack.children.length) stack.remove();
    };
    el.addEventListener("transitionend", remove, { once: true });
    setTimeout(remove, 300);
  };
  const onEnd = (e) => {
    if (e.target !== el) return;
    el.removeEventListener("animationend", onEnd);
    collapse();
  };
  el.addEventListener("animationend", onEnd);
  setTimeout(() => el.isConnected && el.dataset.miToastState === "leaving" && !el.style.height && collapse(), 450);
}
function toast(options = {}) {
  const opts = { ...DEFAULTS, ...typeof options === "string" ? { message: options } : options };
  const el = build(opts);
  stackFor(opts.position).appendChild(el);
  el.addEventListener("click", (e) => {
    if (e.target.closest("[data-mi-toast-close]")) hide(el);
  });
  const bar = el.querySelector(".toast-progress");
  if (opts.autohide) {
    if (bar) bar.addEventListener("animationend", () => hide(el), { once: true });
    else setTimeout(() => hide(el), opts.duration);
  }
  el.dispatchEvent(new CustomEvent("mi:toast:shown", { bubbles: true }));
  return { element: el, hide: () => hide(el) };
}
["primary", "secondary", "success", "info", "warning", "danger"].forEach((variant) => {
  toast[variant] = (message, options = {}) => toast({ ...options, message, variant });
});
toast.hide = hide;
toast.defaults = DEFAULTS;
var bound4 = false;
function initToasts() {
  if (bound4) return;
  bound4 = true;
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-mi-toast]");
    if (!trigger) return;
    let opts = {};
    try {
      opts = JSON.parse(trigger.getAttribute("data-mi-toast") || "{}");
    } catch {
      opts = { message: trigger.getAttribute("data-mi-toast") };
    }
    toast(opts);
  });
}

// js/plugins/confirm.js
import { Dropdown } from "bootstrap";
var DEFAULTS2 = {
  title: "\xBFConfirmar esta acci\xF3n?",
  message: "",
  html: null,
  variant: "primary",
  confirmText: "Confirmar",
  cancelText: "Cancelar",
  icon: true
};
var uid3 = 0;
function iconFor({ icon, variant }) {
  if (typeof icon === "string") return icon;
  if (variant === "danger") return ICONS.warning;
  return ICONS[variant] || ICONS.info;
}
function button(text, className, onClick) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = `btn ${className}`;
  el.textContent = text;
  el.addEventListener("click", onClick);
  return el;
}
function build2(opts) {
  const id = `mi-confirm-${++uid3}`;
  const dialog = document.createElement("dialog");
  dialog.className = "confirm";
  dialog.setAttribute("role", "alertdialog");
  dialog.setAttribute("aria-labelledby", `${id}-title`);
  const body = document.createElement("div");
  body.className = "confirm-body";
  if (opts.icon) {
    const icon = document.createElement("span");
    icon.className = `confirm-icon bg-${opts.variant}-soft text-${opts.variant}`;
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = iconFor(opts);
    body.appendChild(icon);
  }
  const title = document.createElement("h2");
  title.className = "confirm-title";
  title.id = `${id}-title`;
  title.textContent = opts.title;
  body.appendChild(title);
  if (opts.html != null || opts.message) {
    const message = document.createElement("div");
    message.className = "confirm-message";
    message.id = `${id}-message`;
    if (opts.html != null) message.innerHTML = opts.html;
    else message.textContent = opts.message;
    dialog.setAttribute("aria-describedby", message.id);
    body.appendChild(message);
  }
  const actions = document.createElement("div");
  actions.className = "confirm-actions";
  const cancel = button(opts.cancelText, "btn-white", () => dialog.close());
  const accept = button(opts.confirmText, `btn-${opts.variant}`, () => dialog.close("confirm"));
  (opts.variant === "danger" ? cancel : accept).autofocus = true;
  actions.append(cancel, accept);
  dialog.append(body, actions);
  return dialog;
}
function returnTarget(opener) {
  const menu = opener?.closest?.(".dropdown-menu");
  const toggle = menu?.parentElement.querySelector('[data-bs-toggle="dropdown"]');
  if (!toggle) return opener;
  Dropdown.getInstance(toggle)?.hide();
  return toggle;
}
function confirm(options = {}, opener = document.activeElement) {
  const opts = { ...DEFAULTS2, ...typeof options === "string" ? { title: options } : options };
  const dialog = build2(opts);
  const focusAfter = returnTarget(opener);
  document.body.appendChild(dialog);
  return new Promise((resolve) => {
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      dialog.remove();
      focusAfter?.focus?.();
      resolve(dialog.returnValue === "confirm");
    }, { once: true });
    dialog.showModal();
  });
}
confirm.defaults = DEFAULTS2;
function parseOptions(el) {
  const raw = el.getAttribute("data-mi-confirm").trim();
  if (!raw) return {};
  if (!raw.startsWith("{")) return raw;
  try {
    return JSON.parse(raw);
  } catch {
    console.warn("[mi-ui] data-mi-confirm must be plain text or valid JSON:", el);
    return {};
  }
}
var confirmed = /* @__PURE__ */ new WeakSet();
async function guard(event, el, opener, replay) {
  if (confirmed.has(el)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (!await confirm(parseOptions(el), opener)) return;
  confirmed.add(el);
  try {
    replay();
  } finally {
    confirmed.delete(el);
  }
}
var bound5 = false;
function initConfirm() {
  if (bound5) return;
  bound5 = true;
  window.addEventListener("click", (e) => {
    const el = e.target.closest?.("[data-mi-confirm]");
    if (el && el.tagName !== "FORM") guard(e, el, el, () => el.click());
  }, true);
  window.addEventListener("submit", (e) => {
    const form = e.target;
    if (!form.hasAttribute?.("data-mi-confirm")) return;
    const { submitter } = e;
    guard(e, form, submitter || document.activeElement, () => form.requestSubmit(submitter));
  }, true);
}

// js/index.js
function initBootstrapData(root2 = document) {
  root2.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) => bootstrap.Tooltip.getOrCreateInstance(el));
  root2.querySelectorAll('[data-bs-toggle="popover"]').forEach((el) => bootstrap.Popover.getOrCreateInstance(el));
}
function init() {
  initTheme();
  initThemePicker();
  initSidebar();
  initBootstrapData();
  initToasts();
  initConfirm();
}
var MiUI = { bootstrap, getTheme, setTheme, toggleTheme, setColor, setSidebarStyle, themeColors, initThemePicker, toast, confirm, init, initBootstrapData };
window.bootstrap = bootstrap;
window.MiUI = Object.assign(window.MiUI || {}, MiUI);
initTheme();
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
var index_default = MiUI;
export {
  bootstrap,
  confirm,
  index_default as default,
  getTheme,
  init,
  initBootstrapData,
  initThemePicker,
  setColor,
  setSidebarStyle,
  setTheme,
  themeColors,
  toast,
  toggleTheme
};
