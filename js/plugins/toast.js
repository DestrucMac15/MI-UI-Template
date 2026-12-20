// Toast notifications with enter/leave animation and a bottom loading bar.
//
//   MiUI.toast({ title: "Saved", message: "Changes applied.", variant: "success" })
//   MiUI.toast.success("Changes applied.", { title: "Saved" })
//   MiUI.toast({ message: "Stays until closed", autohide: false })
//
// Declarative: <button data-mi-toast='{"title": "Hi", "message": "...", "variant": "info"}'>
//
// Options:
//   title, message   plain text (escaped). Use `html` instead of `message` for trusted markup.
//   variant          primary | success | info | warning | danger | secondary | ... (default "primary")
//   position         top-end (default) | top-start | top-center | bottom-start | bottom-end
//   autohide         true (default): closes when the loading bar completes; false: bar fills and stays
//   duration         ms for the loading bar / auto close (default 5000)
//   progress         show the bottom loading bar (default true)
//   dismissible      show close button (default true)
//   icon             true (default, by variant) | false | custom SVG string

const DEFAULTS = {
  title: "",
  message: "",
  html: null,
  variant: "primary",
  position: "top-end",
  autohide: true,
  duration: 5000,
  progress: true,
  dismissible: true,
  icon: true,
  closeLabel: "Cerrar",
};

const POSITIONS = ["top-start", "top-end", "top-center", "bottom-start", "bottom-end"];

const svg = (d) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

export const ICONS = {
  success: svg('<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>'),
  danger: svg('<circle cx="12" cy="12" r="9"/><path d="m9.5 9.5 5 5m0-5-5 5"/>'),
  warning: svg('<path d="M12 9v4m0 3.5h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>'),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/>'),
  default: svg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>'),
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
  if (opts.html != null) message.innerHTML = opts.html; // trusted markup only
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

// Leave animation, then collapse the gap so the rest of the stack slides smoothly
function hide(el) {
  if (!el || el.dataset.miToastState === "leaving") return;
  el.dataset.miToastState = "leaving";
  el.classList.remove("toast-enter");
  el.classList.add("toast-leave");

  const collapse = () => {
    const h = el.offsetHeight;
    el.style.height = `${h}px`;
    el.style.overflow = "hidden";
    void el.offsetHeight; // reflow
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
    setTimeout(remove, 300); // fallback if transitions are disabled
  };

  const onEnd = (e) => {
    if (e.target !== el) return;
    el.removeEventListener("animationend", onEnd);
    collapse();
  };
  el.addEventListener("animationend", onEnd);
  setTimeout(() => el.isConnected && el.dataset.miToastState === "leaving" && !el.style.height && collapse(), 450); // fallback
}

export function toast(options = {}) {
  const opts = { ...DEFAULTS, ...(typeof options === "string" ? { message: options } : options) };
  const el = build(opts);
  stackFor(opts.position).appendChild(el);

  el.addEventListener("click", (e) => {
    if (e.target.closest("[data-mi-toast-close]")) hide(el);
  });

  // Auto close exactly when the loading bar finishes (pauses with it on hover/focus)
  const bar = el.querySelector(".toast-progress");
  if (opts.autohide) {
    if (bar) bar.addEventListener("animationend", () => hide(el), { once: true });
    else setTimeout(() => hide(el), opts.duration);
  }

  el.dispatchEvent(new CustomEvent("mi:toast:shown", { bubbles: true }));
  return { element: el, hide: () => hide(el) };
}

// Shortcuts: MiUI.toast.success("msg", { title: "..." })
["primary", "secondary", "success", "info", "warning", "danger"].forEach((variant) => {
  toast[variant] = (message, options = {}) => toast({ ...options, message, variant });
});

toast.hide = hide;
toast.defaults = DEFAULTS; // change globally, e.g. MiUI.toast.defaults.position = "top-end"

let bound = false;
export function initToasts() {
  if (bound) return;
  bound = true;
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
