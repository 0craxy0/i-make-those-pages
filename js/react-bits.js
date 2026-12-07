// Small UI pieces for the order page, ported from React Bits (reactbits.dev) to plain JS:
// popIn (AnimatedList's spring, for new chat messages), SlideCommit (slide to pay),
// and a safe Markdown renderer for order descriptions.
(() => {
  const RB = (window.RB = window.RB || {});
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SPRING_SUPPORTED = CSS.supports?.("transition-timing-function", "linear(0, 1)");
  const AL_SPRING = SPRING_SUPPORTED
    ? "linear(0, 0.0603, 0.2033, 0.3821, 0.5633, 0.7258, 0.8584, 0.9574, 1.0242, 1.0634, 1.0809, 1.0828, 1.0747, 1.0613, 1.046, 1.0313, 1.0186, 1.0085, 1.0012, 0.9965, 0.994, 0.9931, 0.9933, 0.9941, 0.9953, 0.9966, 0.9978, 0.9988, 1)"
    : "cubic-bezier(0.34, 1.4, 0.64, 1)";
  const HIDDEN = { pop: { below: "translate3d(0, 12px, 0) scale(0.8)" } };

  /* Pops one new element in with AnimatedList's spring. Used for new chat messages. */
  RB.popIn = el => {
    if (reduced()) return;
    el.style.transition = "none";
    el.style.transform = HIDDEN.pop.below; el.style.opacity = "0";
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.style.transition = `transform 620ms ${AL_SPRING}, opacity 300ms cubic-bezier(0.22, 1, 0.36, 1)`;
      el.style.transform = ""; el.style.opacity = "";
    }));
  };

  /* ------------------------------------------------------------------ *
   * SlideCommit: drag the handle to the end to confirm. Shows a spinner
   * while the promise runs, a done pill if it resolves, shakes if not.
   * ------------------------------------------------------------------ */
  const ARROW = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const CHECK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const SPIN = '<svg class="slide-commit__spinner" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="40 100" stroke-linecap="round"/></svg>';
  RB.slideCommit = (host, o = {}) => {
    const label = o.label ?? "Slide to pay", doneLabel = o.doneLabel ?? "Paid", errorLabel = o.errorLabel ?? "Payment failed";
    host.classList.add("slide-commit");
    host.innerHTML = `<div class="slide-commit__track">
      <span class="slide-commit__label" aria-hidden="true"><span class="slide-commit__text slide-commit__text--plain"></span><span class="slide-commit__text slide-commit__text--error"></span></span>
      <span class="slide-commit__fill" aria-hidden="true"></span>
      <span class="slide-commit__handle" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <span class="slide-commit__arrow">${ARROW}</span><span class="slide-commit__spin">${SPIN}</span>
      </span>
      <span class="slide-commit__done" aria-hidden="true">${CHECK}<span></span></span>
    </div><span class="slide-commit__sr" aria-live="polite"></span>`;
    const track = host.querySelector(".slide-commit__track"), handle = host.querySelector(".slide-commit__handle");
    const fill = host.querySelector(".slide-commit__fill"), sr = host.querySelector(".slide-commit__sr");
    host.querySelector(".slide-commit__text--plain").textContent = label;
    host.querySelector(".slide-commit__text--error").textContent = errorLabel;
    host.querySelector(".slide-commit__done span").textContent = doneLabel;
    handle.setAttribute("aria-label", `${label}. Drag to the end, or press Enter.`);
    let phase = "idle", x = 0, dragging = false, startX = 0, startPos = 0;
    const max = () => track.clientWidth - handle.offsetWidth - 8;
    const set = (v, animate) => {
      x = clamp(v, 0, max());
      handle.style.transition = fill.style.transition = animate ? `transform 520ms ${AL_SPRING}, width 520ms ${AL_SPRING}` : "none";
      handle.style.transform = `translate3d(${x}px, 0, 0)`;
      fill.style.width = `${x + handle.offsetWidth}px`;
      const pct = Math.round((x / Math.max(1, max())) * 100);
      handle.setAttribute("aria-valuenow", String(pct));
      host.style.setProperty("--sc-progress", (x / Math.max(1, max())).toFixed(3));
    };
    const setPhase = p => { phase = p; host.dataset.phase = p; };
    const commit = async () => {
      if (phase !== "idle" && phase !== "error") return;
      set(max(), true); setPhase("pending"); handle.setAttribute("aria-busy", "true"); sr.textContent = "Working on it";
      try {
        await (o.onConfirm ? o.onConfirm() : Promise.resolve());
        setPhase("done"); sr.textContent = doneLabel; o.onDone && o.onDone();
      } catch (err) {
        setPhase("error"); sr.textContent = errorLabel;
        host.classList.remove("shake"); void host.offsetWidth; host.classList.add("shake");
        o.onError && o.onError(err);
        setTimeout(() => { if (phase === "error") { set(0, true); } }, 300);
      } finally { handle.removeAttribute("aria-busy"); }
    };
    handle.addEventListener("pointerdown", e => {
      if (phase === "pending" || phase === "done") return;
      dragging = true; startX = e.clientX; startPos = x; handle.setPointerCapture(e.pointerId); host.dataset.held = "";
    });
    handle.addEventListener("pointermove", e => { if (dragging) set(startPos + e.clientX - startX, false); });
    const up = () => {
      if (!dragging) return; dragging = false; delete host.dataset.held;
      if (x >= max() * 0.9) commit(); else { set(0, true); if (phase === "error") setPhase("idle"); }
    };
    handle.addEventListener("pointerup", up); handle.addEventListener("pointercancel", up);
    handle.addEventListener("keydown", e => {
      if (["Enter", " ", "End"].includes(e.key)) { e.preventDefault(); commit(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); set(x + max() / 5, true); if (x >= max() * 0.9) commit(); }
      else if (e.key === "ArrowLeft" || e.key === "Home") { e.preventDefault(); set(e.key === "Home" ? 0 : x - max() / 5, true); }
    });
    addEventListener("resize", () => set(phase === "pending" || phase === "done" ? max() : 0, false));
    setPhase("idle"); requestAnimationFrame(() => set(0, false));
    return { reset() { setPhase("idle"); set(0, true); } };
  };
})();

