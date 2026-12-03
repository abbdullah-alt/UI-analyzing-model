/**
 * app.js - Frontend orchestration, 1-click presets, API integration, DOM updates & localStorage history
 */

// 1-Click Demo Presets with deliberately flawed designs
const PRESETS = {
  cluttered_form: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { background-color: #ff00ea; font-family: 'Comic Sans MS', cursive; padding: 20px; }
    .box { background: yellow; border: 5px dashed red; padding: 10px; width: 380px; }
    h1 { color: blue; font-size: 18px; text-decoration: underline; }
    label { font-size: 11px; color: green; font-weight: bold; }
    input { width: 90px; margin: 2px; border: 2px solid brown; background: lightpink; }
    .btn { background: lime; color: red; font-size: 10px; border: 3px outset orange; cursor: pointer; }
    marquee { font-size: 14px; color: black; font-weight: bold; }
  </style>
</head>
<body>
  <div class="box">
    <marquee>*** SIGN UP NOW FOR FREE PRIZES 2008 ***</marquee>
    <h1>User Registration</h1>
    <font color="red">All fields required!</font><br><br>
    <label>First Name:</label> <input type="text"><br>
    <label>Last Name:</label> <input type="text"><br>
    <label>Email Addr:</label> <input type="text"><br>
    <label>Passwrd:</label> <input type="password"><br><br>
    <input type="checkbox"> <label>Send spam emails</label><br><br>
    <button class="btn">CLICK HERE TO SUBMIT</button>
  </div>
</body>
</html>`,

  low_contrast: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { background-color: #ffffff; color: #d0d0d0; font-family: Arial, sans-serif; padding: 40px; }
    .hero { text-align: center; max-width: 600px; margin: auto; }
    h1 { color: #e0e0e0; font-size: 32px; font-weight: 200; }
    p { color: #cccccc; font-size: 14px; line-height: 1.6; }
    .btn { background-color: #f5f5f5; color: #d5d5d5; border: 1px solid #e8e8e8; padding: 10px 20px; border-radius: 4px; }
    .footer { font-size: 10px; color: #f0f0f0; margin-top: 50px; }
  </style>
</head>
<body>
  <div class="hero">
    <h1>Subtle Modern Cloud Services</h1>
    <p>We provide ultra minimalist cloud infrastructure for forward-thinking enterprises. Readability is secondary to our aesthetic vision.</p>
    <button class="btn">Learn More</button>
    <div class="footer">&copy; 2026 Minimal Corp. All rights reserved.</div>
  </div>
</body>
</html>`,

  broken_navbar: `<!DOCTYPE html>
<html>
<head>
  <style>
    body { margin: 0; font-family: sans-serif; background: #222; color: #fff; }
    .nav { width: 1400px; background: #333; padding: 15px; white-space: nowrap; overflow-x: visible; }
    .nav a { color: #aaa; text-decoration: none; margin-right: 30px; font-size: 16px; }
    .content { padding: 30px; width: 1200px; }
    .col { float: left; width: 500px; margin-right: 40px; background: #444; padding: 20px; }
  </style>
</head>
<body>
  <div class="nav">
    <a href="#" style="font-weight:bold; color:#fff;">CompanyLogo</a>
    <a href="#">Products & Enterprise Solutions</a>
    <a href="#">Pricing & Tiers</a>
    <a href="#">Documentation & Guides</a>
    <a href="#">Community Forum</a>
    <a href="#">Career Opportunities (Hiring!)</a>
    <a href="#">Global Contact</a>
    <a href="#">Investor Relations</a>
  </div>
  <div class="content">
    <h2>Fixed Width Desktop Nightmare</h2>
    <div class="col">
      <h3>Column 1</h3>
      <p>This layout uses hardcoded fixed pixel widths (1400px) that cause massive horizontal scrollbars on mobile devices.</p>
    </div>
    <div class="col">
      <h3>Column 2</h3>
      <p>Float-based layouts break responsiveness and collapse without clearfix.</p>
    </div>
  </div>
</body>
</html>`
};

const API_BASE_URL = "http://localhost:8000";
let currentRedesignedHtml = "";
let currentSelectedTheme = "midnight_slate";
let currentPresetKey = "cluttered_form";
let waitTimerInterval = null;
let waitStartTime = 0;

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
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Interactive grain/particle logo on Landing Page
  initParticleLogo();

  // Preset Chips
  $(".preset-chip").on("click", function () {
    const presetKey = $(this).data("preset");
    applyPreset(presetKey);
  });

  // Color Theme Chips (16 Palettes) - Select theme only; applied when Analyze button is clicked
  $(document).on("click", ".theme-palette-chip", function () {
    const selectedTheme = $(this).data("theme");
    if (selectedTheme === currentSelectedTheme) return;

    $(".theme-palette-chip").removeClass("active");
    $(this).addClass("active");
    currentSelectedTheme = selectedTheme;
  });

  // Image Upload Preview
  $("#ui-image-input").on("change", function (e) {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      $("#image-upload-preview").attr("src", url);
      $("#image-preview-wrapper").removeClass("d-none");
    } else {
      $("#image-preview-wrapper").addClass("d-none");
    }
  });

  // Submit Audit Button
  $("#analyze-btn").on("click", function () {
    performUIAudit();
  });

  // Copy Code to Clipboard Modal Button
  $("#copy-code-btn, #copy-code-btn-bottom").on("click", function () {
    if (!currentRedesignedHtml) return;

    navigator.clipboard.writeText(currentRedesignedHtml).then(() => {
      const toastEl = document.getElementById("copyToast");
      const toast = new bootstrap.Toast(toastEl);
      toast.show();
    }).catch(err => {
      console.error("Clipboard copy failed:", err);
    });
  });

  // Clear Audit History
  $("#clear-history-btn").on("click", function () {
    localStorage.removeItem("ui_roast_history");
    loadAuditHistory();
  });
}

