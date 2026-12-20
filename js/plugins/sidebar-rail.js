// Collapsed sidebar ("rail") helpers, desktop only:
//  - Tooltip with the link label on hover/focus (the label itself stays visually hidden but accessible).
//  - Flyout panel for submenu parents, since inline submenus are hidden in the rail.
// Works with the standard markup; disable the flyout with <aside class="sidebar" data-mi-flyout="false">.
const PARENT = '[data-bs-toggle="collapse"]';
const CLOSE_DELAY = 150;
const GAP = 8;
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let uid = 0;

// A sidebar link that opens an offcanvas or modal is hidden by the time that panel closes,
// so Bootstrap cannot give the focus back to it: send it to a visible element instead.
export function returnFocusTo(link, el) {
  const type = link.dataset.bsToggle;
  if (type !== "offcanvas" && type !== "modal") return;
  const panel = document.querySelector(link.dataset.bsTarget || link.getAttribute("href"));
  panel?.addEventListener(`hidden.bs.${type}`, () => el.focus({ preventScroll: true }), { once: true });
}

export function initSidebarRail({ sidebar, isRail, mobileQuery }) {
  const flyoutEnabled = sidebar.dataset.miFlyout !== "false";
  const canHover = window.matchMedia("(hover: hover)");
  const isRTL = () => getComputedStyle(sidebar).direction === "rtl";

  // Horizontal position next to the rail (respects RTL)
  function placeBeside(el, top) {
    const rail = sidebar.getBoundingClientRect();
    const maxTop = window.innerHeight - el.offsetHeight - GAP;
    el.style.top = `${Math.max(GAP, Math.min(top, maxTop))}px`;
    el.style.left = isRTL() ? `${rail.left - GAP - el.offsetWidth}px` : `${rail.right + GAP}px`;
  }

  const labelOf = (link) => (link.querySelector(":scope > span")?.textContent || link.textContent).trim();
  const isParent = (link) => flyoutEnabled && link.matches(PARENT);

  // ---------- Tooltip ----------
  let tip = null;
  let tipFor = null;

  function showTip(link) {
    if (!isRail() || link === flyoutParent) return;
    const text = labelOf(link);
    if (!text) return;
    if (!tip) {
      tip = document.createElement("div");
      tip.className = "sidebar-tooltip";
      tip.setAttribute("aria-hidden", "true"); // the link already exposes its name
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

  // ---------- Flyout ----------
  let panel = null;
  let flyoutParent = null;
  let openedBy = null; // "hover" | "click"
  let closeTimer = null;

  const submenuOf = (parent) => {
    const ref = parent.getAttribute("data-bs-target") || parent.getAttribute("href") || "";
    return ref.startsWith("#") ? document.getElementById(ref.slice(1)) : null;
  };
  const panelLinks = () => (panel ? [...panel.querySelectorAll(".sidebar-flyout-link")] : []);

  function build(parent, submenu) {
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
      // Links that open a panel: trigger the original, which holds Bootstrap's attributes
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
    panel = build(parent, submenu);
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

    // Back to the real collapse state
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

  // Next focusable element after the parent in document order (Tab out of the flyout)
  function focusAfterParent() {
    const all = [...document.querySelectorAll(FOCUSABLE)].filter(
      (el) => el.offsetParent !== null && !panel.contains(el) && !el.closest("[inert]")
    );
    const next = all[all.indexOf(flyoutParent) + 1];
    closeFlyout();
    next?.focus();
  }

  // ---------- Events ----------
  // Capture on window: runs before Bootstrap's Collapse data-api (a capture listener on document),
  // so the inline submenu does not toggle in the rail
  window.addEventListener(
    "click",
    (e) => {
      const parent = e.target.closest(`.sidebar ${PARENT}`);
      if (parent && isRail() && flyoutEnabled) {
        e.preventDefault();
        e.stopPropagation();
        if (flyoutParent === parent && openedBy === "click") closeFlyout();
        else openFlyout(parent, "click", { focus: e.detail === 0 }); // detail 0 = keyboard activation
        return;
      }
      if (panel && !panel.contains(e.target)) closeFlyout(); // links inside navigate normally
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
    const go = (n) => { e.preventDefault(); links[(n + links.length) % links.length]?.focus(); };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(links.length - 1);
    else if (e.key === "Tab") {
      if (e.shiftKey && i === 0) { e.preventDefault(); closeFlyout({ restoreFocus: true }); }
      else if (!e.shiftKey && i === links.length - 1) { e.preventDefault(); focusAfterParent(); }
    }
  });

  // Anything that moves or changes the rail closes the floating parts
  const reset = () => {
    hideTip();
    closeFlyout();
  };
  sidebar.querySelector(".sidebar-nav")?.addEventListener("scroll", reset, { passive: true });
  window.addEventListener("resize", reset);
  mobileQuery.addEventListener("change", reset);
  new MutationObserver(() => { if (!isRail()) reset(); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
}
