// js/charts.js
import ApexCharts from "apexcharts";
var localeEs = {
  name: "es",
  options: {
    months: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"],
    shortMonths: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
    days: ["Domingo", "Lunes", "Martes", "Mi\xE9rcoles", "Jueves", "Viernes", "S\xE1bado"],
    shortDays: ["Dom", "Lun", "Mar", "Mi\xE9", "Jue", "Vie", "S\xE1b"],
    toolbar: {
      exportToSVG: "Descargar SVG",
      exportToPNG: "Descargar PNG",
      exportToCSV: "Descargar CSV",
      menu: "Men\xFA",
      selection: "Selecci\xF3n",
      selectionZoom: "Zoom de selecci\xF3n",
      zoomIn: "Acercar",
      zoomOut: "Alejar",
      pan: "Desplazar",
      reset: "Restablecer zoom"
    }
  }
};
var chartPalettes = {
  light: ["#2563eb", "#4f46e5", "#0f766e", "#f59e0b", "#dc2626", "#7c3aed"],
  dark: ["#3b82f6", "#818cf8", "#2dd4bf", "#fbbf24", "#f87171", "#a78bfa"]
};
var CLASHING_SLOT = { indigo: 1, teal: 2, green: 2, yellow: 3, red: 4, orange: 4, pink: 4, violet: 5 };
function palette(dark) {
  const base = dark ? chartPalettes.dark : chartPalettes.light;
  const root = document.documentElement;
  const color = root.getAttribute("data-mi-color");
  if (!color || color === "default") return base;
  const accent = getComputedStyle(root).getPropertyValue(dark ? "--mi-primary-tint-45" : "--mi-primary-chart").trim();
  if (!accent) return base;
  const colors = [accent, ...base.slice(1)];
  if (CLASHING_SLOT[color]) colors[CLASHING_SLOT[color]] = base[0];
  return colors;
}
function isDarkTheme() {
  return document.documentElement.getAttribute("data-bs-theme") === "dark";
}
function themeOptions(dark) {
  const textColor = dark ? "#cbd5e1" : "#475569";
  const gridColor = dark ? "rgba(255, 255, 255, 0.1)" : "#e2e8f0";
  const axisBorder = dark ? "rgba(255, 255, 255, 0.12)" : "#e2e8f0";
  return {
    theme: { mode: dark ? "dark" : "light" },
    chart: {
      background: "transparent",
      foreColor: textColor
    },
    grid: {
      borderColor: gridColor
    },
    xaxis: {
      axisBorder: { color: axisBorder },
      axisTicks: { color: axisBorder },
      labels: { style: { colors: textColor, fontSize: "11px" } }
    },
    yaxis: {
      labels: { style: { colors: textColor, fontSize: "11px" } }
    },
    legend: {
      labels: { colors: textColor }
    },
    tooltip: {
      theme: dark ? "dark" : "light"
    }
  };
}
function baseDefaults(dark) {
  return {
    colors: palette(dark),
    chart: {
      height: 260,
      fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
      locales: [localeEs],
      defaultLocale: "es",
      toolbar: { show: false },
      zoom: { enabled: false },
      animations: {
        enabled: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        speed: 450
      }
    },
    dataLabels: { enabled: false },
    grid: {
      strokeDashArray: 4,
      padding: { top: 4, right: 8, bottom: 0, left: 8 },
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } }
    },
    legend: {
      position: "top",
      horizontalAlign: "left",
      fontSize: "12px",
      fontWeight: 500,
      markers: { size: 6, strokeWidth: 0 }
    },
    xaxis: {
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    tooltip: {
      shared: true,
      intersect: false
    },
    ...themeOptions(dark)
  };
}
var chartPresets = {
  area: {
    chart: { type: "area" },
    stroke: { curve: "smooth", width: 2.25 },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.28,
        opacityTo: 0.02,
        stops: [0, 95, 100]
      }
    },
    markers: { size: 0, hover: { size: 5 } }
  },
  line: {
    chart: { type: "line" },
    stroke: { curve: "smooth", width: 2.5 },
    markers: { size: 0, hover: { size: 5 } }
  },
  bar: {
    chart: { type: "bar" },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "52%",
        borderRadius: 6,
        borderRadiusApplication: "end"
      }
    },
    stroke: { show: true, width: 2, colors: ["transparent"] }
  },
  stackedBar: {
    chart: { type: "bar", stacked: true },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "48%",
        borderRadius: 6,
        borderRadiusApplication: "end",
        borderRadiusWhenStacked: "last"
      }
    }
  },
  horizontalBar: {
    chart: { type: "bar" },
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: "56%",
        borderRadius: 6,
        borderRadiusApplication: "end"
      }
    },
    grid: {
      xaxis: { lines: { show: true } },
      yaxis: { lines: { show: false } }
    },
    tooltip: { shared: false, intersect: true }
  },
  sparkline: {
    chart: {
      type: "area",
      height: 40,
      sparkline: { enabled: true }
    },
    stroke: { curve: "smooth", width: 2 },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.25,
        opacityTo: 0,
        stops: [0, 100]
      }
    },
    tooltip: {
      fixed: { enabled: false },
      x: { show: false },
      y: { title: { formatter: () => "" } },
      marker: { show: false }
    }
  },
  sparklineBar: {
    chart: {
      type: "bar",
      height: 40,
      sparkline: { enabled: true }
    },
    plotOptions: {
      bar: {
        columnWidth: "62%",
        borderRadius: 3
      }
    },
    tooltip: {
      fixed: { enabled: false },
      x: { show: false },
      y: { title: { formatter: () => "" } },
      marker: { show: false }
    }
  }
};
function isPlainObject(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}
function deepMerge(...sources) {
  const out = {};
  for (const src of sources) {
    if (!isPlainObject(src)) continue;
    for (const [k, v] of Object.entries(src)) {
      if (isPlainObject(v) && isPlainObject(out[k])) out[k] = deepMerge(out[k], v);
      else out[k] = Array.isArray(v) ? v.slice() : v;
    }
  }
  return out;
}
var registry = /* @__PURE__ */ new Set();
var observerBound = false;
function syncChartsTheme() {
  const dark = isDarkTheme();
  const patch = themeOptions(dark);
  for (const entry of registry) {
    if (!entry.el.isConnected) {
      registry.delete(entry);
      continue;
    }
    const update = entry.customColors ? patch : { ...patch, colors: palette(dark) };
    entry.instance.updateOptions(update, false, false);
  }
}
function bindThemeObserver() {
  if (observerBound) return;
  observerBound = true;
  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.attributeName === "data-bs-theme" || m.attributeName === "data-mi-color") {
        syncChartsTheme();
        break;
      }
    }
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-bs-theme", "data-mi-color"] });
}
function chart(target, options = {}) {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) throw new Error(`[mi-ui] chart: element not found: ${target}`);
  if (el._miChart) return el._miChart;
  const { preset, ...userOptions } = options;
  const presetKey = preset || el.dataset.miChartPreset;
  const presetConfig = presetKey && chartPresets[presetKey] ? chartPresets[presetKey] : {};
  if (!el.classList.contains("mi-chart")) el.classList.add("mi-chart");
  if (!el.hasAttribute("role") && (el.hasAttribute("aria-label") || el.dataset.miChartTitle)) {
    el.setAttribute("role", "region");
    if (!el.hasAttribute("aria-label") && el.dataset.miChartTitle) {
      el.setAttribute("aria-label", el.dataset.miChartTitle);
    }
  }
  const dark = isDarkTheme();
  const merged = deepMerge(baseDefaults(dark), presetConfig, userOptions);
  const instance = new ApexCharts(el, merged);
  const entry = { el, instance, customColors: Boolean(userOptions.colors) };
  const origDestroy = instance.destroy.bind(instance);
  instance.destroy = () => {
    registry.delete(entry);
    delete el._miChart;
    return origDestroy();
  };
  el._miChart = instance;
  registry.add(entry);
  bindThemeObserver();
  instance.render();
  return instance;
}
function parseOptions(el) {
  const raw = el.getAttribute("data-mi-chart");
  if (raw && raw.trim()) {
    try {
      return JSON.parse(raw);
    } catch {
      console.warn("[mi-ui] data-mi-chart must be valid JSON:", el);
      return {};
    }
  }
  const script = el.querySelector('script[type="application/json"]');
  if (script) {
    try {
      const parsed = JSON.parse(script.textContent || "{}");
      script.remove();
      return parsed;
    } catch {
      console.warn("[mi-ui] inline chart JSON is invalid:", el);
    }
  }
  return {};
}
function initCharts(root = document) {
  root.querySelectorAll("[data-mi-chart]").forEach((el) => {
    if (!el._miChart) chart(el, parseOptions(el));
  });
}
window.ApexCharts = ApexCharts;
window.MiUI = Object.assign(window.MiUI || {}, { ApexCharts, chart, initCharts, chartPresets, chartPalettes });
var charts_default = chart;
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => initCharts());
else initCharts();
export {
  ApexCharts,
  chart,
  chartPalettes,
  chartPresets,
  charts_default as default,
  initCharts
};
