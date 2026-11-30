/**
 * slider.js - Smooth 60fps pointer-tracking draggable split-screen divider
 * Supports mouse, touch, and stylus with clamped percentage bounds (5% to 95%).
 */

(function () {
  const wrapper = document.querySelector(".comparison-wrapper");
  const handle = document.getElementById("slider-handle");

  if (!wrapper || !handle) return;

  let isDragging = false;

  function updateSplitPosition(clientX) {
    const rect = wrapper.getBoundingClientRect();
    const offsetX = clientX - rect.left;
    let percentage = (offsetX / rect.width) * 100;

    // Clamp between 5% and 95% to keep handle reachable
    if (percentage < 5) percentage = 5;
    if (percentage > 95) percentage = 95;

    wrapper.style.setProperty("--split", `${percentage}%`);
    handle.style.left = `${percentage}%`;
  }

  handle.addEventListener("pointerdown", (e) => {
    isDragging = true;
    handle.setPointerCapture(e.pointerId);
    e.preventDefault();
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    updateSplitPosition(e.clientX);
  });

  window.addEventListener("pointerup", (e) => {
    if (isDragging) {
      isDragging = false;
      try {
        handle.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }
  });

  window.addEventListener("pointercancel", (e) => {
    if (isDragging) {
      isDragging = false;
    }
  });

  // Clicking anywhere on the wrapper moves the slider there
  wrapper.addEventListener("click", (e) => {
    if (e.target.closest("#slider-handle")) return;
    updateSplitPosition(e.clientX);
  });
})();
