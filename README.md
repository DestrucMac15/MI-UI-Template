# mi-ui

[![CI](https://github.com/DestrucMac15/MI-UI-Template/actions/workflows/ci.yml/badge.svg)](https://github.com/DestrucMac15/MI-UI-Template/actions/workflows/ci.yml)

**Demo:** [catálogo de componentes](https://destrucmac15.github.io/MI-UI-Template/)

UI kit para paneles de administración: **Bootstrap 5.3 con el lenguaje visual de Tailwind** (paleta, sombras, radios, anillos de foco). SCSS con CSS vars `--mi-*`, más de 5900 íconos de [Tabler Icons](https://tabler.io/icons), temas que elige el usuario, modo oscuro, sidebar colapsable, toasts, confirmaciones, skeleton y spinners, y complementos para tablas de datos (DataTables), formularios (Tom Select + Flatpickr) y gráficas (ApexCharts).

Funciona con **cualquier backend** (Laravel, CodeIgniter, PHP plano, Node…). Ver la [guía de integración](docs/integration.md).

## Inicio rápido

```html
<link rel="stylesheet" href="assets/mi-ui/css/mi-ui.min.css">
<link rel="stylesheet" href="assets/mi-ui/icons/tabler-icons.min.css">
...
<script src="assets/mi-ui/js/mi-ui.min.js"></script>
```

Plantillas listas para copiar en [`templates/`](templates): HTML plano, layout Blade (Laravel) y layout de CodeIgniter 4.

Con npm + Vite:

```bash
npm install mi-ui-kit
```

```js
import "mi-ui-kit/css";
import "mi-ui-kit/css/icons";   // Tabler Icons (webfont)
import "mi-ui-kit";            // expone window.MiUI y window.bootstrap
```

Sin instalar nada, por CDN:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/mi-ui-kit@0.7/dist/css/mi-ui.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/mi-ui-kit@0.7/dist/icons/tabler-icons.min.css">
<script src="https://cdn.jsdelivr.net/npm/mi-ui-kit@0.7/dist/js/mi-ui.min.js"></script>
```

Para pasar a otra versión, ver [Actualizar a una versión nueva](docs/integration.md#actualizar-a-una-versión-nueva).

## Temas

Cada persona puede elegir cómo ve la app: **diez colores**, modo **claro, oscuro o automático**, y barra lateral **clara, oscura o de color**. La elección se guarda en el navegador. Las plantillas ya lo traen en **Configuración → Apariencia**; para ponerlo en otro lugar alcanza con un elemento vacío:

```html
<div data-mi-theme-picker></div>
```

Para definir el aspecto inicial de tu app:

```html
<html data-mi-color="teal">
<aside class="sidebar sidebar-dark">   <!-- o sidebar-primary; sin clase extra es clara -->
```

Colores: `indigo`, `violet`, `pink`, `red`, `orange`, `yellow`, `green`, `teal`, `slate` y el azul por defecto. Cómo guardar la elección en tu backend o agregar el color de tu marca: [guía de temas](docs/integration.md#temas-que-el-usuario-elija-los-colores).

## Íconos

[Tabler Icons](https://tabler.io/icons) (MIT) como webfont, en su variante fina **300** (trazo ≈ 1.5px, igual que los SVG del kit). Buscá el nombre en tabler.io/icons y usalo con el prefijo `ti-`:

```html
<i class="ti ti-home" aria-hidden="true"></i>
<button class="btn btn-primary"><i class="ti ti-plus" aria-hidden="true"></i>Nuevo</button>
```

Dentro de `.sidebar-link`, `.btn`, `.stat-icon`, `.empty-icon` y `.toast-icon` toman el tamaño del componente; en el resto escalan con el texto (`.fs-*`). La fuente viene partida por rangos: el navegador descarga solo los bloques que usás. Sin copiar archivos, por CDN:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3/dist/tabler-icons-300.min.css">
```

Los SVG en línea con `.icon` siguen funcionando. En toasts: `MiUI.toast({ icon: '<i class="ti ti-check"></i>' })`.

## Desarrollo

```bash
npm install
npm run build      # dist/css + dist/js (IIFE y ESM) + dist/icons
npm run watch      # recompila SCSS al guardar
npm run dev        # build + servidor local → catálogo de componentes en docs/
```

El catálogo (`docs/index.html`) muestra cada componente en vivo con su código.

## Tests

```bash
npm run test:install   # una vez: descarga Chromium para Playwright
npm test               # comportamiento (sidebar, temas, formularios, gráficas…) + WCAG 2 A/AA con axe, en claro y oscuro
```

CI (GitHub Actions) compila, verifica que `dist/` esté al día y corre los tests en cada push y PR. El catálogo se publica en GitHub Pages al hacer push a `main`.

## Archivos compilados

| Archivo | Uso |
|---|---|
| `dist/css/mi-ui.min.css` | Estilos (incluye Bootstrap) |
| `dist/js/mi-ui.min.js` | `<script>` clásico: Bootstrap JS + plugins |
| `dist/icons/tabler-icons.min.css` + `dist/icons/fonts/` | Tabler Icons (webfont) |
| `dist/js/mi-ui.esm.js` | Módulo ES para Vite/webpack (Bootstrap como dependencia) |
| `dist/css/mi-ui.datatables.min.css` + `dist/js/mi-ui.datatables.min.js` | Complemento opcional DataTables 3 (sin jQuery) |
| `dist/css/mi-ui.forms.min.css` + `dist/js/mi-ui.forms.min.js` | Complemento opcional: Tom Select (select con búsqueda/múltiple) + Flatpickr (fecha y hora), en español |
| `dist/css/mi-ui.charts.min.css` + `dist/js/mi-ui.charts.min.js` | Complemento opcional: gráficas con ApexCharts, sincronizadas con el tema |

Cada complemento también tiene su módulo ES (`dist/js/mi-ui.*.esm.js`).

## Estructura

```
scss/
  _variables.scss     # TOKENS: colores, tipografía, radios, sombras, sidebar → empieza aquí
  _accent.scss        # color primario en variables CSS + colores de los temas ($theme-presets)
  _maps.scss          # colores extra (.btn-purple, .bg-teal…)
  _base.scss          # variables de runtime, .icon, .subheader, colores suaves
  _utilities.scss     # .fw-medium, .shadow-md/xl, .ring-1, .ls-*
  layout/             # page, sidebar, topbar
  components/         # buttons, card, avatar, stat, status, steps, empty, loading, toast, confirm, theme-picker, datatables, tom-select, flatpickr, charts
  themes/             # _dark: [data-bs-theme="dark"], _colors: [data-mi-color="…"]
  mi-ui.scss          # entrada principal
  mi-ui.datatables.scss
  mi-ui.forms.scss
  mi-ui.charts.scss
js/
  index.js            # entrada: Bootstrap + plugins → window.MiUI
  datatables.js       # complemento DataTables
  forms.js            # complemento Tom Select + Flatpickr
  charts.js           # complemento ApexCharts
  plugins/            # sidebar, sidebar-rail, theme, theme-picker, toast, confirm
scripts/copy-icons.mjs  # copia Tabler Icons a dist/icons
templates/            # layouts para copiar
docs/                 # catálogo + guía de integración
```

## API JavaScript

| Atributo / función | Qué hace |
|---|---|
| `data-mi-toggle="sidebar"` | Colapsa la sidebar (escritorio) o la abre como panel (móvil). Colapsada: tooltips con el nombre y submenús en panel flotante (teclado incluido) |
| `data-mi-flyout="false"` (en `.sidebar`) | Desactiva el panel flotante de submenús en modo colapsado |
| `data-mi-toggle="theme"` | Alterna claro/oscuro. `MiUI.setTheme("dark" \| "light" \| "auto")` |
| `data-mi-theme-picker` | Selector de tema: diez colores, modo claro, oscuro o automático, y barra lateral clara, oscura o de color. `MiUI.setColor("teal")`, `MiUI.setSidebarStyle("dark")`, `MiUI.getTheme()` |
| `MiUI.toast({ title, message, variant })` / `data-mi-toast='{...}'` | Notificación con barra de carga y cierre automático |
| `MiUI.confirm({ title, message, variant })` / `data-mi-confirm="¿Eliminar?"` | Diálogo de confirmación: devuelve una promesa `true`/`false`. En un formulario, botón o enlace, la acción solo se ejecuta si se confirma |
| `data-mi-datatable` / `MiUI.dataTable(el, opts)` | Tabla de datos (requiere el complemento) |
| `data-mi-select` / `MiUI.select(el, opts)` | Select con búsqueda, múltiple o con creación (complemento forms) |
| `data-mi-datepicker` / `MiUI.datepicker(el, opts)` | Fecha, rango u hora; envía `Y-m-d`, muestra `d/m/Y` (complemento forms) |
| `data-mi-chart` / `MiUI.chart(el, opts)` | Gráfica con estilos listos: `area`, `line`, `bar`, `stackedBar`, `horizontalBar`, `sparkline`, `sparklineBar` (complemento charts) |

## Personalizar por proyecto (sin tocar la librería)

```scss
$primary: #4f46e5;          // tus overrides primero
$sidebar-bg: #111827;       // solo para .sidebar-dark
@import "mi-ui-kit/scss/mi-ui";
```

Detalles y configuración de Vite en la [guía de integración](docs/integration.md#personalizar-colores-sin-tocar-la-librería-sass).

## Publicar

La librería se publica en npm como [`mi-ui-kit`](https://www.npmjs.com/package/mi-ui-kit), con un tag y una versión en GitHub.

1. En una rama: anotá los cambios en `CHANGELOG.md` y subí el número de versión.
   ```bash
   npm version 0.8.0 --no-git-tag-version
   npm run build && npm test
   ```
2. Abrí el PR y hacé el merge a `main` con el CI en verde.
3. Desde `main` actualizado, publicá en npm (pide la verificación en dos pasos) y creá la versión en GitHub:
   ```bash
   npm publish
   gh release create v0.8.0 --target main --title v0.8.0 --notes "Ver CHANGELOG.md"
   ```

## Roadmap

- [x] Flyout de submenús con la sidebar colapsada
- [ ] Componentes: timeline, ribbons, kanban, file upload, accordion
- [ ] Variantes de layout: horizontal, boxed, RTL
- [x] Skins para Tom Select y Flatpickr (complemento `forms`)
- [x] Skeleton y spinners
- [x] Gráficas que siguen el tema (complemento `charts`)
- [x] Temas de color elegibles por el usuario
- [x] Tests de comportamiento y accesibilidad (Playwright + axe)
- [ ] Tests de regresión visual (screenshots)
