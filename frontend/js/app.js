/**
 * app.js - Frontend orchestration, 1-click presets, API integration, DOM updates & localStorage history
 */

const API_BASE_URL =
  window.location.protocol.startsWith("http") &&
  (window.location.port === "8000" || window.location.pathname.startsWith("/frontend"))
    ? window.location.origin
    : "http://127.0.0.1:8000";

let currentRedesignedHtml = "";
let currentOriginalHtml = "";
let currentSelectedTheme = "midnight_slate";
let currentPresetKey = "cluttered_form";
let waitTimerInterval = null;
let waitStartTime = 0;
let lastPreviewImageUrl = null;
let lastBeforeImageUrl = null;
let resumeParticleLogo = null;
let activeStudioAbortController = null;
let studioRequestSeq = 0;

function startWaitTimers() {
  if (!$("#studio-wait-timer").length) return;
  waitStartTime = Date.now();
  $("#studio-wait-timer").text("0.0s");

  if (waitTimerInterval) clearInterval(waitTimerInterval);
  waitTimerInterval = setInterval(() => {
    const elapsedSeconds = ((Date.now() - waitStartTime) / 1000).toFixed(1);
    $("#studio-wait-timer").text(`${elapsedSeconds}s`);
  }, 100);
}

function stopWaitTimers() {
  if (waitTimerInterval) {
    clearInterval(waitTimerInterval);
    waitTimerInterval = null;
  }
}

// Initialize on DOM ready
$(document).ready(function () {
  initThemeMode();
  loadAuditHistory();
  setupEventListeners();
  setupFlawFilters();
});

function initThemeMode() {
  const savedMode = localStorage.getItem("ui_theme_mode") || "dark";
  setThemeMode(savedMode);

  $("#theme-mode-toggle").on("click", function () {
    const currentMode = $("html").attr("data-bs-theme") || "dark";
    const newMode = currentMode === "dark" ? "light" : "dark";
    setThemeMode(newMode);
    localStorage.setItem("ui_theme_mode", newMode);
  });
}

function setThemeMode(mode) {
  $("html").attr("data-bs-theme", mode);
  const icon = $("#theme-toggle-icon");
  const text = $("#theme-toggle-text");

  if (mode === "light") {
    icon.removeClass("bi-moon-stars-fill text-warning").addClass("bi-sun-fill text-warning");
    text.text("Light");
    $("#theme-mode-toggle").removeClass("btn-outline-secondary").addClass("btn-outline-dark");
  } else {
    icon.removeClass("bi-sun-fill text-warning").addClass("bi-moon-stars-fill text-warning");
    text.text("Dark");
    $("#theme-mode-toggle").removeClass("btn-outline-dark").addClass("btn-outline-secondary");
  }
}

function showToast(message, variant = "danger") {
  const toastEl = document.getElementById("appToast");
  const bodyEl = document.getElementById("appToastBody");
  if (!toastEl || !bodyEl) return;

  toastEl.classList.remove("text-bg-danger", "text-bg-warning", "text-bg-success", "text-bg-info");
  toastEl.classList.add(`text-bg-${variant}`);
  bodyEl.textContent = message;

  const toast = bootstrap.Toast.getOrCreateInstance(toastEl);
  toast.show();
}

function updateCodeModal(html) {
  const codeEl = document.getElementById("clean-code-display");
  if (!codeEl) return;
  codeEl.removeAttribute("data-highlighted");
  codeEl.textContent = html || "";
  if (window.hljs && typeof window.hljs.highlightElement === "function" && html) {
    window.hljs.highlightElement(codeEl);
  }
}

