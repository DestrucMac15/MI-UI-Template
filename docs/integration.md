# Integración con frameworks

mi-ui es **agnóstica del backend**: es CSS compilado + JavaScript sin dependencias de servidor. Funciona en Laravel, CodeIgniter, Symfony, Django, Express, .NET o HTML plano.

Hay dos formas de usarla:

| Forma | Cuándo | Requiere |
|---|---|---|
| **A. Archivos compilados** | CodeIgniter, PHP plano, proyectos sin empaquetador | Copiar `dist/` |
| **B. npm + empaquetador** | Laravel con Vite, proyectos con webpack/Vite | Node.js |

Plantillas listas para copiar en [`templates/`](../templates):

- `templates/admin.html`: estructura base en HTML plano
- `templates/laravel/admin.blade.php`: layout Blade
- `templates/codeigniter4/admin.php`: layout de CodeIgniter 4.4+

---

## Piezas comunes a cualquier proyecto

1. **CSS** en el `<head>`: `mi-ui.min.css`, `icons/tabler-icons.min.css` y, si los usás, los complementos después: `mi-ui.datatables.min.css` (tablas de datos), `mi-ui.forms.min.css` (selects con búsqueda y fechas) y `mi-ui.charts.min.css` (gráficas).
2. **Script anti-parpadeo del tema** en el `<head>`, antes de cualquier otro script, para que el modo oscuro no "parpadee" al cargar:
   ```html
   <script>
     (function () {
       var m = "auto"; try { m = localStorage.getItem("mi-ui:theme") || "auto"; } catch (e) {}
       if (m === "auto") m = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
       document.documentElement.setAttribute("data-bs-theme", m);
       try { var c = localStorage.getItem("mi-ui:color"); if (c) document.documentElement.setAttribute("data-mi-color", c); } catch (e) {}
     })();
   </script>
   ```
3. **JS** al final del `<body>`: `mi-ui.min.js` y después los complementos que uses (`mi-ui.datatables.min.js`, `mi-ui.forms.min.js`, `mi-ui.charts.min.js`). Incluye Bootstrap 5.3: **no cargues Bootstrap por separado**, o los dropdowns y modales responderán dos veces a cada clic.
4. **Link activo del menú**: se marca solo, comparando el `href` de cada `.sidebar-link` con la URL actual. No hace falta lógica en la vista.

Después de cargar, quedan disponibles `window.MiUI` (`MiUI.toast()`, `MiUI.confirm()`, `MiUI.setTheme()`, `MiUI.setColor()`, `MiUI.setSidebarStyle()`, `MiUI.dataTable()`, `MiUI.select()`, `MiUI.datepicker()`…) y `window.bootstrap`.

---

## Temas: que el usuario elija los colores

Las plantillas ya traen el selector en la barra lateral: **Configuración → Apariencia** abre un panel. Para sumarlo a un layout que ya tenías, copiá de la plantilla el enlace `#theme-panel` y el bloque `<div class="offcanvas … theme-panel">`. Para agregarlo en otro lugar, por ejemplo en una página de ajustes, alcanza con un elemento vacío:

```html
<div data-mi-theme-picker></div>
```

Ofrece diez colores, modo claro, oscuro o automático, y barra lateral clara, oscura o de color. Si tu app ya tenía un layout copiado, actualizá también los dos scripts anti-parpadeo: el de arriba, que ahora aplica el color, y el que está dentro de `<aside class="sidebar">` en la plantilla, que aplica el estilo de la barra.

- **Color inicial de la app:** `<html data-mi-color="teal">`. Se usa hasta que la persona elija otro. Valores: `indigo`, `violet`, `pink`, `red`, `orange`, `yellow`, `green`, `teal`, `slate`.
- **Si usás `red`:** es el mismo rojo de `danger`, así que un botón principal y uno de eliminar se ven iguales.
- **Barra lateral inicial:** la clase del `<aside>`: `sidebar`, `sidebar sidebar-dark` o `sidebar sidebar-primary`. También se usa hasta que la persona elija otra.
- **Dónde se guarda:** en el navegador (`localStorage`), así que no se comparte entre dispositivos. Para guardarlo en la cuenta, escuchá el evento y enviá el valor a tu backend:
  ```js
  document.addEventListener("mi-ui:theme", (e) => {
    // e.detail → { mode: "light" | "dark" | "auto", color: "teal", sidebar: "light" | "dark" | "primary" }
  });
  ```
