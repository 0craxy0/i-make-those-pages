// The "get it fixed" page people reach from State Of That. Sends a normal order, tagged so the order page keeps the yellow look.
{
  const { t, put } = SOT;
  const API = "https://wydreptloanesxblcdra.supabase.co/functions/v1", EMAIL = "lennyvincentsingh@gmail.com";
  const $ = id => document.getElementById(id), form = $("fixForm"), started = Date.now(), q = new URLSearchParams(location.search);
  const site = (q.get("site") || "").slice(0, 120), n = Number(q.get("score")), score = q.get("score") && Number.isInteger(n) && n >= 0 && n <= 100 ? n : null;
  if (site) $("startup").value = site;
  if (score !== null) {
    const p = document.createElement("p"); p.className = "got"; $("lead").before(p);
    const say = () => { p.textContent = score >= 75 ? t("x_high", "{n} out of 100. Not bad, but we can tidy it.", { n: score }) : t("x_low", "{n} out of 100. We can do better than that.", { n: score }); };
    say(); SOT.onChange(say);
  }
  SOT.onChange(() => { $("langNote").hidden = SOT.lang === "en"; });
  const sign = () => { const v = $("startup").value.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/.*$/, ""); $("sign").textContent = !v ? "yourbusiness.co.uk" : v.length > 26 ? v.slice(0, 25) + "…" : v; };
  $("startup").addEventListener("input", sign); sign();

  const say = (id, msg) => { const e = $("e-" + id), i = $(id); e.textContent = msg; e.hidden = !msg; msg ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid"); return !msg; };
  const rules = {
    startup: v => v.length > 3 && v.includes(".") ? "" : t("x_e_startup", "I need the address so I can look at it."),
    name: v => v ? "" : t("x_e_name", "Put your name in so I know who I'm talking to."),
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : t("x_e_email", "That email doesn't look right. Check it and try again."),
  };
  Object.keys(rules).forEach(k => $(k).addEventListener("input", () => { if (!$("e-" + k).hidden) say(k, rules[k]($(k).value.trim())); }));

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const btn = $("send"), fe = $("formErr");
    if (btn.disabled) return;
    fe.hidden = true;
    const bad = Object.keys(rules).filter(k => !say(k, rules[k]($(k).value.trim())));
    if (bad.length) return $(bad[0]).focus();
    if (window.PREVIEW) { fe.textContent = "This is the private preview, so nothing was sent. On the real site they'd land on their order page now."; fe.hidden = false; return; }
    btn.disabled = true; put(btn, "x_sending", "Sending…");
    const v = k => $(k).value.trim();
    const description = [`From State Of That. Website: ${v("startup")}.${score !== null ? ` Score: ${score} out of 100.` : ""}${SOT.lang !== "en" ? ` Language: ${$("lang").selectedOptions[0].textContent}.` : ""}`, v("more")].filter(Boolean).join("\n\n");
    try {
      const res = await fetch(`${API}/create-order`, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: v("name"), email: v("email"), startup: v("startup"), need: "redesign", description, website: form.elements.website.value, started }) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) { Object.entries(d.fields || {}).forEach(([k, m]) => { if (rules[k]) say(k, rules[k]($(k).value.trim()) || m); }); throw new Error(d.error || "Something went wrong."); }
      location.href = `/order.html?t=${d.token}&new=1`;
    } catch (x) {
      fe.textContent = x instanceof TypeError || SOT.lang !== "en" ? t("x_e_fail", "Couldn't send it. Try again, or email me at {e}.", { e: EMAIL }) : `${x.message} You can also email me at ${EMAIL}.`; fe.hidden = false;
      btn.disabled = false; put(btn, "x_send", "Get my price");
    }
  });
  SOT.start();
}
