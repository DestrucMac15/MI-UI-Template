// Sidebar: collapse on desktop (remembered), off-canvas drawer on mobile.
// Toggle button: <button data-mi-toggle="sidebar" aria-label="Menu">
// Close button:  injected automatically on mobile (or add your own [data-mi-dismiss="sidebar"])
import { initSidebarRail, returnFocusTo } from "./sidebar-rail.js";

const KEY = "mi-ui:sidebar-collapsed";
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Breakpoint comes from SCSS ($sidebar-breakpoint → --mi-sidebar-breakpoint) to keep CSS and JS in sync
function mobileQuery() {
  const bp = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--mi-sidebar-breakpoint")) || 992;
  return window.matchMedia(`(max-width: ${bp - 0.02}px)`);
}

const closeIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

let bound = false;

export function initSidebar() {
  if (bound) return;
  const body = document.body;
  const sidebar = document.querySelector(".sidebar");
  if (!sidebar) return;
  bound = true;

  const MOBILE = mobileQuery();
  if (!sidebar.id) sidebar.id = "mi-sidebar";
  let lastTrigger = null;

  // Restore desktop preference
  try {
    if (localStorage.getItem(KEY) === "1" && !MOBILE.matches) body.classList.add("sidebar-collapsed");
  } catch {}

  // Backdrop (mobile)
  let backdrop = document.querySelector(".sidebar-backdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.className = "sidebar-backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    (document.querySelector(".page") || body).appendChild(backdrop);
  }

  // Visible close button next to the drawer (Tailwind UI pattern)
  if (!sidebar.querySelector('[data-mi-dismiss="sidebar"]')) {
    const close = document.createElement("button");
    close.type = "button";
    close.className = "sidebar-close";
    close.dataset.miDismiss = "sidebar";
    close.setAttribute("aria-label", sidebar.dataset.miCloseLabel || "Cerrar menú");
    close.innerHTML = closeIcon;
    sidebar.appendChild(close);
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
    // Closed drawer is off-screen: keep it out of the tab order and screen readers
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
        try { localStorage.setItem(KEY, collapsed ? "1" : "0"); } catch {}
        syncA11y();
      }
      return;
    }

    if (e.target.closest('[data-mi-dismiss="sidebar"]') || e.target === backdrop) {
      close();
      return;
    }

    // Navigating from the drawer closes it (submenu toggles excluded)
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
    // Focus trap inside the open drawer
    if (e.key === "Tab") {
      const items = [...sidebar.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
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

  // Switching to desktop clears the mobile state
  MOBILE.addEventListener("change", () => {
    body.classList.remove("sidebar-open");
    syncA11y();
  });

  syncA11y();

  // Collapsed rail (desktop): label tooltips + submenu flyouts
  initSidebarRail({
    sidebar,
    mobileQuery: MOBILE,
    isRail: () => body.classList.contains("sidebar-collapsed") && !MOBILE.matches,
  });

  // Mark the link matching the current URL as active (handy when views have no logic)
  const path = location.pathname.replace(/\/$/, "");
  document.querySelectorAll(".sidebar-link[href]").forEach((a) => {
    if (a.getAttribute("href").startsWith("#")) return; // skip anchors and submenu toggles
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
