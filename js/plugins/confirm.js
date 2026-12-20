// Confirmation dialog on a native <dialog>: focus trap, Escape and stacking over
// an open Bootstrap modal come from the browser's top layer.
//
//   if (await MiUI.confirm({ title: "Delete invoice?", message: "This cannot be undone.", variant: "danger" })) { ... }
//   await MiUI.confirm("Continue?")
//
// Declarative (form, button or link): the action runs only if the user confirms.
//   <form method="post" data-mi-confirm="Delete invoice?">
//   <form method="post" data-mi-confirm='{"title": "Delete invoice?", "variant": "danger"}'>
//
// Options:
//   title, message   plain text (escaped). Use `html` instead of `message` for trusted markup.
//   variant          primary (default) | danger | warning | success | info | ... With "danger" the
//                    cancel button gets the initial focus, so Enter does not destroy anything.
//   confirmText, cancelText
//   icon             true (default, by variant) | false | custom SVG string
import { Dropdown } from "bootstrap";
import { ICONS } from "./toast.js";

const DEFAULTS = {
  title: "¿Confirmar esta acción?",
  message: "",
  html: null,
  variant: "primary",
  confirmText: "Confirmar",
  cancelText: "Cancelar",
  icon: true,
};

let uid = 0;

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

function build(opts) {
  const id = `mi-confirm-${++uid}`;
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
    if (opts.html != null) message.innerHTML = opts.html; // trusted markup only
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

// A dropdown item is hidden once its menu closes: focus must go back to the toggle instead
function returnTarget(opener) {
  const menu = opener?.closest?.(".dropdown-menu");
  const toggle = menu?.parentElement.querySelector('[data-bs-toggle="dropdown"]');
  if (!toggle) return opener;
  Dropdown.getInstance(toggle)?.hide();
  return toggle;
}

export function confirm(options = {}, opener = document.activeElement) {
  const opts = { ...DEFAULTS, ...(typeof options === "string" ? { title: options } : options) };
  const dialog = build(opts);
  const focusAfter = returnTarget(opener);
  document.body.appendChild(dialog);

  return new Promise((resolve) => {
    // The content fills the dialog box, so a click on the dialog itself is a click on the backdrop
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => {
      dialog.remove();
      focusAfter?.focus?.();
      resolve(dialog.returnValue === "confirm");
    }, { once: true });
    dialog.showModal();
  });
}

confirm.defaults = DEFAULTS; // change globally, e.g. MiUI.confirm.defaults.confirmText = "OK"

function parseOptions(el) {
  const raw = el.getAttribute("data-mi-confirm").trim();
  if (!raw) return {};
  if (!raw.startsWith("{")) return raw;
  try {
    return JSON.parse(raw);
  } catch {
    console.warn("[mi-ui] data-mi-confirm must be plain text or valid JSON:", el);
    return {}; // still ask, with the default copy
  }
}

const confirmed = new WeakSet(); // elements whose action is being replayed after a "yes"

// Stop the event, ask, and replay the original action if confirmed
async function guard(event, el, opener, replay) {
  if (confirmed.has(el)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (!(await confirm(parseOptions(el), opener))) return;
  confirmed.add(el);
  try {
    replay();
  } finally {
    confirmed.delete(el);
  }
}

let bound = false;
export function initConfirm() {
  if (bound) return;
  bound = true;
  // Capture on window: runs before Bootstrap's and the app's own handlers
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
