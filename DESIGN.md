# Design System: mi-ui
**Project ID:** Local codebase — `@marco/mi-ui` v0.1.0 (no Stitch project; tokens extracted from `scss/`, CSS variable prefix `--mi-`)

## 1. Visual Theme & Atmosphere

A **clean, confident Tailwind UI–style admin workspace** built on Bootstrap 5. The interface reads like a well-organized control room: a white sidebar with a hairline edge anchors the left side, while the content floats on a cool, near-white canvas. Density is deliberately high (a compact 14px/20px base) so dashboards, tables and KPIs fit on screen, but generous page and card padding keeps everything breathing.

The aesthetic is **modern SaaS minimalism in the Tailwind UI dialect**: the Tailwind slate neutral scale, a single cobalt accent, a 4px spacing rhythm, softly rounded corners, a layered Tailwind shadow scale paired with **ring-1 hairlines** instead of borders, and **solid 2px focus rings with an offset gap**. Hierarchy comes from weight, muted color and spacing — never ornament. Every text/background pairing passes **WCAG AA (4.5:1)**, enforced by automated axe checks in light and dark mode. A full **dark mode** turns the canvas into slate-900 with translucent white hairlines and no drop shadows.

## 2. Color Palette & Roles

### Brand & Semantic
- **Confident Cobalt Blue (#2563eb)** — Primary. Primary buttons, links, focus rings, active tabs, the brand logo tile, selected states, sort arrows.
- **Muted Slate (#64748b)** — Secondary. Neutral actions, secondary text and metadata.
- **Forest Green (#15803d)** — Success. Positive deltas (▲), "online" dots, confirmations.
- **Deep Cyan (#0e7490)** — Info. Informational alerts and neutral notices.
- **Warm Amber (#f59e0b)** — Warning. Pending and cautionary states. The only bright semantic color: always paired with **dark text**.
- **Alert Crimson (#dc2626)** — Danger. Destructive actions, negative deltas (▼), errors.

### Extended Accents (charts, tags, avatars, category coding)
- **Electric Indigo (#4f46e5)**, **Royal Violet (#7c3aed)**, **Deep Raspberry (#be185d)**, **Burnt Orange (#c2410c)**, **Deep Teal (#0f766e)**. Each exists as a full theme color (`.btn-purple`, `.bg-teal`, `.text-pink`, soft variants…) but is used sparingly for categorization, never as a competing primary action.

### Soft Tints (the signature color treatment)
Color is added without noise through **soft variants** (`.badge-soft-*`, `.btn-soft-*`, `.bg-*-soft`): a very pale tint of the hue (~10% strength) as background, a deeper shade of the same hue as text, and a faint inset ring at 20% opacity. In dark mode the background becomes the hue at 12–15% opacity with a lightened text tint. When a raw `.text-*` color is paired with its own soft background, the text is automatically deepened (light) or tinted (dark) to keep AA contrast.

**Preset themes** replace the cobalt accent at runtime (`data-mi-color`): indigo, violet, pink, red, orange, yellow, green, teal and slate. Only the accent and its tints change; neutrals and semantic colors stay. Text on top of the accent is white, or Midnight Ink on light accents (yellow), and always keeps 4.5:1. Where a light accent acts as text or focus ring on a light page, a deeper shade takes over.

### Neutrals (Tailwind slate)
- **Midnight Ink (#0f172a)** — Headings, emphasis text, tooltips.
- **Deep Slate (#1e293b)** — Borders and fills on dark surfaces. (Sidebar active fill: cobalt at 16%.)
- **Steel Slate (#475569)** — Body text.
- **Muted Slate (#64748b)** — Secondary text, labels, form help.
- **Fog Gray (#94a3b8)** — Placeholders, sidebar link text, empty-state icons.
- **Soft Silver (#cbd5e1)** — Input and white-button outlines.
- **Hairline Mist (#e2e8f0)** — Dividers and borders.
- **Pale Frost (#f1f5f9)** — Secondary surfaces, progress tracks, active dropdown items.
- **Snow Slate (#f8fafc)** — Page canvas, table header strips, card and modal footers, hover fills.
- **Pure White (#ffffff)** — Cards, dropdowns, inputs, modals, toasts, default sidebar.

### Dark Mode (`data-bs-theme="dark"`)
- **Slate Night Canvas (#0f172a)** — Page background.
- **Night Panel (#162032)** — Cards, dropdowns, inputs, top bar and other surfaces.
- **Deep Slate (#1e293b)** / **Dusk Slate (#172033)** — Secondary and tertiary surfaces.
- **Abyss Navy (#0b1120)** — Dark sidebar variant, a step deeper than the canvas.
- **Translucent hairlines** — Borders and rings at white/10; input outlines at white/12.
- Body text shifts to **Soft Silver (#cbd5e1)**, headings to **Pure White**. Colored text (`.text-*`, outline buttons, active tabs) uses each hue **lightened 45%**, since the raw hues sit at only 2.2–3.7:1 on slate-900. Drop shadows disappear; elevation is carried by white/10 rings and tonal layering.

## 3. Typography Rules

- **Family:** **Inter**, with stylistic sets `cv11` and `ss01` for clearer digits and antialiased rendering; falls back to the system UI stack. Code uses **JetBrains Mono**.
- **Scale (Tailwind):** Body 14px / 20px line height (`text-sm`), small 12px, large 16px. Headings: H1 30px, H2 24px, H3 20px, H4 18px, H5 16px, H6 14px, line height 1.3.
- **Weights:** Headings, buttons, card titles, table headers, sidebar links and alert titles are **semi-bold (600)**; page titles are **bold (700)**; form labels, badges, nav links, submenu links and status labels are **medium (500)**; body copy is regular (400).
- **Letter-spacing:** H1–H3, page titles, KPI values and the brand name are **tightened (-0.025em)**. The recurring **eyebrow label** (`.subheader`, page pretitles) is 12px semi-bold **uppercase with open tracking (+0.05em)** in muted slate.
- **Numbers:** KPI values use **tabular figures** so columns of metrics align.

## 4. Component Stylings

* **Buttons:** **Gently rounded corners (6px)**, semi-bold text, compact padding (8px × 12px), a whisper-thin `shadow-sm`, icon-and-label laid out inline with a 6px gap. Variants:
  - **Solid** fills in any theme color with white text (dark text on amber).
  - **White** — surface fill, 1px slate-300 outline, faint gray hover; the Tailwind UI "secondary" button.
  - **Soft** — pale tint fill with deep-hue text, no shadow, darker tint on hover.
  - **Ghost** — transparent, muted slate, faint fill on hover, no shadow; used for top-bar icon actions.
  - **Icon** — perfectly square.
  - Focus shows a **solid 2px ring in the button's color, separated by a 2px canvas-colored gap**.
* **Cards/Containers:** **Subtly rounded corners (8px)**, white surface, **no border** — instead a soft `shadow` plus a **ring-1 hairline at slate-900/5**. Body padding 20px × 24px. Headers are at least 64px tall with a hairline bottom divider, a 16px semi-bold title on the left and actions on the right. Footers sit on a Snow Slate strip. Optional **3px colored accent stripe** on top. Tables inside cards (`.card-table`) bleed edge-to-edge with a Snow Slate header strip.
* **KPI / Stat cards:** A 48px rounded (6px) icon tile in a soft tint, a 14px medium muted label, a **30px semi-bold tabular value**, and a **pill-shaped delta chip** (green tint ▲ / red tint ▼).
* **Badges:** Rounded 6px, 12px medium text, 4px × 8px padding. Prefer the **soft** style (pale tint, deep text, 20% inset ring) over solid fills.
* **Inputs/Forms:** White surface, **1px slate-300 outline**, 6px corners, `shadow-sm`, same padding as buttons. Focus turns the outline cobalt and adds a 1px cobalt ring. Labels are medium emphasis text with 6px below; help text is muted. Checkboxes use a 4px radius and an offset 2px focus ring.
* **Tables:** Generous rows (16px vertical, 12px horizontal), semi-bold emphasis headers, hairline row dividers, a barely-there hover tint.
* **Tabs & Pills:** Tabs use the **underline style** — 2px cobalt bottom border on the active tab, 24px gaps. Pills are 6px-rounded with a pale cobalt fill and deeper cobalt text when active.
* **Dropdowns:** White panels with 6px corners, `shadow-lg` plus a ring-1 hairline; items are inset with 4px rounded hover fills and optional leading icons.
* **Modals:** 8px corners, `shadow-xl`, 24px padding, borderless header and a Snow Slate footer strip. Backdrop is slate-500 at 75% with a slight blur.
* **Toasts (notifications):** White 8px-rounded cards with `shadow-lg` + ring, a 24px icon in the accent color, semi-bold title and muted message. A **3px progress bar** in the accent color runs along the bottom as the auto-dismiss timer and **pauses on hover or focus**. They stack in any screen corner (or top-center), slide in from their side with a springy ease, and only fade when reduced motion is requested.
* **Avatars:** **Perfect circles** (or 8px rounded squares), Pale Frost fill with medium Steel Slate initials, 36px by default (24 / 32 / 44 / 56 / 80px sizes). Stacked lists overlap with a surface-colored ring; a status dot sits at the bottom corner.
* **Status dots:** An 8px colored dot inside a 3px halo of the same hue at 20%, with a neutral medium label; an optional **pulsing halo** for live states (disabled under reduced motion).
* **Steps (wizard):** Numbered 32px circles joined by 2px connector lines; the active step gets a cobalt outline, completed steps a solid cobalt fill with a ✓.
* **Empty states:** Centered 48px thin-stroke slate icon, a semi-bold title, a muted line of copy (max ~384px) and an action button 24px below.
* **Iconography:** **Tabler Icons** (5900+ outline icons, MIT) delivered as a webfont in the **light 300 weight (≈1.5px stroke)** (`<i class="ti ti-{name}">`). Icons are line-drawn with rounded caps, always inherit the surrounding text color, and snap to the host component's size: 24px in sidebar links, stat tiles and toasts, 20px in buttons (16px in small buttons), 48px in empty states; elsewhere they scale with the text. Hand-written inline SVGs (`.icon`, 1.5px stroke) remain supported.
* **Loading states:** **Skeletons** are soft slate-200 blocks (white/8% in dark) with small 4px corners and a gentle Tailwind-style pulse; avatars get round skeletons. **Spinners** are thin rings in the current text color over a faint 20% track, sized 24px (16px inside buttons, next to the label).
* **Select & date pickers (forms add-on):** Searchable selects look exactly like inputs when closed; the open list is the same floating panel as dropdowns (6px corners, `shadow-lg` + ring, inset 4px-rounded options, pale cobalt match highlight). Multiple values appear as soft cobalt chips with a divider before the remove ×. The calendar is a white 8px-rounded floating card without the pointer arrow: small muted weekday labels, 6px-rounded days, today in bold cobalt, the selection in solid cobalt and ranges as a continuous pale cobalt band.
* **Tooltips & Progress:** Tooltips are Midnight Ink with 12px text and 6px corners. Progress bars are 8px tall, pill-shaped, on a Pale Frost track.
* **DataTables add-on (`mi-ui.datatables.css`):** Same table look plus a search field with a leading magnifier icon, muted "per page" and info text, faded sort arrows with the current one in cobalt, and cobalt expand chevrons for responsive rows. Inside a card (`.dt-card`), the toolbar and footer are padded like the card body and the footer sits on a Snow Slate strip.
* **Charts add-on (`mi-ui.charts.css` + `mi-ui.charts.js`):** Built on ApexCharts with presets for `area`, `line`, `bar`, `stackedBar`, and `horizontalBar`. Uses the mi-ui semantic palette, Tailwind-style floating tooltips (`shadow-lg`, hairline border, tabular figures), Spanish locale, and automatic `MutationObserver` synchronization when `data-bs-theme` switches between light and dark mode. Includes `.chart-period` segmented pill switches for card headers.

## 5. Layout Principles

- **App shell:** Full-height flex layout — a **256px sidebar** plus a content column. On desktop the sidebar collapses to an **80px icon-only rail**; below the large breakpoint (992px) it becomes a **slide-in drawer** over a slate-900/80 backdrop, with a close button floating just outside the drawer.
- **Sidebar:** **Light** by default (page surface, cobalt active text; turns dark with the page theme), with **dark** (Abyss Navy in both themes) and **brand** (cobalt deepened 20%, translucent white text kept above 4.5:1) variants. The brand is a **horizontal card** (12px corners, hairline border, faint fill) with a 40px **round logo** in a cobalt-to-indigo gradient, an optional teal status dot, the name, a 12px secondary line and an optional vertical-dots affordance. Section headings are 11px semi-bold uppercase muted text followed by a hairline. Links are 8px-rounded, 40px-tall rows with semi-bold muted text and an 18px icon inside a **28px rounded tile**. Hover is a faint fill; the active page gets a cobalt-tinted fill with a cobalt border, a solid cobalt icon tile, a 3px accent bar on the leading edge and a small trailing dot. Badges are pills: soft tints by default; on the dark variant, solid cobalt for primary and bright tints for the rest. Submenus hang from a **thin vertical guide line** aligned under the parent icon, with the active child marked by a 2px bar on that line. In the **icon rail**, labels stay available to screen readers and appear as a **small dark tooltip** beside the icon on hover/focus; submenu parents open a **floating flyout** next to the rail (white panel, 8px corners, `shadow-lg` + ring, muted header, cobalt active item), and a parent whose child page is active keeps the active fill.
- **Top bar:** **64px tall**, sticky, **frosted glass** (surface at 90% opacity, 8px blur, saturation boost), hairline bottom border and `shadow-sm`. Search on the left (max 384px, optionally wrapped in `.topbar-search-wrap` with a leading magnifier icon and a muted `<kbd class="topbar-kbd">Ctrl K</kbd>` shortcut hint), actions pushed right with 8px gaps (including dynamic moon/sun theme toggle, notification dropdown with `.topbar-dot`, and enriched user dropdown with `.dropdown-user-header`).
- **Whitespace strategy:** Strict 4px rhythm. Page padding is 40px × 32px on desktop, 32px × 24px on tablets and 24px × 16px on phones; the top bar follows the same 32 / 24 / 16px horizontal inset. Cards pad 20px × 24px, the page header leaves 32px below it, controls sit 8–16px apart.
- **Page header:** Uppercase eyebrow pretitle, a **bold, tight page title (24px, growing to 30px from the small breakpoint)**, and right-aligned actions 12px apart; wraps gracefully on narrow screens.
- **Grid:** Bootstrap's 12-column grid with standard breakpoints (576 / 768 / 992 / 1200 / 1400px). KPI cards typically sit four per row, collapsing to two and then one.
- **Depth hierarchy (Tailwind shadow scale):** Canvas (flat) → buttons, inputs and list groups (`shadow-sm`) → cards (`shadow` + ring-1) → sticky frosted top bar → dropdowns, toasts and popovers (`shadow-lg` + ring) → modals, off-canvas panels and the mobile drawer (`shadow-xl`). In dark mode depth comes from **tonal slate layering and white/10 rings** instead of shadows.