function applyPreset(key) {
  const code = PRESETS[key];
  if (!code) return;

  currentPresetKey = key;
  $("#ui-html-input").val(code);
}

async function restyleCurrentDesign(selectedTheme) {
  const studioOverlay = $("#studio-processing-overlay");
  studioOverlay.removeClass("d-none");
  startWaitTimers();

  try {
    const formData = new FormData();
    formData.append("theme", selectedTheme);
    formData.append("html_code", currentRedesignedHtml);

    const response = await fetch(`${API_BASE_URL}/api/restyle`, {
      method: "POST",
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `Server error: ${response.status}`);
    }

    const data = await response.json();
    if (data.redesigned_html) {
      currentRedesignedHtml = data.redesigned_html;
      const afterIframe = document.getElementById("after-iframe");
      if (afterIframe) afterIframe.srcdoc = currentRedesignedHtml;
      $("#clean-code-display").text(currentRedesignedHtml);
    }
  } catch (error) {
    console.error("Restyle error:", error);
  } finally {
    stopWaitTimers();
    studioOverlay.addClass("d-none");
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
      if (currentRedesignedHtml) {
        await restyleCurrentDesign(currentSelectedTheme);
        return;
      }
      if (shouldScroll) alert("Please paste HTML code or choose a demo preset.");
      return;
    }
    formData.append("html_code", rawHtml);
  } else {
    const fileInput = document.getElementById("ui-image-input");
    if (!fileInput.files || fileInput.files.length === 0) {
      if (shouldScroll) alert("Please select an image file to upload.");
      return;
    }
    imageFile = fileInput.files[0];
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
    saveAuditToHistory(tone, inputMode, data);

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
      alert(`Could not complete UI audit: ${error.message}\nMake sure the FastAPI backend is running at ${API_BASE_URL}`);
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

  if (imageFile) {
    const url = URL.createObjectURL(imageFile);
    beforeImage.src = url;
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

  // Metric mini-tiles category click handlers (Contrast, Hierarchy, Spacing, Responsiveness)
  $(document).on("click", ".metric-mini-tile[data-category]", function () {
    const clickedCategory = $(this).data("category");

    if (currentFilterCategory.toLowerCase() === clickedCategory.toLowerCase()) {
      // Toggle off if already active
      resetFlawCategoryFilter();
    } else {
      // Set active category filter
      currentFilterCategory = clickedCategory;
      $(".metric-mini-tile").removeClass("active-category-filter");
      $(this).addClass("active-category-filter");

      // Update badge indicator
      $("#active-category-name").text(clickedCategory);
      $("#active-category-indicator").removeClass("d-none");
    }

    renderFilteredCritiques();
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
  $(".metric-mini-tile").removeClass("active-category-filter");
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
      .removeClass("bg-secondary bg-warning bg-danger").addClass("bg-success bg-opacity-20 text-success border-success");
  } else if (score >= 50) {
    circle.style.stroke = "#f59e0b";
    $("#overall-score").css("color", "#f59e0b");
    $("#audit-health-pill").html('<i class="bi bi-exclamation-triangle-fill text-warning me-1"></i> Moderate Flaws')
      .removeClass("bg-secondary bg-success bg-danger").addClass("bg-warning bg-opacity-20 text-warning border-warning");
  } else {
    circle.style.stroke = "#ef4444";
    $("#overall-score").css("color", "#ef4444");
    $("#audit-health-pill").html('<i class="bi bi-radioactive text-danger me-1"></i> Critical Rework Needed')
      .removeClass("bg-secondary bg-success bg-warning").addClass("bg-danger bg-opacity-20 text-danger border-danger");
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
              <span class="p-1 rounded-circle bg-primary bg-opacity-20 text-primary d-inline-flex align-items-center justify-content-center" style="width: 26px; height: 26px;">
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
    if (currentFilterCategory !== "all" && currentFilterSeverity !== "all") {
      emptyMsg = `No <strong>${currentFilterCategory}</strong> flaws found with <strong>${currentFilterSeverity}</strong> severity.`;
    } else if (currentFilterCategory !== "all") {
      emptyMsg = `No flaws found in the <strong>${currentFilterCategory}</strong> category.`;
    } else if (currentFilterSeverity !== "all") {
      emptyMsg = `No flaws found with <strong>${currentFilterSeverity}</strong> severity.`;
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

  // 5. Enable and populate Code Modal
  $("#clean-code-display").text(currentRedesignedHtml);
  $("#view-code-btn").prop("disabled", false);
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

// Client State: LocalStorage History (Last 5)
function saveAuditToHistory(tone, inputMode, resultData) {
  const history = getStoredHistory();
  const newEntry = {
    id: Date.now(),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    tone: tone,
    inputMode: inputMode,
    overallScore: resultData.overall_score,
    data: resultData
  };

  history.unshift(newEntry);
  if (history.length > 5) {
    history.pop();
  }

  localStorage.setItem("ui_roast_history", JSON.stringify(history));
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

    const entry = $(`
      <div class="history-card-detailed">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <div class="d-flex align-items-center gap-2">
            <span class="badge ${badgeBg} rounded-pill px-2 py-1 font-monospace fw-bold" style="font-size: 0.72rem;">
              Score: ${item.overallScore}/100
            </span>
            <span class="badge bg-secondary bg-opacity-25 text-light text-capitalize" style="font-size: 0.68rem;">
              ${item.inputMode || 'HTML'}
            </span>
          </div>
          <span class="small text-secondary font-monospace" style="font-size: 0.72rem;">
            <i class="bi bi-clock me-1"></i>${item.timestamp}
          </span>
        </div>

        <div class="d-flex justify-content-between align-items-center mt-3 pt-2 border-top border-secondary border-opacity-25">
          <span class="small text-secondary">
            ${item.data.critiques ? item.data.critiques.length : 0} Flaws Identified
          </span>
          <button class="btn btn-sm btn-outline-primary rounded-pill px-3 py-1 font-monospace" style="font-size: 0.75rem;">
            <i class="bi bi-arrow-counterclockwise me-1"></i>Restore View
          </button>
        </div>
      </div>
    `);

    entry.on("click", function (e) {
      // Don't close if clicking something else unexpectedly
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

  function animate() {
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

    requestAnimationFrame(animate);
  }

  animate();
}
