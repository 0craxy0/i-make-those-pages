(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, lo = 0, hi = 1) => Math.min(Math.max(v, lo), hi);

  // Kinetic headline: each line decrypts from scrambled characters
  const h1 = document.querySelector(".hero h1");
  if (h1 && !still) {
    const glyphs = "!<>-_\\/[]{}=+*^?#01";
    h1.querySelectorAll(".line").forEach((line, li) => {
      const final = line.textContent;
      const start = performance.now() + li * 180;
      const dur = 900;
      const tick = now => {
        const k = Math.min(Math.max((now - start) / dur, 0), 1);
        const done = Math.floor(k * final.length);
        line.textContent = final.split("").map((ch, i) =>
          i < done || ch === " " ? ch : glyphs[(Math.random() * glyphs.length) | 0]).join("");
        if (k < 1) requestAnimationFrame(tick); else line.textContent = final;
      };
      requestAnimationFrame(tick);
    });
  }

  const hero = document.querySelector(".hero-wrap");
  const text = document.querySelector(".hero-text");
  const demo = document.querySelector(".demo");
  const sub = document.querySelector(".hero .sub");
  const depth = [...document.querySelectorAll("[data-depth]")].map(el => ({ el, k: +el.dataset.depth, y: 0 }));

  // Scrollytelling: one pinned scene, scroll position picks the step
  const scene = document.querySelector(".story-scroll");
  const stage = document.getElementById("stage");
  const storyNav = document.getElementById("storyNav");
  const storyDesc = document.getElementById("storyDesc");
  const beats = storyNav ? [...storyNav.querySelectorAll(".line-sidebar__item")] : [];
  const STEP_TEXT = [
    "Tell me what your startup does and who it's for. You get your own order page with a fixed quote, and you pay half to start.",
    "You get a live preview link. Point at what you want changed and I change it. Happy with it? Pay the other half.",
    "I hand over the finished page and the code. Put it on your own domain. It's yours."
  ];
  const jumpTo = i => {
    const span = scene.offsetHeight - innerHeight;
    scrollTo({ top: scene.offsetTop + span * ((i + 0.5) / beats.length), behavior: still ? "auto" : "smooth" });
  };
  const sidebar = storyNav && window.RB ? window.RB.lineSidebar(storyNav, { defaultActive: 0, proximityRadius: 90, onItemClick: jumpTo }) : null;
  let current = 0;

  let sy = scrollY;           // smoothed scroll
  let running = false;

  function frame() {
    const target = scrollY;
    sy = still ? target : lerp(sy, target, 0.12);
    const vh = innerHeight;

    // Hero parallax (only while the hero's on screen)
    if (!still && innerWidth > 900 && sy < hero.offsetHeight) {
      const p = clamp(sy / hero.offsetHeight);
      text.style.transform = `translate3d(0,${sy * 0.3}px,0)`;
      demo.style.transform = `translate3d(0,${sy * 0.12}px,0)`;
      h1.style.setProperty("--wght", Math.round(800 - p * 450));
      const o = (1 - p * 0.9).toFixed(3); h1.style.opacity = o; sub.style.opacity = o;
    }

    // Depth layers: drift relative to the middle of the screen
    if (!still) for (const d of depth) {
      const r = d.el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      const off = clamp((r.top + r.height / 2 - vh / 2) * d.k, -40, 40);   // .split has 56px below it
      d.el.style.transform = `translate3d(0,${off.toFixed(1)}px,0)`;
    }

    // Story progress
    if (scene) {
      const top = scene.offsetTop, span = scene.offsetHeight - vh;
      const p = clamp((sy - top) / span);
      scene.style.setProperty("--p", p.toFixed(4));
      const idx = Math.min(beats.length - 1, Math.floor(p * beats.length * 0.999));
      if (idx !== current) {
        current = idx;
        stage.dataset.stage = String(idx + 1);
        if (sidebar) sidebar.setActive(idx);
        if (storyDesc) storyDesc.textContent = STEP_TEXT[idx];
      }
    }

    if (Math.abs(target - sy) > 0.3) requestAnimationFrame(frame); else running = false;
  }
  const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", kick, { passive: true });
  addEventListener("resize", kick);
  running = true; frame();

})();

