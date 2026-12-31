// State Of That. Words and languages come from settings.js.
{
  const API = "https://wydreptloanesxblcdra.supabase.co/functions/v1/roast";
  const { t, put } = SOT;
  // The private preview page swaps this for its own way of asking (see preview/bridge.js)
  const ask = window.previewAsk || (async (url, lang) => {
    const res = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, lang }) });
    return res.json().catch(() => ({}));
  });
  const FIX = window.previewFix || "https://i-make-those-pages.tinkerdevs.workers.dev/fix";
  const $ = id => document.getElementById(id);
  // Everything from the server came from a stranger's site or an AI, so it only ever goes in as text.
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const said = (tag, text) => { const n = el(tag, text); n.dir = "auto"; return n; };
  const input = $("url"), err = $("err"), go = $("go");

  // The made-up barber, until there's a real result
  const example = () => ({
    scores: { message: 4, trust: 2, action: 6, basics: 5 },
    fixes: [
      { problem: t("f1p", "The first line doesn't say what you do"), quote: t("f1q", "Welcome to our website"), fix: t("f1f", "Say what you are and where, before anything else. Nobody has ever needed welcoming to a website.") },
      { problem: t("f2p", "No prices anywhere"), quote: "", fix: t("f2f", "Put your main cuts and what they cost near the top. If people have to ring to find out, most won't.") },
      { problem: t("f3p", "Five buttons, all wanting something different"), quote: t("f3q", "Learn more"), fix: t("f3f", "Keep Book now. Move the rest into the menu.") },
    ],
    checks: [1, 1, 1, 0, 1, 0, 0, 0].map(ok => ({ ok: !!ok })),
  });
  const names = { message: "Says what it is", trust: "Reasons to trust it", action: "Obvious next step", basics: "Basics done right" };
  const checks = ["Secure connection (https)", "Set up for phones", "Has a page title", "Has a search description", "One main heading", "Tap-to-call, email link or form", "Pictures described for screen readers", "Page language set"];
  let real = null;
  const lists = () => {
    const r = real || example();
    $("scores").replaceChildren(...Object.keys(names).map(k => { const d = el("div"); d.append(el("dt", t("s_" + k, names[k])), el("dd", `${r.scores[k]}/10`)); return d; }));
    $("fixes").replaceChildren(...r.fixes.map(f => {
      const li = el("li"), d = el("div");
      if (f.quote) d.append(said("q", f.quote));
      d.append(said("p", f.fix)); li.append(said("h4", f.problem), d); return li;
    }));
    $("sum").textContent = t("basics_n", "Basics: {a} of {b} passed", { a: r.checks.filter(c => c.ok).length, b: r.checks.length });
    $("checks").replaceChildren(...r.checks.map((c, i) => { const li = el("li"); li.append(el("span", t("c" + i, checks[i] || c.label)), el("b", c.ok ? t("yes", "Yes") : t("no", "No"), c.ok ? "" : "no")); return li; }));
  };
  lists();
  SOT.onChange(() => { hush(); lists(); if (!err.hidden && err.dataset.k) err.textContent = t(err.dataset.k, err.dataset.en); });

  // Read it out loud
  const voice = { en: "en-GB", ro: "ro-RO", pl: "pl-PL", ur: "ur-PK", pt: "pt-PT" }, readBtn = $("read"), synth = window.speechSynthesis;
  const hush = () => { if (synth) synth.cancel(); put(readBtn, "read", "Read it to me"); };
  readBtn.hidden = !synth;
  readBtn.addEventListener("click", () => {
    if (synth.speaking) return hush();
    const bits = [`${$("score").textContent} ${$("outOf").textContent}. ${$("stamp").textContent}.`, $("verdict").textContent, $("roast").textContent, $("todo").textContent + ".",
      ...[...document.querySelectorAll("#fixes li")].flatMap(li => [li.querySelector("h4").textContent + ".", li.querySelector("p").textContent])];
    // Short pieces, because some phones stop dead halfway through a long one
    bits.forEach((b, i) => { const u = new SpeechSynthesisUtterance(b); u.lang = voice[real ? real.lang || "en" : SOT.lang]; if (i === bits.length - 1) u.onend = hush; u.onerror = hush; synth.speak(u); });
    put(readBtn, "stop", "Stop reading");
  });
  addEventListener("pagehide", () => synth && synth.cancel());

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
    hush(); real = r; lists();
    const own = (id, text) => { const e = $(id); delete e.dataset.t; e.dir = "auto"; e.textContent = text; };
    for (const k of ["score", "site"]) $(k).textContent = r[k];
    own("verdict", r.verdict); own("roast", r.roast);
    $("swap").hidden = !r.after;
    if (r.after) { r.before ? own("was", r.before) : put($("was"), "nohead", "(no heading at all)"); own("nHead", r.after.headline); own("nLine", r.after.line); own("nBtn", r.after.button); }
    $("eg").hidden = true; $("again").hidden = false;
    put($("kind"), "notice", "Inspection notice");
    r.score >= 75 ? put($("todo"), "todo_small", "Small stuff to tidy") : put($("todo"), "todo", "Repairs needed");
    const s = $("stamp");
    r.score >= 75 ? put(s, "passed", "Passed") : r.score >= 50 ? put(s, "scraped", "Scraped it") : put(s, "failed", "Failed");
    s.className = "stamp " + (r.score >= 75 ? "pass" : r.score >= 50 ? "meh" : "");
    void s.offsetWidth; s.classList.add("hit");
    link(mine);
    $("verdict").focus({ preventScroll: true });
    $("out").scrollIntoView();
  };
  // The quote page opens in the same language
  let theirs = false;
  const link = mine => {
    if (mine !== undefined) theirs = mine;
    const q = new URLSearchParams();
    if (theirs && real) { q.set("site", real.site); q.set("score", real.score); }
    if (SOT.lang !== "en") q.set("lang", SOT.lang);
    document.querySelectorAll(".quote").forEach(a => { a.href = FIX + (q.size ? "?" + q : ""); });
  };
  SOT.onChange(() => link());

  // The shop sign copies whatever address you type
  const host = s => s.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/[/?#].*$/, "").toLowerCase();
  // Could this be a web address at all? The basics of cleanUrl in the roast function, which still has the final say. Never be stricter than it is.
  const looksRight = s => {
    s = s.trim();
    try {
      const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : "https://" + s), h = u.hostname.replace(/\.$/, "");
      return /^https?:$/.test(u.protocol) && !u.username && !u.password && !u.port && h.includes(".") && !/^[\d.]+$|%/.test(h);
    } catch { return false; }
  };
  const sign = () => {
    const v = host(input.value);
    $("sign").textContent = !v ? "dodgysite.co.uk" : v.length > 26 ? v.slice(0, 25) + "…" : v;
  };
  const fail = (key, en) => { err.dataset.k = key; err.dataset.en = en; err.textContent = t(key, en); err.hidden = false; input.setAttribute("aria-invalid", "true"); };
  const clear = () => { err.hidden = true; input.removeAttribute("aria-invalid"); };
  input.addEventListener("input", () => { clear(); sign(); });
  const asked = new URLSearchParams(location.search).get("url");
  if (asked) { input.value = asked.slice(0, 500); }
  sign();

  $("copy").addEventListener("click", async () => {
    const b = $("copy");
    try { await navigator.clipboard.writeText(["nHead", "nLine", "nBtn"].map(i => $(i).textContent).join("\n")); put(b, "copied", "Copied"); } catch { put(b, "copy_fail", "Couldn't copy. Select the words instead"); }
    setTimeout(() => put(b, "copy", "Copy the words"), 2500);
  });
  $("again").addEventListener("click", e => { e.preventDefault(); input.focus({ preventScroll: true }); input.select(); scrollTo(0, 0); });

  const waiting = ["Knocking on the door. This takes about 15 seconds.", "Reading every word, sadly.", "Tutting.", "Tapping the walls.", "Writing up the notice.", "Finding the stamp."];
  $("form").addEventListener("submit", async e => {
    e.preventDefault();
    if (go.disabled) return;
    clear();
    if (!input.value.trim()) { fail("e_empty", "Give me a website first."); input.focus(); return; }
    if (!looksRight(input.value)) { fail("e_bad_url", "That doesn't look like a website address. Try something like example.co.uk"); input.focus(); return; }
    go.disabled = true; put(go, "going", "Inspecting…"); $("status").textContent = t("w0", waiting[0]);
    const note = $("note"), was = note.dataset.en ?? "Free, no sign-up. It reads your words, not your photos, so those are safe for now.";
    let i = 0; put(note, "w0", waiting[0]);
    const tick = setInterval(() => { if (++i < waiting.length) put(note, "w" + i, waiting[i]); }, 3000);
    try {
      const mine = isMine(host(input.value));
      const r = await ask(input.value, SOT.lang);
      if (r.fixes) show(r, await mine);
      else { answer(null); fail(r.code ? "e_" + r.code : "e_broke", r.error || "Something broke on my end, not yours. Try again in a minute."); }
    } catch { answer(null); fail("e_net", "Couldn't reach the inspector. Check your connection and try again."); }
    clearInterval(tick); put(note, "note", was);
    go.disabled = false; put(go, "go", "Inspect it"); $("status").textContent = "";
  });
  SOT.start();
}
