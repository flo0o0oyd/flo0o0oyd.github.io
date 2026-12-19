"use strict";

/* Dyck words in the U/D convention, with no negative prefixes. */
function dyckHeights(steps) {
  const heights = [0];
  for (const step of steps) heights.push(heights[heights.length - 1] + step);
  return heights;
}

function sampleDyckPath(n, rng = Math.random) {
  const memo = new Map();
  function completions(remaining, height) {
    if (height < 0 || height > remaining || (remaining - height) % 2) return 0;
    if (remaining === 0) return height === 0 ? 1 : 0;
    const key = remaining + ":" + height;
    if (!memo.has(key)) {
      memo.set(key, completions(remaining - 1, height + 1) +
        completions(remaining - 1, height - 1));
    }
    return memo.get(key);
  }
  const path = [];
  let height = 0;
  for (let r = 2 * n; r > 0; r--) {
    const up = completions(r - 1, height + 1);
    const down = completions(r - 1, height - 1);
    const step = rng() * (up + down) < up ? 1 : -1;
    path.push(step);
    height += step;
  }
  return path;
}

function dyckStatistics(steps) {
  let area = 0, peaks = 0, height = 0, maxHeight = 0;
  steps.forEach((step, i) => {
    if (step === 1) {
      area += height;
      if (steps[i + 1] === -1) peaks++;
    }
    height += step;
    maxHeight = Math.max(maxHeight, height);
  });
  return {area, peaks, height: maxHeight};
}

function flippableCorners(steps) {
  const heights = dyckHeights(steps);
  return steps.map((_, i) => i).filter(i =>
    i > 0 && steps[i - 1] !== steps[i] && heights[i - 1] + steps[i] >= 0
  );
}

function flipDyckCorner(steps, i) {
  if (!flippableCorners(steps).includes(i)) return false;
  [steps[i - 1], steps[i]] = [steps[i], steps[i - 1]];
  return true;
}

