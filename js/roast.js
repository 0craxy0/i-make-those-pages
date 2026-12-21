// Website roaster page. main.js loads first and gives us $ and API.
// Everything shown here came from a stranger's site or an AI, so it only ever goes in as text.
(() => {
  const form = $("roastForm"), input = $("roastUrl"), btn = $("roastBtn"), err = $("roastErr"), out = $("roastOut"), status = $("roastStatus");
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const fail = msg => { err.textContent = msg; err.hidden = false; input.setAttribute("aria-invalid", "true"); };

  const asked = new URLSearchParams(location.search).get("url");
  if (asked) input.value = asked.slice(0, 500);
  input.addEventListener("input", () => { err.hidden = true; input.removeAttribute("aria-invalid"); });

  const show = r => {
    $("outScore").textContent = r.score;
    $("outSite").textContent = r.site;
    $("outVerdict").textContent = r.verdict;
    $("outRoast").textContent = r.roast;
    const names = { message: "Says what it is", trust: "Gives reasons to trust it", action: "Obvious next step", basics: "Basics done right" };
    $("outScores").replaceChildren(...Object.entries(names).map(([k, label]) => {
      const d = el("div"); d.append(el("dt", label), el("dd", `${r.scores[k]}/10`)); return d;
    }));
    $("outFixes").replaceChildren(...r.fixes.map(f => {
      const li = el("li"), right = el("div");
      if (f.quote) right.append(el("blockquote", `Your page says: “${f.quote}”`));
      right.append(el("p", f.fix));
      li.append(el("h3", f.problem), right);
      return li;
    }));
    $("outChecksSum").textContent = `Basics: ${r.checks.filter(c => c.ok).length} of ${r.checks.length} passed`;
    $("outChecks").replaceChildren(...r.checks.map(c => {
      const li = el("li"); li.append(el("span", c.label), el("b", c.ok ? "Yes" : "No", c.ok ? "" : "no")); return li;
    }));
    $("outOrder").href = `/?need=redesign&site=${encodeURIComponent(r.site)}#contact`;
    out.hidden = false;
    status.textContent = "";
    $("outVerdict").focus({ preventScroll: true });
    out.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  };

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (btn.disabled) return;
    err.hidden = true; input.removeAttribute("aria-invalid");
    if (!input.value.trim()) { fail("Put a website address in first."); input.focus(); return; }
    out.hidden = true;
    btn.disabled = true; btn.textContent = "Reading it…"; status.textContent = "Reading the website. This takes a few seconds.";
    try {
      const res = await fetch(`${API}/roast`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: input.value }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.fixes) fail(data.error || "Something broke on my end, not yours. Try again in a minute.");
      else show(data);
    } catch {
      fail("Couldn't reach the roaster. Check your connection and try again.");
    } finally {
      btn.disabled = false; btn.textContent = "Roast it";
      if (!err.hidden) status.textContent = "";
    }
  });
})();
