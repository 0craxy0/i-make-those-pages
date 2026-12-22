// State Of That.
{
  const API = "https://wydreptloanesxblcdra.supabase.co/functions/v1/roast";
  // The private preview page swaps this for its own way of asking (see preview/bridge.js)
  const ask = window.previewAsk || (async url => {
    const res = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
    return res.json().catch(() => ({}));
  });
  const FIX = window.previewFix || "https://i-make-those-pages.netlify.app/fix";
  const $ = id => document.getElementById(id);
  // Everything from the server came from a stranger's site or an AI, so it only ever goes in as text.
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const input = $("url"), err = $("err"), go = $("go");

  const names = { message: "Says what it is", trust: "Reasons to trust it", action: "Obvious next step", basics: "Basics done right" };
  const lists = r => {
    $("scores").replaceChildren(...Object.keys(names).map(k => { const d = el("div"); d.append(el("dt", names[k]), el("dd", `${r.scores[k]}/10`)); return d; }));
    $("fixes").replaceChildren(...r.fixes.map(f => {
      const li = el("li"), d = el("div");
      if (f.quote) d.append(el("q", f.quote));
      d.append(el("p", f.fix)); li.append(el("h4", f.problem), d); return li;
    }));
    $("sum").textContent = `Basics: ${r.checks.filter(c => c.ok).length} of ${r.checks.length} passed`;
    $("checks").replaceChildren(...r.checks.map(c => { const li = el("li"); li.append(el("span", c.label), el("b", c.ok ? "Yes" : "No", c.ok ? "" : "no")); return li; }));
  };
  // Asked while the inspection runs, so it costs no time. The answer never goes to the inspector: it only decides if the quote form gets filled in.
  const box = $("mine"), answers = {};
  let settle = null;
  const answer = v => { if (settle) { settle(v); settle = null; } if (box.open) box.close(); };
  const isMine = site => {
    if (site in answers) return Promise.resolve(answers[site]);
    $("mineSite").textContent = site;
    const p = new Promise(r => { settle = r; });
    box.showModal();
    return p.then(v => { if (v !== null) answers[site] = v; return v; });
  };
  $("mineYes").addEventListener("click", () => answer(true));
  $("mineNo").addEventListener("click", () => answer(false));
  box.addEventListener("close", () => answer(null)); // Esc: carry on, fill nothing in

  const show = (r, mine) => {
    lists(r);
    for (const k of ["score", "site", "verdict", "roast"]) $(k).textContent = r[k];
    $("swap").hidden = !r.after;
    if (r.after) { $("was").textContent = r.before || "(no heading at all)"; $("nHead").textContent = r.after.headline; $("nLine").textContent = r.after.line; $("nBtn").textContent = r.after.button; }
    $("eg").hidden = true; $("again").hidden = false;
    $("kind").textContent = "Inspection notice";
    $("todo").textContent = r.score >= 75 ? "Small stuff to tidy" : "Repairs needed";
    const s = $("stamp");
    s.textContent = r.score >= 75 ? "Passed" : r.score >= 50 ? "Scraped it" : "Failed";
    s.className = "stamp " + (r.score >= 75 ? "pass" : r.score >= 50 ? "meh" : "");
    void s.offsetWidth; s.classList.add("hit");
    $("order").href = mine ? `${FIX}?site=${encodeURIComponent(r.site)}&score=${r.score}` : FIX;
    $("verdict").focus({ preventScroll: true });
    $("out").scrollIntoView();
  };
  const ok = (label, v) => ({ label, ok: v });
  lists({
    scores: { message: 4, trust: 2, action: 6, basics: 5 },
    fixes: [
      { problem: "The first line doesn't say what you do", quote: "Welcome to our website", fix: "Say what you are and where, before anything else. Nobody has ever needed welcoming to a website." },
      { problem: "No prices anywhere", quote: "", fix: "Put your main cuts and what they cost near the top. If people have to ring to find out, most won't." },
      { problem: "Five buttons, all wanting something different", quote: "Learn more", fix: "Keep Book now. Move the rest into the menu." },
    ],
    checks: [ok("Secure connection (https)", true), ok("Set up for phones", true), ok("Has a page title", true), ok("Has a search description", false), ok("One main heading", true), ok("Tap-to-call, email link or form", false), ok("Pictures described for screen readers", false), ok("Page language set", false)],
  });

  // The shop sign copies whatever address you type
  const host = s => s.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/[/?#].*$/, "").toLowerCase();
  const sign = () => {
    const v = host(input.value);
    $("sign").textContent = !v ? "dodgysite.co.uk" : v.length > 26 ? v.slice(0, 25) + "…" : v;
  };
  const fail = m => { err.textContent = m; err.className = "err"; err.hidden = false; input.setAttribute("aria-invalid", "true"); };
  const clear = () => { err.hidden = true; input.removeAttribute("aria-invalid"); };
  input.addEventListener("input", () => { clear(); sign(); });
  const asked = new URLSearchParams(location.search).get("url");
  if (asked) { input.value = asked.slice(0, 500); }
  sign();

  $("copy").addEventListener("click", async () => {
    const b = $("copy"), t = ["nHead", "nLine", "nBtn"].map(i => $(i).textContent).join("\n");
    try { await navigator.clipboard.writeText(t); b.textContent = "Copied"; } catch { b.textContent = "Couldn't copy. Select the words instead"; }
    setTimeout(() => { b.textContent = "Copy the words"; }, 2500);
  });
  $("again").addEventListener("click", e => { e.preventDefault(); input.focus({ preventScroll: true }); input.select(); scrollTo(0, 0); });

  $("form").addEventListener("submit", async e => {
    e.preventDefault();
    if (go.disabled) return;
    clear();
    if (!input.value.trim()) { fail("Give me a website first."); input.focus(); return; }
    go.disabled = true; go.textContent = "Inspecting…"; $("status").textContent = "Inspecting the website. This takes about 15 seconds.";
    const note = $("note"), was = note.textContent;
    const lines = ["Knocking on the door. This takes about 15 seconds.", "Reading every word, sadly.", "Tutting.", "Tapping the walls.", "Writing up the notice.", "Finding the stamp."];
    let i = 0; note.textContent = lines[0];
    const tick = setInterval(() => { note.textContent = lines[Math.min(++i, lines.length - 1)]; }, 3000);
    try {
      const mine = isMine(host(input.value));
      const r = await ask(input.value);
      if (!r.fixes) answer(null); // nothing to show, so stop asking
      if (!r.fixes) fail(r.error || "Something broke on my end, not yours. Try again in a minute."); else show(r, await mine);
    } catch { answer(null); fail("Couldn't reach the inspector. Check your connection and try again."); }
    clearInterval(tick); note.textContent = was;
    go.disabled = false; go.textContent = "Inspect it"; $("status").textContent = "";
  });
}