function initDyckPlayground() {
  const canvas = document.getElementById("dyck-canvas");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const slider = document.getElementById("dyck-n");
  const sizeLabel = document.getElementById("dyck-n-label");
  let steps = [1, 1, 1, -1, -1, 1, 1, 1, -1, -1, -1, 1, 1, -1, -1, -1];
  let points = [];
  let hover = -1;

  function draw() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width <= 0 || height <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const pw = Math.round(width * dpr), ph = Math.round(height * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    ctx.setTransform(pw / width, 0, 0, ph / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const dyck = dyckHeights(steps);
    const padding = 17;
    const dx = (width - 2 * padding) / steps.length;
    const base = height - 23;
    const dy = Math.min(dx * 1.15, (base - 15) / Math.max(...dyck, 1));
    points = dyck.map((h, i) => [padding + i * dx, base - h * dy]);

    // A faint lattice and baseline.
    ctx.strokeStyle = "#dce4d1";
    ctx.lineWidth = 1;
    ctx.beginPath();
    points.forEach(([x]) => {
      ctx.moveTo(x, 10);
      ctx.lineTo(x, base);
    });
    for (let y = base; y >= 10; y -= dy) {
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
    }
    ctx.stroke();
    ctx.strokeStyle = "#a5aa94";
    ctx.beginPath();
    ctx.moveTo(padding, base);
    ctx.lineTo(width - padding, base);
    ctx.stroke();

    // Shade the part of the path above the zigzag baseline.
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    for (let i = points.length - 1; i >= 0; i--) {
      ctx.lineTo(points[i][0], base - (i % 2) * dy);
    }
    ctx.closePath();
    ctx.fillStyle = "#d8e9c9";
    ctx.fill();

    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = "#426b55";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();

    const corners = flippableCorners(steps);
    for (const i of corners) {
      const [x, y] = points[i];
      ctx.beginPath();
      ctx.arc(x, y, hover === i ? 7.5 : 4.8, 0, Math.PI * 2);
      ctx.fillStyle = hover === i ? "#c56b45" : "#f6a872";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#fffdf5";
      ctx.stroke();
    }
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillStyle = "#6e7761";
    ctx.fillText("0", padding - 7, base + 14);
    ctx.textAlign = "right";
    ctx.fillText(String(steps.length), width - padding + 3, base + 14);
    ctx.textAlign = "left";

    const stat = dyckStatistics(steps);
    document.getElementById("dyck-area").textContent = stat.area;
    document.getElementById("dyck-peaks").textContent = stat.peaks;
    document.getElementById("dyck-height").textContent = stat.height;
    canvas.setAttribute("aria-label",
      "Dyck path " + steps.map(s => s === 1 ? "U" : "D").join("") +
      ". Area " + stat.area + ", peaks " + stat.peaks + ", height " + stat.height +
      ". Use Flip a corner for keyboard interaction.");
  }

  function cornerAt(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    let best = -1, bestDistance = 18;
    for (const i of flippableCorners(steps)) {
      if (!points[i]) continue;
      const distance = Math.hypot(x - points[i][0], y - points[i][1]);
      if (distance < bestDistance) {
        best = i;
        bestDistance = distance;
      }
    }
    return best;
  }

  function shuffle() {
    steps = sampleDyckPath(Number(slider.value));
    sizeLabel.textContent = slider.value;
    hover = -1;
    draw();
  }
  function flip(i) {
    if (flipDyckCorner(steps, i)) {
      hover = -1;
      draw();
    }
  }

  slider.addEventListener("input", shuffle);
  document.getElementById("dyck-shuffle").addEventListener("click", shuffle);
  document.getElementById("dyck-flip").addEventListener("click", () => {
    const corners = flippableCorners(steps);
    if (corners.length) flip(corners[Math.floor(Math.random() * corners.length)]);
  });
  canvas.addEventListener("pointermove", event => {
    const next = cornerAt(event);
    if (next !== hover) { hover = next; draw(); }
  });
  canvas.addEventListener("pointerleave", () => { hover = -1; draw(); });
  canvas.addEventListener("click", event => flip(cornerAt(event)));
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(draw).observe(canvas);
  else window.addEventListener("resize", draw);
  draw();
}

function initPortrait() {
  const button = document.getElementById("portrait-toggle");
  const image = document.getElementById("pixel-portrait");
  if (!button || !image) return;
  let catMode = false;
  button.addEventListener("click", () => {
    catMode = !catMode;
    image.src = catMode ? "images/catfloyd.gif" : "images/portrait3.png";
    image.alt = catMode ? "My pixel-art portrait with a cat on my head" : "My pixel-art self-portrait";
    button.setAttribute("aria-pressed", String(catMode));
  });
}

function initCatGarden() {
  const yard = document.getElementById("cat-yard");
  if (!yard) return;
  const cats = Array.from(yard.querySelectorAll(".walking-cat"));
  const count = document.getElementById("pet-count");
  const pauseButton = document.getElementById("cat-pause");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let paused = motion.matches;
  let pets = 0;
  const reactions = ["♡ meow!", "mrrp!", "♡ purr", "pet accepted!", "∩^･ω･^∩", "♡"];
  const state = cats.map(() => ({hold: 0, timer: null}));

  function freeze(cat) {
    const r = cat.getBoundingClientRect();
    const b = yard.getBoundingClientRect();
    cat.style.transition = "none";
    cat.style.left = (r.left + r.width / 2 - b.left) + "px";
    cat.style.top = (r.top + r.height / 2 - b.top) + "px";
  }

  function moveCat(cat, i, immediate = false) {
    if (!immediate && (paused || cat.matches(":hover") || cat.matches(":focus-visible") || Date.now() < state[i].hold)) return;
    const width = yard.clientWidth, height = yard.clientHeight;
    if (!width || !height) return;
    const size = cat.offsetWidth;
    const mobile = width < 420 && !yard.closest('.window-box');
    const cols = mobile ? 2 : cats.length;
    const row = mobile ? Math.floor(i / 2) : 0;
    const col = i % cols;
    const slot = width / cols;
    const margin = Math.min(size / 2 + 3, slot / 2);
    const x = col * slot + margin + Math.random() * Math.max(0, slot - 2 * margin);
    const minY = mobile ? row * height / 2 + Math.min(size / 2, height / 4) : size / 2 + 5;
    const maxY = mobile ? (row + 1) * height / 2 - Math.min(size / 2, height / 4) : height - size / 2 - 2;
    const y = minY + Math.random() * Math.max(0, maxY - minY);
    const previousX = cat.getBoundingClientRect().left + size / 2 - yard.getBoundingClientRect().left;
    cat.style.transition = immediate ? "none" : "";
    cat.style.setProperty("--facing", x >= previousX ? "1" : "-1");
    cat.style.left = x + "px";
    cat.style.top = y + "px";
  }

  function setPaused(value) {
    paused = value;
    cats.forEach(cat => { if (paused) freeze(cat); });
    yard.classList.toggle("is-paused", paused);
    pauseButton.textContent = paused ? "Let cats roam" : "Pause cats";
    pauseButton.setAttribute("aria-pressed", String(paused));
  }

  cats.forEach((cat, i) => {
    const reaction = cat.querySelector(".cat-reaction");
    const sprite = cat.querySelector("img");
    const defaultSprite = sprite.getAttribute("src");
    cat.addEventListener("click", () => {
      freeze(cat);
      state[i].hold = Date.now() + 1900;
      count.textContent = (++pets) + (pets === 1 ? " pet ♡" : " pets ♡");
      reaction.textContent = reactions[Math.floor(Math.random() * reactions.length)];
      cat.classList.add("is-petted");
      sprite.src = defaultSprite.endsWith("fenfen1.png") ? "images/fenfen2.png" : "images/fenfen1.png";
      clearTimeout(state[i].timer);
      state[i].timer = setTimeout(() => {
        cat.classList.remove("is-petted");
        sprite.src = defaultSprite;
        reaction.textContent = "";
      }, 1800);
    });
    cat.addEventListener("pointerenter", () => freeze(cat));
    cat.addEventListener("focus", () => freeze(cat));
    moveCat(cat, i, true);
  });
  setPaused(paused);
  pauseButton.addEventListener("click", () => {
    setPaused(!paused);
    if (!paused) cats.forEach((cat, i) => moveCat(cat, i));
  });
  if (motion.addEventListener) motion.addEventListener("change", event => setPaused(event.matches));
  setInterval(() => {
    if (!document.hidden) cats.forEach((cat, i) => moveCat(cat, i));
  }, 4200);
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(() => cats.forEach((cat, i) => moveCat(cat, i, true))).observe(yard);
  } else window.addEventListener("resize", () => cats.forEach((cat, i) => moveCat(cat, i, true)));
}
if (typeof document !== "undefined") {
  initDyckPlayground();
  initPortrait();
  initCatGarden();
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = {dyckHeights, sampleDyckPath, dyckStatistics, flippableCorners, flipDyckCorner};
}

