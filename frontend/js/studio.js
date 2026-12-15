/**
 * studio.js - Dedicated Before/After Studio controller
 * Syncs with audit state, provides 1-click preset switching and clean code export
 */

let activeStudioHtml = "";

$(document).ready(function () {
  loadInitialStudioContent();

  $(".preset-chip").on("click", function () {
    const key = $(this).data("preset");
    $(".preset-chip").removeClass("active");
    $(this).addClass("active");
    loadPreset(key);
  });

  $("#copy-code-btn").on("click", function () {
    if (!activeStudioHtml) return;
    navigator.clipboard.writeText(activeStudioHtml).then(() => {
      const toastEl = document.getElementById("copyToast");
      const toast = new bootstrap.Toast(toastEl);
      toast.show();
    });
  });
});

function loadInitialStudioContent() {
  const presets = window.UI_PRESETS || {};
  try {
    const rawHistory = localStorage.getItem("ui_roast_history");
    if (rawHistory) {
      const history = JSON.parse(rawHistory);
      if (history.length > 0 && history[0].data && history[0].data.redesigned_html) {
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
  $("#clean-code-display").text(afterHtml);
}