// Section jumps: clicking a "#section" link glides there with a vertical motion blur,
// and skips straight past the pinned "How it works" scene instead of stalling on it.
// Only for link jumps; scrolling yourself still plays the scrollytelling as normal. Manual scrolling is never touched, and any wheel/touch/key cancels the glide.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = document.querySelector(".story-scroll");
  const layers = [...document.querySelectorAll(".hero-wrap, main, .contact-wrap, .foot-wrap")];
  const MAX_BLUR = 10;

  // Directional (vertical only) blur as an SVG filter
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  svg.innerHTML = '<filter id="jump-blur" x="0" y="-5%" width="100%" height="110%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 0"/></filter>';
  document.body.appendChild(svg);
  const blurNode = svg.querySelector("feGaussianBlur");
  let blurOn = false;
  const setBlur = px => {
    if (px < 0.4) {
      if (blurOn) { layers.forEach(l => { l.style.filter = ""; }); blurOn = false; }
      return;
    }
    blurNode.setAttribute("stdDeviation", `0 ${px.toFixed(2)}`);
    if (!blurOn) { layers.forEach(l => { l.style.filter = "url(#jump-blur)"; }); blurOn = true; }
  };

  // The pinned span of the story scene: the stretch of scroll where the screen doesn't move
  const pinned = () => {
    if (!scene) return null;
    const start = scene.getBoundingClientRect().top + scrollY;
    const span = scene.offsetHeight - innerHeight;
    return span > 0 ? { start, span } : null;
  };
  // "Virtual" scroll positions leave the pinned span out, so the glide jumps over it
  const toVirtual = (y, p) => (!p || y <= p.start ? y : y >= p.start + p.span ? y - p.span : p.start);
  const toReal = (v, p) => (!p || v <= p.start ? v : v + p.span);

  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  let raf = 0;
  const cancel = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } setBlur(0); };
  ["wheel", "touchstart", "keydown", "mousedown"].forEach(ev => addEventListener(ev, cancel, { passive: true }));

  const glide = (targetY, onDone) => {
    cancel();
    const p = pinned();
    const from = toVirtual(scrollY, p), to = toVirtual(targetY, p);
    const dist = Math.abs(to - from);
    if (still || dist < 2) { scrollTo({ top: targetY, behavior: "instant" }); onDone(); return; }
    const duration = Math.min(1100, Math.max(450, 380 + dist * 0.18));
    const start = performance.now();
    let lastV = from, lastT = start;
    const step = now => {
      const t = Math.min(1, (now - start) / duration);
      const v = from + (to - from) * ease(t);
      scrollTo({ top: toReal(v, p), behavior: "instant" });
      const speed = Math.abs(v - lastV) / Math.max(1, now - lastT);   // px per ms
      lastV = v; lastT = now;
      setBlur(t < 1 ? Math.min(MAX_BLUR, speed * 1.6) : 0);
      if (t < 1) raf = requestAnimationFrame(step);
      else { raf = 0; setBlur(0); onDone(); }
    };
    raf = requestAnimationFrame(step);
  };

  document.addEventListener("click", e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute("href");
    const target = hash === "#" ? null : document.getElementById(decodeURIComponent(hash.slice(1)));
    if (hash !== "#" && !target) return;
    e.preventDefault();
    const y = target ? Math.max(0, target.getBoundingClientRect().top + scrollY) : 0;
    glide(y, () => {
      if (hash === "#") history.pushState(null, "", location.pathname + location.search);
      else history.pushState(null, "", hash);
      if (target) {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    });
  });
})();
