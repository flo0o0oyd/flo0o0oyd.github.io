"use strict";
(() => {
  const animation = document.getElementById("wave-image");
  if (!animation) return;
  const caption = document.getElementById("wave-caption");
  const toggle = document.getElementById("wave-toggle");
  const buttons = Array.from(document.querySelectorAll("[data-boundary]"));
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let boundary = "periodic";
  let still = motion.matches;
  const names = {periodic: "Periodic", neumann: "Neumann (no-flux)"};
  function update() {
    const label = names[boundary];
    const file = "fhn-" + boundary + "-t8000";
    const src = file + (still ? ".png" : ".gif");
    if (animation.getAttribute("src") !== src) animation.src = src;
    animation.alt = (still ? "Final excitation and recovery fields at t = 8000" : "Time evolution of excitation and recovery through t = 8000") + ", with " + label.toLowerCase() + " boundary conditions.";
    caption.textContent = label + " boundaries · stable initial condition · " + (still ? "final frame at t = 8000." : "animation through t = 8000.");
    buttons.forEach(button => {
      const selected = button.dataset.boundary === boundary;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("ghost-button", !selected);
    });
    toggle.textContent = still ? "Play animation" : "Show final frame";
    toggle.setAttribute("aria-pressed", String(still));
    const openLink = document.getElementById("wave-open");
    // Keep the two direct download links available regardless of the selected mode.
    openLink.href = "fhn-periodic-t8000.gif";
  }
  buttons.forEach(button => button.addEventListener("click", () => {
    boundary = button.dataset.boundary;
    update();
  }));
  toggle.addEventListener("click", () => { still = !still; update(); });
  if (motion.addEventListener) motion.addEventListener("change", event => { still = event.matches; update(); });
  update();
})();
