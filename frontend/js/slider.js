/**
 * slider.js - Ultra-smooth 60fps+ divider with requestAnimationFrame interpolation
 * Supports pointer tracking, touch, mouse, and inertia smoothing.
 */

(function () {
  function initSliders() {
    const wrappers = document.querySelectorAll(".comparison-wrapper");

    wrappers.forEach((wrapper) => {
      const handle = wrapper.querySelector(".slider-handle");
      if (!handle) return;

      let isDragging = false;
      let targetSplit = 50;
      let currentSplit = 50;
      let rafId = null;

      // Smooth interpolation loop using requestAnimationFrame (LERP)
      function renderLoop() {
        // Linear interpolation for buttery smoothness: current = current + (target - current) * factor
        const delta = targetSplit - currentSplit;
        if (Math.abs(delta) > 0.05) {
          currentSplit += delta * 0.22;
          wrapper.style.setProperty("--split", `${currentSplit}%`);
          handle.style.left = `${currentSplit}%`;
          rafId = requestAnimationFrame(renderLoop);
        } else {
          currentSplit = targetSplit;
          wrapper.style.setProperty("--split", `${currentSplit}%`);
          handle.style.left = `${currentSplit}%`;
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

        // Clamp between 4% and 96%
        if (percentage < 4) percentage = 4;
        if (percentage > 96) percentage = 96;

        targetSplit = percentage;
        triggerRender();
      }

      handle.addEventListener("pointerdown", (e) => {
        isDragging = true;
        handle.classList.add("is-dragging");
        wrapper.classList.add("is-active-drag");
        handle.setPointerCapture(e.pointerId);
        e.preventDefault();
      });

      window.addEventListener("pointermove", (e) => {
        if (!isDragging) return;
        setTargetFromClientX(e.clientX);
      });

      function stopDrag(e) {
        if (isDragging) {
          isDragging = false;
          handle.classList.remove("is-dragging");
          wrapper.classList.remove("is-active-drag");
          try {
            if (e && e.pointerId) handle.releasePointerCapture(e.pointerId);
          } catch (err) {}
        }
      }

      window.addEventListener("pointerup", stopDrag);
      window.addEventListener("pointercancel", stopDrag);

      // Smooth jump when clicking elsewhere on the frame
      wrapper.addEventListener("click", (e) => {
        if (e.target.closest(".slider-handle") || e.target.closest(".layer-badge")) return;
        setTargetFromClientX(e.clientX);
      });
    });
  }

  // Initialize on DOM load
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSliders);
  } else {
    initSliders();
  }

  window.initComparisonSliders = initSliders;
})();
