<?php
/**
 * app/Views/layouts/admin.php  (CodeIgniter 4.4+: renderSection($name, true) reuses the title)
 * Assets: copy mi-ui/dist/ to public/assets/mi-ui/
 *
 * Usage in a view:
 *   <?= $this->extend('layouts/admin') ?>
 *   <?= $this->section('title') ?>Usuarios<?= $this->endSection() ?>
 *   <?= $this->section('content') ?> ... <?= $this->endSection() ?>
 *   <?= $this->section('scripts') ?> <script>...</script> <?= $this->endSection() ?>
 *
 * Flash messages: return redirect()->to('/usuarios')->with('success', 'Usuario creado');
 */
$toJs = static fn ($v) => json_encode($v, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_UNICODE);
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <?= csrf_meta() ?>
  <title><?= $this->renderSection('title', true) ?> · Mi app</title>

  <link rel="preconnect" href="https://rsms.me/">
  <link rel="stylesheet" href="https://rsms.me/inter/inter.css">
  <link rel="stylesheet" href="<?= base_url('assets/mi-ui/css/mi-ui.min.css') ?>">
  <!-- Tabler Icons webfont: <i class="ti ti-home"></i> → https://tabler.io/icons -->
  <link rel="stylesheet" href="<?= base_url('assets/mi-ui/icons/tabler-icons.min.css') ?>">
  <!-- <link rel="stylesheet" href="<?= base_url('assets/mi-ui/css/mi-ui.datatables.min.css') ?>"> -->
  <!-- <link rel="stylesheet" href="<?= base_url('assets/mi-ui/css/mi-ui.forms.min.css') ?>"> -->
  <!-- <link rel="stylesheet" href="<?= base_url('assets/mi-ui/css/mi-ui.charts.min.css') ?>"> -->

  <script>
    (function () {
      var m = "auto"; try { m = localStorage.getItem("mi-ui:theme") || "auto"; } catch (e) {}
      if (m === "auto") m = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      document.documentElement.setAttribute("data-bs-theme", m);
      try { var c = localStorage.getItem("mi-ui:color"); if (c) document.documentElement.setAttribute("data-mi-color", c); } catch (e) {}
    })();
  </script>
  <?= $this->renderSection('styles') ?>
