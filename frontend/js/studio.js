/**
 * studio.js - Dedicated Before/After Studio controller
 * Syncs with audit state, provides 1-click preset switching and clean code export
 */

let activeStudioHtml = "";

$(document).ready(function () {
  initStudioThemeMode();
  loadInitialStudioContent();

  $(".preset-chip").on("click", function () {
    const key = $(this).data("preset");
    $(".preset-chip").removeClass("active");
    $(this).addClass("active");
    loadPreset(key);
  });

  $("#download-code-btn").on("click", function () {
    if (!activeStudioHtml) return;
    const blob = new Blob([activeStudioHtml], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "redesigned-ui.html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  $("#copy-code-btn").on("click", function () {
    if (!activeStudioHtml) return;
    navigator.clipboard.writeText(activeStudioHtml).then(() => {
      const toastEl = document.getElementById("copyToast");
      const toast = bootstrap.Toast.getOrCreateInstance(toastEl);
      toast.show();
    }).catch((err) => {
      console.error("Clipboard copy failed:", err);
    });
  });
});

function initStudioThemeMode() {
  const savedMode = localStorage.getItem("ui_theme_mode") || "dark";
  applyStudioThemeMode(savedMode);
  $("#theme-mode-toggle").on("click", function () {
    const current = document.documentElement.getAttribute("data-bs-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    applyStudioThemeMode(next);
    localStorage.setItem("ui_theme_mode", next);
  });
}

function applyStudioThemeMode(mode) {
  document.documentElement.setAttribute("data-bs-theme", mode);
  const icon = $("#theme-toggle-icon");
  const text = $("#theme-toggle-text");
  if (mode === "light") {
    icon.removeClass("bi-moon-stars-fill").addClass("bi-sun-fill");
    text.text("Light");
    $("#theme-mode-toggle").removeClass("btn-outline-secondary").addClass("btn-outline-dark");
  } else {
    icon.removeClass("bi-sun-fill").addClass("bi-moon-stars-fill");
    text.text("Dark");
    $("#theme-mode-toggle").removeClass("btn-outline-dark").addClass("btn-outline-secondary");
  }
}

function loadInitialStudioContent() {
  const presets = window.UI_PRESETS || {};
  try {
    const rawHistory = localStorage.getItem("ui_roast_history");
    if (rawHistory) {
      const history = JSON.parse(rawHistory);
      if (history.length > 0 && history[0].data && history[0].data.redesigned_html) {
        if (history[0].theme) {
          document.documentElement.setAttribute("data-redesign-theme", history[0].theme);
        }
        const beforeHtml = history[0].originalHtml || (presets.cluttered_form && presets.cluttered_form.before) || "";
        setStudioLayers(beforeHtml, history[0].data.redesigned_html);
        return;
      }
    }
  } catch (e) {}

  loadPreset("cluttered_form");
}

function loadPreset(key) {
  const presets = window.UI_PRESETS || {};
  const item = presets[key];
  if (!item) return;
  setStudioLayers(item.before, item.after);
}

function setStudioLayers(beforeHtml, afterHtml) {
  const beforeIframe = document.getElementById("before-iframe");
  const afterIframe = document.getElementById("after-iframe");

  if (beforeIframe) beforeIframe.srcdoc = beforeHtml;
  if (afterIframe) afterIframe.srcdoc = afterHtml;

  activeStudioHtml = afterHtml;
  const codeEl = document.getElementById("clean-code-display");
  if (codeEl) {
    codeEl.removeAttribute("data-highlighted");
    codeEl.textContent = afterHtml || "";
    if (window.hljs && typeof window.hljs.highlightElement === "function" && afterHtml) {
      window.hljs.highlightElement(codeEl);
    }
  }
}
