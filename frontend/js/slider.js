/**
 * slider.js - Ultra-smooth 60fps+ divider with direct dial dragging, pointer capture,
 * and mouse-transparent overlay to prevent iframe pointer dropouts.
 */

(function () {
  function initSliders() {
    const wrappers = document.querySelectorAll(".comparison-wrapper");

    wrappers.forEach((wrapper) => {
      const handle = wrapper.querySelector(".slider-handle");
      const handleBtn = wrapper.querySelector(".slider-handle-button");
      const beforeLayer = wrapper.querySelector(".before-layer");
      if (!handle) return;

      let isDragging = false;
      let targetSplit = 50;
      let currentSplit = 50;
      let rafId = null;

      // Add overlay layer during drag so iframes do not swallow pointermove events
      let dragOverlay = wrapper.querySelector(".slider-drag-overlay");
      if (!dragOverlay) {
        dragOverlay = document.createElement("div");
        dragOverlay.className = "slider-drag-overlay";
        dragOverlay.style.cssText = "position:absolute;inset:0;z-index:99;display:none;cursor:ew-resize;";
        wrapper.appendChild(dragOverlay);
      }

      function applySplit(pct) {
        if (beforeLayer) {
          beforeLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
        } else {
          wrapper.style.setProperty("--split", `${pct}%`);
        }
        handle.style.left = `${pct}%`;
        handle.setAttribute("aria-valuenow", String(Math.round(pct)));
      }

      function renderLoop() {
        const delta = targetSplit - currentSplit;
        if (Math.abs(delta) > 0.04) {
          currentSplit += delta * 0.28;
          applySplit(currentSplit);
          rafId = requestAnimationFrame(renderLoop);
        } else {
          currentSplit = targetSplit;
          applySplit(currentSplit);
          rafId = null;
        }
      }

      function triggerRender() {
        if (!rafId) {
          rafId = requestAnimationFrame(renderLoop);
        }
      }

      function setTargetFromClientX(clientX) {
        const rect = wrapper.getBoundingClientRect();
        const offsetX = clientX - rect.left;
        let percentage = (offsetX / rect.width) * 100;

        // Allow full edge-to-edge travel (0% to 100%) so user can see 100% Before or 100% After
        if (percentage < 0) percentage = 0;
        if (percentage > 100) percentage = 100;

        targetSplit = percentage;
        triggerRender();
      }

      function isToggleMode() {
        const vp = wrapper.dataset.viewport;
        return vp === "tablet" || vp === "mobile";
      }

      function startDrag(e) {
        if (isDragging || isToggleMode()) return;
        isDragging = true;
        handle.classList.add("is-dragging");
        wrapper.classList.add("is-active-drag");
        dragOverlay.style.display = "block";
        
        try {
          e.target.setPointerCapture(e.pointerId);
        } catch (err) {}
        
        e.preventDefault();
        e.stopPropagation();
      }

      // Allow dragging on both the vertical line AND the center circular dial button
      handle.addEventListener("pointerdown", startDrag);
      if (handleBtn) {
        handleBtn.style.pointerEvents = "auto";
        handleBtn.style.cursor = "grab";
        handleBtn.addEventListener("pointerdown", (e) => {
          handleBtn.style.cursor = "grabbing";
          startDrag(e);
        });
      }

      window.addEventListener("pointermove", (e) => {
        if (!isDragging) return;
        setTargetFromClientX(e.clientX);
      });

      function stopDrag(e) {
        if (isDragging) {
          isDragging = false;
          handle.classList.remove("is-dragging");
          wrapper.classList.remove("is-active-drag");
          dragOverlay.style.display = "none";
          if (handleBtn) handleBtn.style.cursor = "grab";
          
          try {
            if (e && e.pointerId) e.target.releasePointerCapture(e.pointerId);
          } catch (err) {}
        }
      }

      window.addEventListener("pointerup", stopDrag);
      window.addEventListener("pointercancel", stopDrag);

      wrapper.addEventListener("click", (e) => {
        if (isToggleMode() || e.target.closest(".slider-handle") || e.target.closest(".layer-badge")) return;
        setTargetFromClientX(e.clientX);
      });

      // Keyboard accessibility for comparison slider
      handle.setAttribute("role", "slider");
      handle.setAttribute("tabindex", "0");
      handle.setAttribute("aria-label", "Compare Original UI and AI Redesign");
      handle.setAttribute("aria-valuemin", "0");
      handle.setAttribute("aria-valuemax", "100");
      handle.setAttribute("aria-valuenow", "50");

      handle.addEventListener("keydown", (e) => {
        if (isToggleMode()) return;
        const step = e.shiftKey ? 10 : 5;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          targetSplit = Math.max(0, targetSplit - step);
          triggerRender();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          targetSplit = Math.min(100, targetSplit + step);
          triggerRender();
        } else if (e.key === "Home") {
          e.preventDefault();
          targetSplit = 0;
          triggerRender();
        } else if (e.key === "End") {
          e.preventDefault();
          targetSplit = 100;
          triggerRender();
        }
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSliders);
  } else {
    initSliders();
  }

  window.initComparisonSliders = initSliders;
})();