- **Agregar el color de tu marca** (requiere Sass). El texto de encima se ajusta solo: blanco, u oscuro si el color es claro:
  ```scss
  $theme-presets: ("brand": #0b7285);
  @import "mi-ui-kit/scss/mi-ui";
  ```
  ```js
  import { themeColors } from "mi-ui-kit";
  themeColors.brand = "Mi marca"; // antes de que cargue la página
  ```

---

## CodeIgniter 4

1. Copiá `dist/` a `public/assets/mi-ui/`.
2. Copiá `templates/codeigniter4/admin.php` a `app/Views/layouts/admin.php`.
3. En tus vistas:
   ```php
   <?= $this->extend('layouts/admin') ?>

   <?= $this->section('title') ?>Usuarios<?= $this->endSection() ?>

   <?= $this->section('actions') ?>
     <a class="btn btn-primary" href="<?= site_url('usuarios/nuevo') ?>">Nuevo</a>
   <?= $this->endSection() ?>

   <?= $this->section('content') ?>
     <div class="card"><div class="card-body">...</div></div>
   <?= $this->endSection() ?>
   ```
4. Mensajes flash como toast: el layout ya los muestra.
   ```php
   return redirect()->to('/usuarios')->with('success', 'Usuario creado');
   ```

> El layout usa `renderSection('title', true)` para mostrar el título en `<title>` y en el `<h1>`. Ese segundo parámetro existe desde **CodeIgniter 4.4**. En versiones anteriores, usá dos secciones distintas.

## CodeIgniter 3

1. Copiá `dist/` a `assets/mi-ui/` (junto a `index.php`).
2. Partí `templates/admin.html` en `application/views/layouts/header.php` (todo hasta `<main class="page-body">`) y `footer.php` (desde `</main>`).
3. Cambiá las rutas de assets por `<?= base_url('assets/mi-ui/css/mi-ui.min.css') ?>` y los links por `site_url('...')`.
4. En el controlador:
   ```php
   $this->load->view('layouts/header', ['title' => 'Usuarios']);
   $this->load->view('usuarios/index', $data);
   $this->load->view('layouts/footer');
   ```

---

## Laravel

### Opción A: sin Vite (la más simple)

1. Copiá `dist/` a `public/vendor/mi-ui/`.
2. Copiá `templates/laravel/admin.blade.php` a `resources/views/layouts/admin.blade.php` y cambiá el bloque `@vite(...)` por la "Opción B" que está comentada en el mismo archivo (`asset('vendor/mi-ui/...')`).

### Opción B: con Vite

1. Instalá el paquete:
   ```bash
   npm install mi-ui-kit
   ```
2. `resources/js/app.js`:
   ```js
   import "mi-ui-kit/css";      // estilos compilados
   import "mi-ui-kit/css/icons"; // Tabler Icons (webfont)
   import "mi-ui-kit";          // Bootstrap + mi-ui → window.MiUI y window.bootstrap

   // Opcional: tablas de datos
   // import "mi-ui-kit/css/datatables";
   // import "mi-ui-kit/datatables";

   // Opcional: selects con búsqueda (Tom Select) y fechas (Flatpickr)
   // import "mi-ui-kit/css/forms";
   // import "mi-ui-kit/forms";

   // Opcional: gráficas (ApexCharts)
   // import "mi-ui-kit/css/charts";
   // import "mi-ui-kit/charts";
   ```
3. Copiá `templates/laravel/admin.blade.php` a `resources/views/layouts/admin.blade.php` (ya trae `@vite(['resources/js/app.js'])`).
4. En tus vistas:
   ```blade
   @extends('layouts.admin')

   @section('title', 'Usuarios')
   @section('pretitle', 'Administración')

   @section('actions')
     <a class="btn btn-primary" href="{{ route('usuarios.create') }}">Nuevo</a>
   @endsection

   @section('content')
     <div class="card"><div class="card-body">...</div></div>
   @endsection
   ```
5. Mensajes flash y errores de validación ya se muestran como toast:
   ```php
   return redirect()->route('usuarios.index')->with('success', 'Usuario creado');
   ```

> **No importes `bootstrap` por tu cuenta** en `app.js`: `mi-ui-kit` ya lo trae y comparten la misma copia instalada. Si necesitás la API (`new bootstrap.Modal(...)`), usá `window.bootstrap` o `import { bootstrap } from "mi-ui-kit"`.

### Usar desde módulos de tu app