function downloadRedesignedHtml() {
  if (!currentRedesignedHtml) return;
  const blob = new Blob([currentRedesignedHtml], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "redesigned-ui.html";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function setupEventListeners() {
  // Landing page -> Workspace transition
  $("#enter-studio-btn").on("click", function () {
    $("#landing-page").addClass("d-none");
    $("#workspace-app").removeClass("d-none");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Navbar brand -> Back to Landing page
  $("#brand-home-link").on("click", function (e) {
    e.preventDefault();
    $("#workspace-app").addClass("d-none");
    $("#landing-page").removeClass("d-none");
    if (typeof resumeParticleLogo === "function") resumeParticleLogo();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Interactive grain/particle logo on Landing Page
  initParticleLogo();

  // Preset Chips
  $(".preset-chip").on("click", function () {
    const presetKey = $(this).data("preset");
    $(".preset-chip").removeClass("active");
    $(this).addClass("active");
    applyPreset(presetKey);
    // Always switch to Paste HTML/CSS tab so preset code is immediately visible and ready
    const htmlTabEl = document.getElementById("html-tab");
    if (htmlTabEl && window.bootstrap) {
      bootstrap.Tab.getOrCreateInstance(htmlTabEl).show();
    }
  });

  // Sync active theme accent color on initial load
  applyRedesignThemeAccent(currentSelectedTheme);

  // Color Theme Chips (16 Palettes) - Live hot-swap if redesign already exists
  $(document).on("click", ".theme-palette-chip", function () {
    const selectedTheme = $(this).data("theme");
    if (selectedTheme === currentSelectedTheme) return;

    $(".theme-palette-chip").removeClass("active");
    $(this).addClass("active");
    currentSelectedTheme = selectedTheme;
    applyRedesignThemeAccent(selectedTheme);

    if (currentRedesignedHtml) {
      restyleCurrentDesign(selectedTheme);
    }
  });

  // Viewport Width Switcher (Desktop = Split Slider | Tablet & Mobile = Before/After Buttons)
  function setViewportMode(width) {
    const mode = width === "390px" ? "mobile" : width === "768px" ? "tablet" : "desktop";
    const box = $("#comparison-box");
    $("#viewport-switcher button").removeClass("active");
    $("#viewport-switcher button").filter((_, el) => $(el).data("width") === width).addClass("active");
    box.attr("data-viewport", mode).css("max-width", width);

    if (mode === "desktop") {
      box.removeAttr("data-device-view");
      $("#device-view-toggle").addClass("d-none").removeClass("d-flex");
      $("#desktop-split-status").removeClass("d-none").addClass("d-flex");
      const beforeLayer = document.getElementById("before-layer");
      const handle = document.getElementById("slider-handle");
      if (beforeLayer) beforeLayer.style.clipPath = "inset(0 50% 0 0)";
      if (handle) handle.style.left = "50%";
    } else {
      const currentView = box.attr("data-device-view") || "after";
      box.attr("data-device-view", currentView);
      $("#desktop-split-status").addClass("d-none").removeClass("d-flex");
      $("#device-view-toggle").removeClass("d-none").addClass("d-flex");
      $("#device-view-toggle .device-view-btn").removeClass("active");
      $("#device-view-toggle .device-view-btn").filter((_, el) => $(el).data("view") === currentView).addClass("active");
    }
  }

  $("#viewport-switcher button").on("click", function () {
    setViewportMode($(this).data("width") || "100%");
  });

  // Auto-enable Before/After toggle buttons on actual phone/tablet screens
  if (window.innerWidth <= 576) {
    setViewportMode("390px");
  } else if (window.innerWidth <= 768) {
    setViewportMode("768px");
  }

  // Tablet & Mobile Before/After View Buttons
  $("#device-view-toggle .device-view-btn").on("click", function () {
    const view = $(this).data("view");
    $("#device-view-toggle .device-view-btn").removeClass("active");
    $(this).addClass("active");
    $("#comparison-box").attr("data-device-view", view);
  });

  // Image Upload Preview
  $("#ui-image-input").on("change", function (e) {
    const file = e.target.files[0];
    if (lastPreviewImageUrl) {
      URL.revokeObjectURL(lastPreviewImageUrl);
      lastPreviewImageUrl = null;
    }
    if (file) {
      lastPreviewImageUrl = URL.createObjectURL(file);
      $("#image-upload-preview").attr("src", lastPreviewImageUrl);
      $("#image-preview-wrapper").removeClass("d-none");
    } else {
      $("#image-preview-wrapper").addClass("d-none");
    }
  });

  // Submit Audit Button
  $("#analyze-btn").on("click", function () {
    performUIAudit();
  });

  // Iterative Refinement
  $("#refine-btn").on("click", function () {
    refineCurrentDesign();
  });
  $("#refine-input").on("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      refineCurrentDesign();
    }
  });

  // Download HTML buttons
  $("#download-code-btn, #download-code-btn-modal").on("click", function () {
    downloadRedesignedHtml();
  });

  // Copy Code to Clipboard Modal Button
  $("#copy-code-btn, #copy-code-btn-bottom").on("click", function () {
    if (!currentRedesignedHtml) return;

    navigator.clipboard.writeText(currentRedesignedHtml).then(() => {
      const toastEl = document.getElementById("copyToast");
      const toast = bootstrap.Toast.getOrCreateInstance(toastEl);
      toast.show();
    }).catch(err => {
      console.error("Clipboard copy failed:", err);
      showToast("Failed to copy code to clipboard.", "danger");
    });
  });

  // Clear Audit History
  $("#clear-history-btn").on("click", function () {
    localStorage.removeItem("ui_roast_history");
    loadAuditHistory();
  });
}

function applyRedesignThemeAccent(themeKey) {
  if (!themeKey) return;
  document.documentElement.setAttribute("data-redesign-theme", themeKey);
}

function applyPreset(key) {
  const presets = window.UI_PRESETS || {};
  const preset = presets[key];
  if (!preset || !preset.before) return;

  currentPresetKey = key;
  $("#ui-html-input").val(preset.before);
}

async function restyleCurrentDesign(selectedTheme) {
  if (activeStudioAbortController) {
    activeStudioAbortController.abort();
  }
  const controller = new AbortController();
  activeStudioAbortController = controller;
  const reqId = ++studioRequestSeq;

  const studioOverlay = $("#studio-processing-overlay");
  studioOverlay.removeClass("d-none");
  startWaitTimers();

  try {
    const formData = new FormData();
    formData.append("theme", selectedTheme);
    formData.append("html_code", currentRedesignedHtml);

    const response = await fetch(`${API_BASE_URL}/api/restyle`, {
      method: "POST",
      body: formData,
      signal: controller.signal
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `Server error: ${response.status}`);
    }

    const data = await response.json();
    if (reqId !== studioRequestSeq) return;
    if (data.redesigned_html) {
      currentRedesignedHtml = data.redesigned_html;
      const afterIframe = document.getElementById("after-iframe");
      if (afterIframe) afterIframe.srcdoc = currentRedesignedHtml;
      updateCodeModal(currentRedesignedHtml);
      updateAIModeBadge(data);
      updateLatestHistoryRedesign(currentRedesignedHtml, selectedTheme);
    }
  } catch (error) {
    if (error && error.name === "AbortError") return;
    console.error("Restyle error:", error);
    showToast(`Could not restyle design: ${error.message}`, "danger");
  } finally {
    if (reqId === studioRequestSeq) {
      stopWaitTimers();
      studioOverlay.addClass("d-none");
      activeStudioAbortController = null;
    }
  }
}

async function refineCurrentDesign() {
  if (!currentRedesignedHtml) {
    showToast("Run an audit first before refining the redesign.", "warning");
    return;
  }
  const instruction = ($("#refine-input").val() || "").trim();
  if (!instruction) {
    showToast("Enter a refinement instruction first.", "warning");
    return;
  }

  if (activeStudioAbortController) {
    activeStudioAbortController.abort();
  }
  const controller = new AbortController();
  activeStudioAbortController = controller;
  const reqId = ++studioRequestSeq;

  const studioOverlay = $("#studio-processing-overlay");
  const refineBtn = $("#refine-btn");
  studioOverlay.removeClass("d-none");
  refineBtn.prop("disabled", true);
  startWaitTimers();

  try {
    const formData = new FormData();
    formData.append("html_code", currentRedesignedHtml);
    formData.append("instruction", instruction);
    formData.append("theme", currentSelectedTheme);

    const response = await fetch(`${API_BASE_URL}/api/refine`, {
      method: "POST",
      body: formData,
      signal: controller.signal
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `Server error: ${response.status}`);
    }

    const data = await response.json();
    if (reqId !== studioRequestSeq) return;
    if (data.redesigned_html) {
      currentRedesignedHtml = data.redesigned_html;
      const afterIframe = document.getElementById("after-iframe");
      if (afterIframe) afterIframe.srcdoc = currentRedesignedHtml;
      updateCodeModal(currentRedesignedHtml);
      updateAIModeBadge(data);
      updateLatestHistoryRedesign(currentRedesignedHtml, currentSelectedTheme);
      $("#refine-input").val("");
      showToast("Refinement applied to redesign!", "success");
    }
  } catch (error) {
    if (error && error.name === "AbortError") return;
    console.error("Refine error:", error);
    showToast(`Could not apply refinement: ${error.message}`, "danger");
  } finally {
    if (reqId === studioRequestSeq) {
      stopWaitTimers();
      studioOverlay.addClass("d-none");
      refineBtn.prop("disabled", false);
      activeStudioAbortController = null;
    }
  }
}

function getActiveTone() {
  return "constructive";
}

function getActiveInputMode() {
  return $("#html-tab").hasClass("active") ? "html" : "image";
}

async function performUIAudit(shouldScroll = true) {
  const tone = getActiveTone();
  const inputMode = getActiveInputMode();
  const formData = new FormData();
  formData.append("tone", tone);
  formData.append("theme", currentSelectedTheme);

  let rawHtml = null;
  let imageFile = null;

  if (inputMode === "html") {
    rawHtml = $("#ui-html-input").val().trim();
    if (!rawHtml) {
      if (shouldScroll) showToast("Please paste HTML code or choose a demo preset.", "warning");
      return;
    }
    currentOriginalHtml = rawHtml;
    formData.append("html_code", rawHtml);
  } else {
    const fileInput = document.getElementById("ui-image-input");
    if (!fileInput.files || fileInput.files.length === 0) {
      if (shouldScroll) showToast("Please select an image file to upload.", "warning");
      return;
    }
    imageFile = fileInput.files[0];
    currentOriginalHtml = "";
    formData.append("image", imageFile);
  }

  // Set Loading UI State
  toggleLoading(true);
  updateBeforePreview(rawHtml, imageFile);

  try {
    const response = await fetch(`${API_BASE_URL}/api/analyze-ui`, {
      method: "POST",
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `Server error: ${response.status}`);
    }

    const data = await response.json();
    renderAuditResults(data);
    saveAuditToHistory(tone, inputMode, data, rawHtml || "");

    // Smoothly scroll down to the Grand Before/After Studio if user submitted manually
    if (shouldScroll) {
      const studioSection = document.getElementById("studio-section");
      if (studioSection) {
        setTimeout(() => {
          studioSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 350);
      }
    }

  } catch (error) {
    console.error("Audit error:", error);
    if (shouldScroll) {
      showToast(`Could not complete UI audit: ${error.message}. Ensure backend is running at ${API_BASE_URL}`, "danger");
    }
  } finally {
    toggleLoading(false);
  }
}

function toggleLoading(isLoading) {
  const btn = $("#analyze-btn");
  const spinner = $("#btn-spinner");
  const btnText = $("#btn-text");
  const studioOverlay = $("#studio-processing-overlay");
  const flawsOverlay = $("#flaws-processing-overlay");

  if (isLoading) {
    btn.prop("disabled", true);
    spinner.removeClass("d-none");
    btnText.text("Analyzing & Redesigning...");

    // Show processing overlays with live wait timer in both areas
    studioOverlay.removeClass("d-none");
    flawsOverlay.removeClass("d-none");
    startWaitTimers();

    // Render skeleton placeholders in critiques container
    renderSkeletonCritiques();
  } else {
    btn.prop("disabled", false);
    spinner.addClass("d-none");
    btnText.html('<i class="bi bi-lightning-charge me-1"></i> Analyze & Redesign UI');

    // Hide processing overlays and stop timer
    studioOverlay.addClass("d-none");
    flawsOverlay.addClass("d-none");
    stopWaitTimers();
  }
}

function renderSkeletonCritiques() {
  let skeletons = "";
  for (let i = 0; i < 3; i++) {
    skeletons += `
      <div class="glass-panel p-3 border-secondary border-opacity-25">
        <div class="d-flex justify-content-between mb-2">
          <span class="skeleton-box" style="width: 80px; height: 18px;"></span>
          <span class="skeleton-box" style="width: 60px; height: 18px;"></span>
        </div>
        <div class="skeleton-box w-100 mb-2" style="height: 14px;"></div>
        <div class="skeleton-box w-75 mb-3" style="height: 14px;"></div>
        <div class="skeleton-box w-50" style="height: 12px;"></div>
      </div>
    `;
  }
  $("#critiques-container").html(skeletons);
}

function updateBeforePreview(htmlCode, imageFile) {
  const beforeIframe = document.getElementById("before-iframe");
  const beforeImage = document.getElementById("before-image");

  if (lastBeforeImageUrl) {
    URL.revokeObjectURL(lastBeforeImageUrl);
    lastBeforeImageUrl = null;
  }

  if (imageFile) {
    lastBeforeImageUrl = URL.createObjectURL(imageFile);
    beforeImage.src = lastBeforeImageUrl;
    $(beforeImage).removeClass("d-none");
    $(beforeIframe).addClass("d-none");
  } else if (htmlCode) {
    beforeIframe.srcdoc = htmlCode;
    $(beforeIframe).removeClass("d-none");
    $(beforeImage).addClass("d-none");
  }
}

function animateScoreCounter(targetScore) {
  const el = document.getElementById("overall-score");
  if (!el) return;

  let current = 0;
  const duration = 1000;
  const startTime = performance.now();

  function updateCounter(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Ease-out cubic
    const easeOutProgress = 1 - Math.pow(1 - progress, 3);
    const scoreVal = Math.floor(easeOutProgress * targetScore);
    
    el.textContent = scoreVal;

    if (progress < 1) {
      requestAnimationFrame(updateCounter);
    } else {
      el.textContent = targetScore;
    }
  }

  requestAnimationFrame(updateCounter);
}

let currentCritiquesList = [];
let currentFilterSeverity = "all";
let currentFilterCategory = "all";

// Setup flaw filtering (Severity buttons + Metric mini-tiles category filter)
function setupFlawFilters() {
  // Severity filter buttons ("All", "Critical", "Moderate", "Polish")
  $("#flaw-filters button").on("click", function () {
    $("#flaw-filters button").removeClass("active");
    $(this).addClass("active");
    currentFilterSeverity = $(this).data("filter");
    renderFilteredCritiques();
  });

  // Metric mini-tiles category click + keyboard handlers (Contrast, Hierarchy, Spacing, Responsiveness)
  function toggleMetricCategory(tileEl) {
    const clickedCategory = $(tileEl).data("category");

    if (currentFilterCategory.toLowerCase() === clickedCategory.toLowerCase()) {
      resetFlawCategoryFilter();
    } else {
      currentFilterCategory = clickedCategory;
      $(".metric-mini-tile").removeClass("active-category-filter").attr("aria-pressed", "false");
      $(tileEl).addClass("active-category-filter").attr("aria-pressed", "true");

      $("#active-category-name").text(clickedCategory);
      $("#active-category-indicator").removeClass("d-none");
    }

    renderFilteredCritiques();
  }

  $(document).on("click", ".metric-mini-tile[data-category]", function () {
    toggleMetricCategory(this);
  });

  $(document).on("keydown", ".metric-mini-tile[data-category]", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleMetricCategory(this);
    }
  });

  // Clear active category filter badge click
  $(document).on("click", "#clear-category-filter", function (e) {
    e.stopPropagation();
    resetFlawCategoryFilter();
    renderFilteredCritiques();
  });
}

function resetFlawCategoryFilter() {
  currentFilterCategory = "all";
  $(".metric-mini-tile").removeClass("active-category-filter").attr("aria-pressed", "false");
  $("#active-category-indicator").addClass("d-none");
}

function resetAllFlawFilters() {
  resetFlawCategoryFilter();
  currentFilterSeverity = "all";
  $("#flaw-filters button").removeClass("active");
  $("#flaw-filters button[data-filter='all']").addClass("active");
  renderFilteredCritiques();
}
window.resetAllFlawFilters = resetAllFlawFilters;

function categoryMatches(itemCategory, targetCategory) {
  if (!targetCategory || targetCategory === "all") return true;
  if (!itemCategory) return false;

  const iCat = itemCategory.trim().toLowerCase();
  const tCat = targetCategory.trim().toLowerCase();

  if (iCat === tCat) return true;
  if (iCat.includes(tCat) || tCat.includes(iCat)) return true;

  // Flexible category matching for AI responses
  if (tCat.startsWith("cont") && (iCat.startsWith("cont") || iCat.includes("color") || iCat.includes("wcag") || iCat.includes("readab"))) return true;
  if (tCat.startsWith("hier") && (iCat.startsWith("hier") || iCat.includes("typo") || iCat.includes("heading") || iCat.includes("font") || iCat.includes("scale"))) return true;
  if (tCat.startsWith("spac") && (iCat.startsWith("spac") || iCat.includes("margin") || iCat.includes("padding") || iCat.includes("layout") || iCat.includes("gap"))) return true;
  if (tCat.startsWith("resp") && (iCat.startsWith("resp") || iCat.includes("mobile") || iCat.includes("viewport") || iCat.includes("screen") || iCat.includes("flex") || iCat.includes("grid"))) return true;

  return false;
}

function updateRadialGauge(score) {
  const circle = document.getElementById("gauge-fill-circle");
  if (!circle) return;

  const circumference = 2 * Math.PI * 42; // ~263.89
  const offset = circumference - (score / 100) * circumference;

  circle.style.strokeDasharray = `${circumference}`;
  circle.style.strokeDashoffset = `${offset}`;

  // Update stroke color based on health threshold
  if (score >= 80) {
    circle.style.stroke = "#10b981";
    $("#overall-score").css("color", "#10b981");
    $("#audit-health-pill").html('<i class="bi bi-shield-fill-check text-success me-1"></i> Excellent Health')
      .removeClass("bg-secondary bg-warning bg-danger text-light text-warning text-danger border-secondary border-warning border-danger")
      .addClass("bg-success bg-opacity-25 text-success border-success");
  } else if (score >= 50) {
    circle.style.stroke = "#f59e0b";
    $("#overall-score").css("color", "#f59e0b");
    $("#audit-health-pill").html('<i class="bi bi-exclamation-triangle-fill text-warning me-1"></i> Moderate Flaws')
      .removeClass("bg-secondary bg-success bg-danger text-light text-success text-danger border-secondary border-success border-danger")
      .addClass("bg-warning bg-opacity-25 text-warning border-warning");
  } else {
    circle.style.stroke = "#ef4444";
    $("#overall-score").css("color", "#ef4444");
    $("#audit-health-pill").html('<i class="bi bi-radioactive text-danger me-1"></i> Critical Rework Needed')
      .removeClass("bg-secondary bg-success bg-warning text-light text-success text-warning border-secondary border-success border-warning")
      .addClass("bg-danger bg-opacity-25 text-danger border-danger");
  }
}

function escapeHtml(text) {
  return $("<div>").text(text ?? "").html();
}

function renderFilteredCritiques() {
  const container = $("#critiques-container");
  container.empty();

  const filtered = currentCritiquesList.filter(item => {
    const matchesSeverity = currentFilterSeverity === "all" ||
      (item.severity && item.severity.toLowerCase() === currentFilterSeverity.toLowerCase());
    const matchesCategory = categoryMatches(item.category, currentFilterCategory);
    return matchesSeverity && matchesCategory;
  });

  if (filtered && filtered.length > 0) {
    filtered.forEach((item, index) => {
      const severityClass = 
        item.severity === "Critical" ? "border-critical" :
        item.severity === "Moderate" ? "border-moderate" : "border-polish";

      const badgeBg =
        item.severity === "Critical" ? "bg-danger" :
        item.severity === "Moderate" ? "bg-warning text-dark" : "bg-info text-dark";

      // High-visibility Line number badge
      const lineBadge = (item.line_number !== null && item.line_number !== undefined)
        ? `<span class="line-number-pill"><i class="bi bi-geo-alt-fill"></i> Line ${escapeHtml(item.line_number)}</span>`
        : "";

      const snippetBlock = item.code_snippet
        ? `<div class="mb-3 code-snippet-box">
             <div class="small snippet-header-label mb-1" style="font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.5px;">Offending Code Snippet:</div>
             <code>${escapeHtml(item.code_snippet)}</code>
           </div>`
        : "";

      const card = $(`
        <div class="critique-card ${severityClass} mb-3" style="animation-delay: ${index * 0.08}s;">
          <div class="d-flex align-items-center justify-content-between mb-2">
            <span class="fw-bold text-light d-flex align-items-center gap-2">
              <span class="p-1 rounded-circle bg-primary bg-opacity-25 text-primary d-inline-flex align-items-center justify-content-center" style="width: 26px; height: 26px;">
                <i class="bi bi-tag-fill" style="font-size: 0.75rem;"></i>
              </span>
              ${escapeHtml(item.category)}
            </span>
            <div class="d-flex align-items-center gap-2">
              ${lineBadge}
              <span class="badge ${badgeBg} rounded-pill shadow-sm" style="font-size: 0.74rem; padding: 0.4rem 0.75rem;">${escapeHtml(item.severity)}</span>
            </div>
          </div>
          ${snippetBlock}
          <p class="text-light small mb-3 fst-italic" style="line-height: 1.55;">"${escapeHtml(item.roast)}"</p>
          <div class="fix-box-container small text-secondary">
            <div class="fw-bold text-info mb-1 d-flex align-items-center gap-1">
              <i class="bi bi-wrench-adjustable-circle-fill"></i> Actionable Recommendation:
            </div>
            <div class="text-light opacity-90">${escapeHtml(item.fix)}</div>
          </div>
        </div>
      `);
      container.append(card);
    });
  } else {
    let emptyMsg = "No flaws found in this filter!";
    const safeCat = escapeHtml(currentFilterCategory);
    const safeSev = escapeHtml(currentFilterSeverity);
    if (currentFilterCategory !== "all" && currentFilterSeverity !== "all") {
      emptyMsg = `No <strong>${safeCat}</strong> flaws found with <strong>${safeSev}</strong> severity.`;
    } else if (currentFilterCategory !== "all") {
      emptyMsg = `No flaws found in the <strong>${safeCat}</strong> category.`;
    } else if (currentFilterSeverity !== "all") {
      emptyMsg = `No flaws found with <strong>${safeSev}</strong> severity.`;
    }

    container.html(`
      <div class="p-4 text-center text-secondary small">
        <i class="bi bi-funnel fs-3 d-block text-primary mb-2 opacity-75"></i>
        <div class="mb-2">${emptyMsg}</div>
        <button class="btn btn-sm btn-outline-primary rounded-pill px-3 py-1" onclick="resetAllFlawFilters()">
          <i class="bi bi-arrow-counterclockwise me-1"></i>Reset Filters
        </button>
      </div>
    `);
  }
}

function updateAIModeBadge(data) {
  const badge = $("#ai-mode-badge");
  if (!badge.length) return;
  if (data && data.is_mock) {
    badge
      .html('<i class="bi bi-hdd-network me-1"></i> Mock Mode')
      .removeClass("d-none bg-success bg-opacity-25 text-success border-success")
      .addClass("bg-warning bg-opacity-25 text-warning border border-warning");
  } else if (data && data.model_used) {
    badge
      .html(`<i class="bi bi-stars me-1"></i> Live AI: ${escapeHtml(data.model_used)}`)
      .removeClass("d-none bg-warning bg-opacity-25 text-warning border-warning")
      .addClass("bg-success bg-opacity-25 text-success border border-success");
  }
}

function renderAuditResults(data) {
  // 1. Overall Score with Smooth Number Counter Animation and Radial Gauge Ring
  animateScoreCounter(data.overall_score);
  updateRadialGauge(data.overall_score);

  // 2. Individual Category Scores & Progress Bars
  updateProgressBar("contrast", data.scores.contrast || 0);
  updateProgressBar("hierarchy", data.scores.hierarchy || 0);
  updateProgressBar("spacing", data.scores.spacing || 0);
  updateProgressBar("responsiveness", data.scores.responsiveness || 0);

  // 3. Store critiques & reset filters to initial state
  currentCritiquesList = data.critiques || [];
  resetFlawCategoryFilter();
  currentFilterSeverity = "all";
  $("#flaw-filters button").removeClass("active");
  $("#flaw-filters button[data-filter='all']").addClass("active");
  renderFilteredCritiques();

  // 4. Update Redesigned (After) Preview
  currentRedesignedHtml = data.redesigned_html || "";
  const afterIframe = document.getElementById("after-iframe");
  if (afterIframe) afterIframe.srcdoc = currentRedesignedHtml;

  // 5. Enable and populate Code Modal, Download button, Refine bar & AI mode badge
  updateCodeModal(currentRedesignedHtml);
  $("#view-code-btn, #download-code-btn").prop("disabled", !currentRedesignedHtml);
  if (currentRedesignedHtml) {
    $("#refine-bar").removeClass("d-none");
  }
  updateAIModeBadge(data);
}

function updateProgressBar(metric, score) {
  const bar = $(`#bar-${metric}`);
  const val = $(`#score-${metric}-val`);

  val.text(`${score}%`);
  bar.css("width", `${score}%`).attr("aria-valuenow", score);

  bar.removeClass("bg-danger bg-warning bg-success bg-info bg-primary");
  if (score >= 75) {
    bar.addClass("bg-success");
  } else if (score >= 45) {
    bar.addClass("bg-warning");
  } else {
    bar.addClass("bg-danger");
  }
}

function persistHistorySafely(history) {
  const list = Array.isArray(history) ? [...history] : [];
  while (list.length > 0) {
    try {
      localStorage.setItem("ui_roast_history", JSON.stringify(list));
      return;
    } catch (e) {
      // Drop oldest entry if storage quota is exceeded
      list.pop();
    }
  }
}

function updateLatestHistoryRedesign(redesignedHtml, themeKey) {
  const history = getStoredHistory();
  if (!history.length || !history[0].data) return;
  history[0].data.redesigned_html = redesignedHtml;
  if (themeKey) history[0].theme = themeKey;
  persistHistorySafely(history);
}

// Client State: LocalStorage History (Last 5)
function saveAuditToHistory(tone, inputMode, resultData, originalHtml = "") {
  const history = getStoredHistory();
  const newEntry = {
    id: Date.now(),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    tone: tone,
    theme: currentSelectedTheme,
    inputMode: inputMode,
    originalHtml: originalHtml,
    overallScore: resultData.overall_score,
    data: resultData
  };

  history.unshift(newEntry);
  if (history.length > 5) {
    history.pop();
  }

  persistHistorySafely(history);
  loadAuditHistory();
}

function getStoredHistory() {
  try {
    const raw = localStorage.getItem("ui_roast_history");
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function loadAuditHistory() {
  const history = getStoredHistory();
  const container = $("#history-items-container");
  $("#history-badge").text(history.length);

  if (history.length === 0) {
    container.html(`
      <div class="text-center my-5 py-4">
        <i class="bi bi-clock-history fs-1 text-secondary opacity-50 d-block mb-3"></i>
        <h6 class="text-light fw-bold mb-1">No Audit History</h6>
        <p class="text-secondary small mb-0">Run an audit to view and restore past redesigns here.</p>
      </div>
    `);
    return;
  }

  container.empty();
  history.forEach(item => {
    const scoreColor = item.overallScore >= 75 ? "text-success" : item.overallScore >= 45 ? "text-warning" : "text-danger";
    const badgeBg = item.overallScore >= 75 ? "bg-success" : item.overallScore >= 45 ? "bg-warning text-dark" : "bg-danger";

    const safeScore = escapeHtml(item.overallScore);
    const safeMode = escapeHtml(item.inputMode || "HTML");
    const safeTime = escapeHtml(item.timestamp || "");
    const safeFlawCount = item.data && Array.isArray(item.data.critiques) ? item.data.critiques.length : 0;

    const entry = $(`
      <div class="history-card-detailed">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <div class="d-flex align-items-center gap-2">
            <span class="badge ${badgeBg} rounded-pill px-2 py-1 font-monospace fw-bold" style="font-size: 0.72rem;">
              Score: ${safeScore}/100
            </span>
            <span class="badge bg-secondary bg-opacity-25 text-light text-capitalize" style="font-size: 0.68rem;">
              ${safeMode}
            </span>
          </div>
          <span class="small text-secondary font-monospace" style="font-size: 0.72rem;">
            <i class="bi bi-clock me-1"></i>${safeTime}
          </span>
        </div>

        <div class="d-flex justify-content-between align-items-center mt-3 pt-2 border-top border-secondary border-opacity-25">
          <span class="small text-secondary">
            ${safeFlawCount} Flaws Identified
          </span>
          <button class="btn btn-sm btn-outline-primary rounded-pill px-3 py-1 font-monospace" style="font-size: 0.75rem;">
            <i class="bi bi-arrow-counterclockwise me-1"></i>Restore View
          </button>
        </div>
      </div>
    `);

    entry.on("click", function () {
      if (item.originalHtml) {
        currentOriginalHtml = item.originalHtml;
        $("#ui-html-input").val(item.originalHtml);
        updateBeforePreview(item.originalHtml, null);
      } else {
        currentOriginalHtml = "";
        updateBeforePreview(
          `<!DOCTYPE html><html><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;background:#0f172a;color:#94a3b8;text-align:center;padding:2rem;"><div><p style="font-size:1rem;font-weight:600;color:#e2e8f0;margin-bottom:0.5rem;">Screenshot Audit Restored</p><p style="font-size:0.85rem;margin:0;">Original uploaded screenshots are not persisted in browser history. Switch to After (AI Redesign) to inspect the redesigned UI.</p></div></body></html>`,
          null
        );
      }
      if (item.theme) {
        currentSelectedTheme = item.theme;
        $(".theme-palette-chip").removeClass("active");
        $(".theme-palette-chip").filter((_, el) => el.dataset.theme === item.theme).addClass("active");
        applyRedesignThemeAccent(item.theme);
      }
      renderAuditResults(item.data);

      // Close offcanvas drawer cleanly
      const offcanvasEl = document.getElementById("historyOffcanvas");
      const instance = bootstrap.Offcanvas.getInstance(offcanvasEl) || new bootstrap.Offcanvas(offcanvasEl);
      if (instance) instance.hide();

      // Smooth scroll down to studio
      const studioSection = document.getElementById("studio-section");
      if (studioSection) {
        setTimeout(() => {
          studioSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 300);
      }
    });

    container.append(entry);
  });
}

function initParticleLogo() {
  const canvas = document.getElementById("landing-logo-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = 300;
  const H = 300;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  // Draw flame silhouette onto an offscreen canvas to sample fine grain positions
  const off = document.createElement("canvas");
  off.width = W;
  off.height = H;
  const octx = off.getContext("2d");

  octx.save();
  octx.translate(W / 2, H / 2 + 10);
  octx.scale(7.5, 7.5);

  // Outer flame shape
  octx.beginPath();
  octx.moveTo(0, -17);
  octx.bezierCurveTo(6, -11, 13, -4, 13, 4);
  octx.bezierCurveTo(13, 12, 7, 16, 0, 16);
  octx.bezierCurveTo(-7, 16, -13, 12, -13, 4);
  octx.bezierCurveTo(-13, -3, -8, -8, -5, -11);
  octx.bezierCurveTo(-5, -7, -2, -5, -1, -5);
  octx.bezierCurveTo(-2, -10, -1, -14, 0, -17);
  octx.closePath();

  // Inner flame cutout for depth
  octx.moveTo(0, 0);
  octx.bezierCurveTo(3, 3, 5, 6, 5, 9.5);
  octx.bezierCurveTo(5, 12.5, 2.8, 14.5, 0, 14.5);
  octx.bezierCurveTo(-2.8, 14.5, -5, 12.5, -5, 9.5);
  octx.bezierCurveTo(-5, 6, -2.5, 3, 0, 0);
  octx.closePath();

  octx.fillStyle = "#ffffff";
  octx.fill("evenodd");
  octx.restore();

  const imgData = octx.getImageData(0, 0, W, H).data;
  const particles = [];
  const step = 2; // Denser sampling for fine sand-like grains
  const palette = ["#fef08a", "#fde047", "#fbbf24", "#f59e0b", "#f97316", "#fb7185"];

  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      const alpha = imgData[(y * W + x) * 4 + 3];
      if (alpha > 128) {
        const jx = x + (Math.random() - 0.5) * 1.6;
        const jy = y + (Math.random() - 0.5) * 1.6;
        const distFromCenter = Math.hypot(x - W / 2, y - (H / 2 + 34)) / 135;
        const colorIdx = Math.min(
          palette.length - 1,
          Math.max(0, Math.floor(distFromCenter * palette.length * 0.85 + Math.random() * 1.1))
        );
        particles.push({
          x: jx,
          y: jy,
          ox: jx,
          oy: jy,
          vx: 0,
          vy: 0,
          r: 0.45 + Math.random() * 0.55,
          color: palette[colorIdx]
        });
      }
    }
  }

  const mouse = { x: -9999, y: -9999, active: false };
  const repelRadius = 70;

  function updatePointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((clientX - rect.left) / rect.width) * W;
    mouse.y = ((clientY - rect.top) / rect.height) * H;
    mouse.active = true;
  }

  canvas.addEventListener("mousemove", (e) => updatePointer(e.clientX, e.clientY));
  canvas.addEventListener("mouseleave", () => { mouse.active = false; });
  canvas.addEventListener("touchmove", (e) => {
    if (e.touches[0]) {
      updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });
  canvas.addEventListener("touchend", () => { mouse.active = false; });

  let rafHandle = null;

  function animate() {
    const landingPage = document.getElementById("landing-page");
    if (document.hidden || (landingPage && landingPage.classList.contains("d-none"))) {
      rafHandle = null;
      return;
    }

    ctx.clearRect(0, 0, W, H);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      if (mouse.active) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < repelRadius && dist > 0.001) {
          const force = (1 - dist / repelRadius) * 6.5;
          p.vx += (dx / dist) * force + (Math.random() - 0.5) * 0.6;
          p.vy += (dy / dist) * force + (Math.random() - 0.5) * 0.6;
        }
      }

      // Spring back to original grain position
      p.vx += (p.ox - p.x) * 0.085;
      p.vy += (p.oy - p.y) * 0.085;
      p.vx *= 0.84;
      p.vy *= 0.84;
      p.x += p.vx;
      p.y += p.vy;

      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    rafHandle = requestAnimationFrame(animate);
  }

  resumeParticleLogo = function () {
    if (!rafHandle) {
      rafHandle = requestAnimationFrame(animate);
    }
  };

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && typeof resumeParticleLogo === "function") {
      resumeParticleLogo();
    }
  });

  animate();
}