/* ==== Markdown: a small, safe renderer ====
   Renderer escapes every bit of HTML first, then adds a fixed set of tags.
   Links only allow http(s) and mailto. Used on the order page. */
(() => {
  const RB = (window.RB = window.RB || {});
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const inline = text => {
    const codes = [];
    let s = esc(text).replace(/`([^`\n]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
    s = s.replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, (m, label, url) => {
      const u = url.replace(/&amp;/g, "&");
      if (!/^(https?:\/\/|mailto:)/i.test(u)) return m;
      return `<a href="${esc(u)}" target="_blank" rel="noopener nofollow ugc">${label}</a>`;
    });
    s = s.replace(/(^|[\s(])(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g, (m, pre, url) =>
      `${pre}<a href="${url}" target="_blank" rel="noopener nofollow ugc">${url}</a>`);
    s = s.replace(/\*\*(?=\S)([^\n]*?\S)\*\*/g, "<strong>$1</strong>").replace(/__(?=\S)([^\n]*?\S)__/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*\w])\*(?=\S)([^*\n]*?\S)\*(?!\*)/g, "$1<em>$2</em>").replace(/(^|[^_\w])_(?=\S)([^_\n]*?\S)_(?!\w)/g, "$1<em>$2</em>");
    s = s.replace(/~~(?=\S)([^\n]*?\S)~~/g, "<del>$1</del>");
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[+i]}</code>`);
  };

  RB.markdown = src => {
    const lines = String(src || "").replace(/\r\n?/g, "\n").split("\n");
    const out = [];
    let para = [], list = null, quote = [];
    const flushPara = () => { if (para.length) { out.push(`<p>${para.map(inline).join("<br>")}</p>`); para = []; } };
    const flushList = () => { if (list) { out.push(`<${list.tag}>${list.items.map(i => `<li>${inline(i)}</li>`).join("")}</${list.tag}>`); list = null; } };
    const flushQuote = () => { if (quote.length) { out.push(`<blockquote>${RB.markdown(quote.join("\n"))}</blockquote>`); quote = []; } };
    const flushAll = () => { flushPara(); flushList(); flushQuote(); };
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^```/.test(line)) {
        flushAll();
        const code = [];
        while (++i < lines.length && !/^```/.test(lines[i])) code.push(lines[i]);
        out.push(`<pre><code>${esc(code.join("\n"))}</code></pre>`);
        continue;
      }
      let m;
      if (/^\s*>/.test(line)) { flushPara(); flushList(); quote.push(line.replace(/^\s*>\s?/, "")); continue; }
      flushQuote();
      if (!line.trim()) { flushPara(); flushList(); continue; }
      if ((m = /^(#{1,3})\s+(.+)$/.exec(line))) { flushAll(); const n = m[1].length + 2; out.push(`<h${n}>${inline(m[2])}</h${n}>`); continue; }
      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { flushAll(); out.push("<hr>"); continue; }
      if ((m = /^\s*[-*+]\s+(.*)$/.exec(line)) || (m = /^\s*\d+[.)]\s+(.*)$/.exec(line))) {
        flushPara();
        const tag = /^\s*\d/.test(line) ? "ol" : "ul";
        if (list && list.tag !== tag) flushList();
        if (!list) list = { tag, items: [] };
        list.items.push(m[1]);
        continue;
      }
      if (list && /^\s{2,}\S/.test(line)) { list.items[list.items.length - 1] += " " + line.trim(); continue; }
      flushList();
      para.push(line);
    }
    flushAll();
    return out.join("");
  };
})();