```js
import { toast, setTheme } from "mi-ui-kit";

toast.success("Guardado", { title: "Listo" });
setTheme("dark");
```

### DataTables con datos del servidor

```blade
<div class="card">
  <div class="dt-card">
    <table class="table table-hover card-table w-100" id="usuarios"></table>
  </div>
</div>

@push('scripts')
<script type="module">
  MiUI.dataTable("#usuarios", {
    ajax: { url: "{{ route('usuarios.data') }}", dataSrc: "data" },
    columns: [
      { title: "Nombre", data: "name" },
      { title: "Email", data: "email" },
      { title: "Alta", data: "created_at" },
    ],
  });
</script>
@endpush
```

```php
// routes/web.php
Route::get('/usuarios/data', fn () => ['data' => \App\Models\User::select('name', 'email', 'created_at')->get()])
    ->name('usuarios.data');
```

Para tablas grandes, activá `serverSide: true` y paginá en el servidor.

---

## Actualizar a una versión nueva

Las actualizaciones no llegan solas: cada proyecto decide cuándo pasar a otra versión. Las versiones disponibles y sus cambios están en [Releases](https://github.com/DestrucMac15/MI-UI-Template/releases) y en el [CHANGELOG](https://github.com/DestrucMac15/MI-UI-Template/blob/main/CHANGELOG.md).

| Cómo la instalaste | Cómo actualizar |
|---|---|
| npm | `npm update mi-ui-kit` trae las correcciones (0.7.1, 0.7.2…). Para pasar a una versión con cambios mayores (0.8), `npm install mi-ui-kit@latest`. Después, `npm run build` |
| CDN | Cambiá el número de versión en las URLs |
| Copiando `dist/` | Reemplazá la carpeta completa por el `dist/` de la versión nueva |

El layout que copiaste de `templates/` es parte de tu proyecto y no se actualiza. Si querés las novedades de la plantilla, comparalo con la versión nueva y pasá los cambios a mano.

### De 0.6 a 0.7

El paquete cambió de nombre: de `@marco/mi-ui` a `mi-ui-kit`, ahora en npm. Los estilos, las clases y `window.MiUI` siguen igual.

```bash
npm uninstall @marco/mi-ui
npm install mi-ui-kit
```

Después, reemplazá `@marco/mi-ui` por `mi-ui-kit` en tus `import` y `@import`. Si usás `dist/` copiado, no hay nada que cambiar.

### De 0.5 a 0.6

El sidebar ahora es **claro por defecto**. Para conservar el oscuro, agregá `sidebar-dark` en tu layout:

```html
<aside class="sidebar sidebar-dark">
```

El resto del marcado anterior sigue funcionando sin cambios.

---

## Personalizar colores sin tocar la librería (Sass)

Requiere un empaquetador con Sass (Vite + `npm i -D sass`).

```scss
// resources/sass/app.scss
$primary: #4f46e5;      // tus overrides primero
$sidebar-bg: #111827;       // solo para .sidebar-dark

@import "mi-ui-kit/scss/mi-ui";
```

Importá ese archivo en lugar de `mi-ui-kit/css`. Todas las variables están en `scss/_variables.scss`.

El Sass interno de Bootstrap 5.3 genera advertencias de deprecación al compilar. Para silenciarlas, agregá esto a tu `vite.config.js` (en Laravel, junto al plugin `laravel(...)`):

```js
export default defineConfig({
  // plugins: [laravel({ ... })],
  css: {
    preprocessorOptions: {
      scss: {
        quietDeps: true,
        silenceDeprecations: ["import", "global-builtin", "color-functions", "if-function"],
      },
    },
  },
});
```

---

## Problemas comunes

| Síntoma | Causa | Solución |
|---|---|---|
| Los dropdowns se abren y se cierran solos | Bootstrap cargado dos veces | Quitá tu `bootstrap.bundle.js`: mi-ui ya lo incluye |
| `MiUI is not defined` | Script inline ejecutado antes que `mi-ui.min.js` | Cargá mi-ui antes, o envolvé tu código en `DOMContentLoaded` |
| Parpadeo claro → oscuro al cargar | Falta el script anti-parpadeo | Pegalo en el `<head>` |
| Íconos no aparecen (cuadros vacíos) | Falta `icons/tabler-icons.min.css` o su carpeta `fonts/` | Copiá `dist/icons/` completo y agregá el `<link>` de la plantilla |
| El link activo del menú no se marca | `href` distinto de la URL real | Usá la URL completa de la ruta en el `href` |
