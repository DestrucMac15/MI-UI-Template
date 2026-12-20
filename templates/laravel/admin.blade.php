{{-- resources/views/layouts/admin.blade.php
     Usage in a view:
       @extends('layouts.admin')
       @section('title', 'Usuarios')
       @section('pretitle', 'Administración')
       @section('actions') <a class="btn btn-primary" href="...">Nuevo</a> @endsection
       @section('content') ... @endsection
       @push('scripts') <script type="module">...</script> @endpush
--}}
<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <title>@yield('title', 'Panel') · {{ config('app.name') }}</title>

  <link rel="preconnect" href="https://rsms.me/">
  <link rel="stylesheet" href="https://rsms.me/inter/inter.css">

  {{-- Option A (Vite): resources/js/app.js imports '@marco/mi-ui', '@marco/mi-ui/css' and '@marco/mi-ui/css/icons' --}}
  @vite(['resources/js/app.js'])

  {{-- Option B (no bundler): copy dist/ to public/vendor/mi-ui and use these instead of @vite
  <link rel="stylesheet" href="{{ asset('vendor/mi-ui/css/mi-ui.min.css') }}">
  <link rel="stylesheet" href="{{ asset('vendor/mi-ui/icons/tabler-icons.min.css') }}">
  <script src="{{ asset('vendor/mi-ui/js/mi-ui.min.js') }}" defer></script>
  --}}

  <script>
    (function () {
      var m = "auto"; try { m = localStorage.getItem("mi-ui:theme") || "auto"; } catch (e) {}
      if (m === "auto") m = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      document.documentElement.setAttribute("data-bs-theme", m);
      try { var c = localStorage.getItem("mi-ui:color"); if (c) document.documentElement.setAttribute("data-mi-color", c); } catch (e) {}
    })();
  </script>
  @stack('styles')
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
    <a href="{{ url('/') }}" class="sidebar-brand">
      <span class="brand-logo" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5"/><path d="M12 12v9"/><path d="M12 12L4 7.5"/></svg>
        <span class="brand-status"></span>
      </span>
      <span class="brand-meta">
        <span class="brand-text">{{ config('app.name') }}</span>
        <span class="brand-sub">Panel administrativo</span>
      </span>
    </a>

    <ul class="sidebar-nav">
      <!-- The link matching the current URL gets .active automatically -->
      <li><a class="sidebar-link" href="{{ url('/') }}"><i class="ti ti-home" aria-hidden="true"></i><span>Inicio</span></a></li>

      <li class="sidebar-heading">Administración</li>
      <li><a class="sidebar-link" href="{{ url('/usuarios') }}"><i class="ti ti-users" aria-hidden="true"></i><span>Usuarios</span></a></li>
      <li>
        <a class="sidebar-link" href="#menu-config" data-bs-toggle="collapse" aria-expanded="false" aria-controls="menu-config"><i class="ti ti-settings" aria-hidden="true"></i><span>Configuración</span></a>
        <ul class="sidebar-submenu collapse" id="menu-config">
          <li><a class="sidebar-link" href="{{ url('/configuracion/general') }}">General</a></li>
          <li><a class="sidebar-link" href="{{ url('/configuracion/permisos') }}">Permisos</a></li>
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
          <a href="#" class="d-flex" data-bs-toggle="dropdown" aria-label="Menú de usuario"><span class="avatar avatar-sm bg-primary-soft text-primary">{{ strtoupper(substr(auth()->user()->name ?? 'U', 0, 2)) }}</span></a>
          <ul class="dropdown-menu dropdown-menu-end">
            <li class="dropdown-user-header">
              <div class="dropdown-user-name">{{ auth()->user()->name ?? 'Usuario' }}</div>
              <div class="dropdown-user-meta">{{ auth()->user()->email ?? '' }}</div>
            </li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item" href="{{ url('/perfil') }}"><i class="ti ti-user" aria-hidden="true"></i>Perfil</a></li>
            <li><hr class="dropdown-divider"></li>
            <li>
              <form method="POST" action="{{ url('/logout') }}">@csrf<button class="dropdown-item text-danger" type="submit"><i class="ti ti-logout" aria-hidden="true"></i>Cerrar sesión</button></form>
            </li>
          </ul>
        </div>
      </div>
    </header>

    <main class="page-body">
      <div class="page-header">
        <div>
          @hasSection('pretitle')<div class="page-pretitle">@yield('pretitle')</div>@endif
          <h1 class="page-title">@yield('title', 'Panel')</h1>
          @hasSection('breadcrumb')@yield('breadcrumb')@endif
        </div>
        <div class="page-actions">@yield('actions')</div>
      </div>

      @yield('content')
    </main>

    <footer class="page-footer">© {{ date('Y') }} {{ config('app.name') }}</footer>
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

{{-- Session flash messages and validation errors as toasts (@json escapes safely) --}}
<script>
  document.addEventListener("DOMContentLoaded", function () {
    @if (session('success'))
      MiUI.toast.success(@json(session('success')), { title: "Listo" });
    @endif
    @if (session('error'))
      MiUI.toast.danger(@json(session('error')), { title: "Error" });
    @endif
    @if ($errors->any())
      MiUI.toast.danger(@json($errors->first()), { title: "Revisá el formulario", autohide: false });
    @endif
  });
</script>
@stack('scripts')
</body>
</html>
