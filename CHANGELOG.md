# Changelog

## 0.7.0

### Changed
- **The package is now `mi-ui-kit`, published on npm.** It was `@marco/mi-ui`, installed from GitHub. Run `npm uninstall @marco/mi-ui && npm install mi-ui-kit` and rename your imports. Styles, classes and `window.MiUI` do not change, and projects that copy `dist/` need no changes.

### Added
- Use it from a CDN: `https://cdn.jsdelivr.net/npm/mi-ui-kit@0.7/dist/css/mi-ui.min.css`.

## 0.6.0

### Added
- Theme picker: `data-mi-theme-picker` renders a panel with ten preset colors, light, dark or automatic mode, and light, dark or colored sidebar. Every template opens it from the sidebar (Configuración → Apariencia); the choice is saved in the browser.
- `MiUI.setColor()`, `MiUI.setSidebarStyle()`, `MiUI.getTheme()`, `MiUI.themeColors` and the `mi-ui:theme` event. `<html data-mi-color="teal">` sets the app's initial color.
- Sidebar links can open an offcanvas or modal, also from the collapsed rail and the mobile drawer.
- `$theme-presets` (Sass) adds your own colors. Light ones, like the yellow preset, get dark text on top. Presets work with the forms, DataTables and charts add-ons.
- `MiUI.confirm()`: promise-based confirmation dialog on a native `<dialog>` (works over an open Bootstrap modal). `danger` gives the initial focus to the cancel button.
- `data-mi-confirm` on forms, buttons and links: the action runs only if the user confirms. Forms are validated first and keep their submit button.

### Changed
- **The sidebar is light by default.** For the previous dark look use `class="sidebar sidebar-dark"`. `.sidebar-light` keeps working (same as the default). `$sidebar-bg`, `$sidebar-color`, `$sidebar-active-*`, `$sidebar-hover-bg` and `$sidebar-border-color` now style the dark variant only.
- Sidebar redesign: horizontal brand card with a round logo, section headings with a hairline, icons in tiles, and an active item with border, accent bar and dot. The existing markup keeps working; `.sidebar-brand-divider` is no longer needed. Optional `.brand-status` dot inside `.brand-logo`.
- `.brand-logo` can be an image: `<img class="brand-logo" src="logo.svg" alt="">`.
- New token `$sidebar-hover-bg`; new defaults for `$sidebar-width` (256px), `$sidebar-bg`, `$sidebar-active-bg` and `$sidebar-border-color`.
- Page header: the breadcrumb can also go below the title (used in the templates).
- The primary color and its shades are CSS variables (`--mi-primary-tint-*`, `--mi-primary-shade-*`), so they can change at runtime. The default theme looks the same.

### Fixed
- KPI cards: sparklines no longer stretch the card content, which clipped the chart and hid the change pill on cards narrower than ~336px.
- `.sidebar-primary`: badges meet WCAG AA contrast in dark mode, and its hairlines are visible again.
- Datepicker: a focused day of the previous or next month now meets WCAG AA contrast.

## 0.5.0

### Added
- Forms add-on (`mi-ui.forms.css` / `mi-ui.forms.js`, exports `@marco/mi-ui/forms` and `@marco/mi-ui/css/forms`):
  - Tom Select styled as mi-ui inputs/dropdowns, soft chips for multiple values; `data-mi-select` / `MiUI.select()`, Spanish copy.
  - Flatpickr styled as a mi-ui floating card; `data-mi-datepicker` / `MiUI.datepicker()`, Spanish locale, submits `Y-m-d` while showing `d/m/Y` (and time variants).
- Spinners (Bootstrap `spinners` now included) with a thin ring and faint track; sized for buttons.
- Skeleton styling for `.placeholder` (slate blocks, Tailwind pulse) and `.placeholder-circle`.
- Tests for the forms add-on, including WCAG A/AA with the dropdown and calendar open.

### Fixed
- The original `<select>` behind Tom Select is hidden from assistive tech (its label moves to the new control).

## 0.4.1

### Added
- Playwright test suite: sidebar rail/drawer behavior, catalog smoke test and WCAG 2 A/AA checks (axe) in light and dark.
- GitHub Actions: build, `dist/` freshness check and tests on every push/PR; catalog deployed to GitHub Pages.
- `LICENSE` (MIT).

### Fixed (WCAG AA contrast)
- `.bg-*-soft` + `.text-*` pairs use the deeper soft text color (raw hues were 4.1–4.5:1 on their tint).
- Dark mode: `.text-*`, soft pairs, `.btn-outline-*`, active tabs/underline nav and the light sidebar active link use a 45% tint; `.text-secondary` uses the secondary text color.
- `.sidebar-primary` background is the primary color shaded 20%, with 85% white links and 80% white headings.
- Avatar initials use the body color; floating labels use 85% opacity.
- Links inside running text (`p`, `li`, `td`…) are underlined so they do not rely on color alone.

## 0.4.0

### Added
- Collapsed sidebar (icon rail): tooltip with each link label on hover/focus.
- Collapsed sidebar: submenu flyout panel (hover, click or keyboard; Arrow keys, Home/End, Escape, Tab out). Opt out with `data-mi-flyout="false"` on `.sidebar`.
- Collapsed sidebar: a submenu parent shows the active state when one of its children is the current page.

### Fixed
- Collapsed sidebar links kept no accessible name (labels used `display: none`); labels are now visually hidden instead.

## 0.3.0

### Added
- Tabler Icons webfont, light 300 weight (≈1.5px stroke, matching the inline SVG icons) (5900+ MIT icons): `<i class="ti ti-home"></i>`. Shipped in `dist/icons/` (CSS + only the referenced font files) and exported as `@marco/mi-ui/css/icons`.
- `icon-size()` mixin; `.ti` icons are sized like `.icon` inside sidebar links, buttons, stats, empty states and toasts.

### Changed
- Templates and catalog use Tabler webfont icons instead of the hand-made SVG sprite (inline SVG `.icon` remains supported).

## 0.2.0

### Added
- Tailwind visual language on top of Bootstrap 5.3: palette, shadow scale, radius scale, solid focus rings, `ring-1` hairlines.
- `.btn-white`, `.btn-soft-*`, `.sidebar-primary`, `.shadow-md`, `.shadow-xl`, `.ring-1`; `.bg-*-soft` for every theme color.
- Toast notifications: `MiUI.toast()` / `data-mi-toast`, enter/leave animations, bottom loading bar, optional auto-hide, pause on hover.
- DataTables 3 add-on (no jQuery) with Responsive, Spanish defaults and card integration (`.dt-card`).
- Mobile sidebar: visible close button, closes on navigation, scroll lock, focus trap, `aria-expanded`.
- Submenu style with guide line and active marker.
- ESM builds (`dist/js/mi-ui.esm.js`, `dist/js/mi-ui.datatables.esm.js`) and `exports` map for Vite/webpack.
- `templates/` (HTML, Laravel Blade, CodeIgniter 4) and `docs/integration.md`.
- Component catalog in `docs/index.html`.

### Changed
- Colors adjusted to pass WCAG AA with white text (`$min-contrast-ratio: 4.5`).
- `window.MiUI` is created explicitly, so it exists when imported as an ES module.
- DataTables skin moved from the main bundle to the add-on.

### Removed
- Dashboard demo (`index.html` now redirects to the catalog).