</head>
<body>
<div class="page">
  <!-- ===== Sidebar ===== -->
  <aside class="sidebar">
    <!-- Applies the saved sidebar style before the first paint -->
    <script>
      (function (el) {
        try {
          var s = localStorage.getItem("mi-ui:sidebar-style");
          if (s) { el.classList.remove("sidebar-light", "sidebar-dark", "sidebar-primary"); el.classList.add("sidebar-" + s); }
        } catch (e) {}
      })(document.currentScript.parentNode);
    </script>
    <a href="<?= site_url('/') ?>" class="sidebar-brand">
      <span class="brand-logo" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5"/><path d="M12 12v9"/><path d="M12 12L4 7.5"/></svg>
        <span class="brand-status"></span>
      </span>
      <span class="brand-meta">
        <span class="brand-text">Mi app</span>
        <span class="brand-sub">Panel administrativo</span>
      </span>
    </a>

    <ul class="sidebar-nav">
      <!-- The link matching the current URL gets .active automatically -->
      <li><a class="sidebar-link" href="<?= site_url('/') ?>"><i class="ti ti-home" aria-hidden="true"></i><span>Inicio</span></a></li>

      <li class="sidebar-heading">Administración</li>
      <li><a class="sidebar-link" href="<?= site_url('usuarios') ?>"><i class="ti ti-users" aria-hidden="true"></i><span>Usuarios</span></a></li>
      <li>
        <a class="sidebar-link" href="#menu-config" data-bs-toggle="collapse" aria-expanded="false" aria-controls="menu-config"><i class="ti ti-settings" aria-hidden="true"></i><span>Configuración</span></a>
        <ul class="sidebar-submenu collapse" id="menu-config">
          <li><a class="sidebar-link" href="<?= site_url('configuracion/general') ?>">General</a></li>
          <li><a class="sidebar-link" href="<?= site_url('configuracion/permisos') ?>">Permisos</a></li>
          <li><a class="sidebar-link" href="#theme-panel" data-bs-toggle="offcanvas" role="button" aria-controls="theme-panel">Apariencia</a></li>
        </ul>
      </li>
    </ul>

    <div class="sidebar-footer small">
      <span>v1.0.0</span>
      <span class="status status-success">En línea</span>
    </div>
  </aside>

  <div class="page-wrapper">
    <!-- ===== Topbar ===== -->
    <header class="topbar">
      <button class="btn btn-ghost btn-icon" data-mi-toggle="sidebar" aria-label="Alternar menú"><i class="ti ti-menu-2" aria-hidden="true"></i></button>
      <div class="topbar-search-wrap d-none d-md-block">
        <i class="ti ti-search topbar-search-icon" aria-hidden="true"></i>
        <input class="form-control" type="search" placeholder="Buscar…" aria-label="Buscar">
        <kbd class="topbar-kbd">Ctrl K</kbd>
      </div>
      <div class="topbar-actions">
        <button class="btn btn-ghost btn-icon" data-mi-toggle="theme" aria-label="Cambiar tema"><i class="ti ti-moon" aria-hidden="true"></i></button>
        <div class="dropdown">
          <button class="btn btn-ghost btn-icon position-relative" data-bs-toggle="dropdown" aria-label="Notificaciones">
            <i class="ti ti-bell" aria-hidden="true"></i>
            <span class="topbar-dot" aria-hidden="true"></span>
          </button>
          <div class="dropdown-menu dropdown-menu-end dropdown-notifications">
            <div class="dropdown-notifications-header">
              <span>Notificaciones</span>
            </div>
            <div class="p-3 small text-secondary text-center">Sin notificaciones nuevas</div>
          </div>
        </div>
        <div class="dropdown">
          <a href="#" class="d-flex" data-bs-toggle="dropdown" aria-label="Menú de usuario"><span class="avatar avatar-sm bg-primary-soft text-primary">JP</span></a>
          <ul class="dropdown-menu dropdown-menu-end">
            <li class="dropdown-user-header">
              <div class="dropdown-user-name">Juan Pérez</div>
              <div class="dropdown-user-meta">juan@miapp.com</div>
            </li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="<?= site_url('perfil') ?>"><i class="ti ti-user" aria-hidden="true"></i>Perfil</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item text-danger" href="<?= site_url('logout') ?>"><i class="ti ti-logout" aria-hidden="true"></i>Cerrar sesión</a></li>
          </ul>
        </div>
      </div>
    </header>

    <main class="page-body">
      <div class="page-header">
        <div>
          <h1 class="page-title"><?= $this->renderSection('title') ?></h1>
          <?= $this->renderSection('breadcrumb') ?>
        </div>
        <div class="page-actions"><?= $this->renderSection('actions') ?></div>
      </div>

      <?= $this->renderSection('content') ?>
    </main>

    <footer class="page-footer">© <?= date('Y') ?> Mi app</footer>
  </div>
</div>

<!-- Theme settings, opened from the sidebar -->
<div class="offcanvas offcanvas-end theme-panel" id="theme-panel" tabindex="-1" data-bs-scroll="true" aria-labelledby="theme-panel-title">
  <div class="offcanvas-header border-bottom">
    <h2 class="offcanvas-title" id="theme-panel-title">Apariencia</h2>
    <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Cerrar"></button>
  </div>
  <div class="offcanvas-body" data-mi-theme-picker></div>
</div>

<script src="<?= base_url('assets/mi-ui/js/mi-ui.min.js') ?>"></script>
<!-- <script src="<?= base_url('assets/mi-ui/js/mi-ui.datatables.min.js') ?>"></script> -->
<!-- <script src="<?= base_url('assets/mi-ui/js/mi-ui.forms.min.js') ?>"></script> -->
<!-- <script src="<?= base_url('assets/mi-ui/js/mi-ui.charts.min.js') ?>"></script> -->

<?php $flashSuccess = session()->getFlashdata('success'); $flashError = session()->getFlashdata('error'); ?>
<?php if ($flashSuccess || $flashError): ?>
<script>
  <?php if ($flashSuccess): ?>MiUI.toast.success(<?= $toJs($flashSuccess) ?>, { title: "Listo" });<?php endif ?>
  <?php if ($flashError): ?>MiUI.toast.danger(<?= $toJs($flashError) ?>, { title: "Error" });<?php endif ?>
</script>
<?php endif ?>
<?= $this->renderSection('scripts') ?>
</body>
</html>
