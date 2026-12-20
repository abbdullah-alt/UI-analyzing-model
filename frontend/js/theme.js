/**
 * Shared 5-Theme Controller for AI UI/UX Review Studio
 * Supports 4 dark modes (Midnight Dark, Espresso Noir, Obsidian Forest, Crimson Velvet)
 * and 1 basic light mode (Basic Light).
 */
(function (window, document) {
  "use strict";

  const STORAGE_KEY = "ui_theme_mode";

  const THEMES = {
    midnight: {
      id: "midnight",
      label: "Midnight Dark",
      shortLabel: "Midnight",
      bsTheme: "dark",
      icon: "bi-moon-stars-fill",
      swatchBg: "#090d16",
      swatchAccent: "#6366f1",
    },
    espresso: {
      id: "espresso",
      label: "Espresso Noir",
      shortLabel: "Espresso",
      bsTheme: "dark",
      icon: "bi-cup-hot-fill",
      swatchBg: "#16110e",
      swatchAccent: "#d98a4e",
    },
    obsidian: {
      id: "obsidian",
      label: "Obsidian Forest",
      shortLabel: "Obsidian",
      bsTheme: "dark",
      icon: "bi-tree-fill",
      swatchBg: "#0b1411",
      swatchAccent: "#34d399",
    },
    velvet: {
      id: "velvet",
      label: "Crimson Velvet",
      shortLabel: "Velvet",
      bsTheme: "dark",
      icon: "bi-gem",
      swatchBg: "#140c16",
      swatchAccent: "#f43f5e",
    },
    light: {
      id: "light",
      label: "Basic Light",
      shortLabel: "Light",
      bsTheme: "light",
      icon: "bi-sun-fill",
      swatchBg: "#f8fafc",
      swatchAccent: "#4f46e5",
    },
  };

  function normalizeThemeId(raw) {
    if (!raw || raw === "dark") return "midnight";
    if (raw === "latte" || raw === "sage") return "light";
    if (THEMES[raw]) return raw;
    return "midnight";
  }

  function applyTheme(rawId, persist) {
    const id = normalizeThemeId(rawId);
    const theme = THEMES[id];
    const root = document.documentElement;

    root.setAttribute("data-bs-theme", theme.bsTheme);
    root.setAttribute("data-ui-theme", theme.id);

    if (persist !== false) {
      try {
        localStorage.setItem(STORAGE_KEY, theme.id);
      } catch (_) {
        // Ignore storage errors in restricted contexts
      }
    }

    syncPickerUI(theme);
    return theme;
  }

  function syncPickerUI(theme) {
    document.querySelectorAll("[data-theme-label]").forEach((el) => {
      el.textContent = theme.shortLabel;
    });

    document.querySelectorAll("[data-theme-icon]").forEach((el) => {
      el.className = `bi ${theme.icon} theme-trigger-icon`;
    });

    document.querySelectorAll("[data-theme-swatch]").forEach((el) => {
      el.style.setProperty("--sw-bg", theme.swatchBg);
      el.style.setProperty("--sw-accent", theme.swatchAccent);
    });

    document.querySelectorAll(".theme-picker-trigger").forEach((btn) => {
      if (theme.bsTheme === "light") {
        btn.classList.remove("btn-outline-secondary");
        btn.classList.add("btn-outline-dark");
      } else {
        btn.classList.remove("btn-outline-dark");
        btn.classList.add("btn-outline-secondary");
      }
    });

    document.querySelectorAll("[data-ui-theme-option]").forEach((opt) => {
      const isSelected = opt.getAttribute("data-ui-theme-option") === theme.id;
      opt.classList.toggle("active", isSelected);
      opt.setAttribute("aria-pressed", isSelected ? "true" : "false");
    });
  }

  function init() {
    let saved = "midnight";
    try {
      saved = localStorage.getItem(STORAGE_KEY) || "midnight";
    } catch (_) {
      saved = "midnight";
    }
    applyTheme(saved, false);

    if (!document.documentElement.dataset.themeListenerBound) {
      document.documentElement.dataset.themeListenerBound = "true";

      document.addEventListener("click", (e) => {
        const option = e.target.closest("[data-ui-theme-option]");
        if (!option) return;
        const nextId = option.getAttribute("data-ui-theme-option");
        applyTheme(nextId, true);
      });

      window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY && e.newValue) {
          applyTheme(e.newValue, false);
        }
      });
    }
  }

  window.StudioTheme = {
    THEMES,
    init,
    apply: applyTheme,
    current: function () {
      return normalizeThemeId(document.documentElement.getAttribute("data-ui-theme"));
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
