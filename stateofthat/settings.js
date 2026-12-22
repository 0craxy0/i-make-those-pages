// Language and reading options, shared by State Of That and the fix page. English lives in the HTML; the rest is in lang/*.json.
window.SOT = (() => {
  const base = new URL(".", document.currentScript.src).href, root = document.documentElement;
  const $ = id => document.getElementById(id), langs = ["ro", "pl", "ur", "pt"];
  const store = { get: k => { try { return localStorage.getItem("sot-" + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem("sot-" + k, v); } catch {} } };
  const all = (attr, prop) => [...document.querySelectorAll(`[${attr}]`)].map(e => ({ e, key: e.getAttribute(attr), en: prop(e) }));
  const texts = all("data-t", e => e.textContent), holders = all("data-tp", e => e.placeholder), labels = all("data-ta", e => e.getAttribute("aria-label"));
  let words = {}, lang = "en";
  const subs = [];
  // t("key", "English {n}", { n: 1 })
  const t = (key, en, vals = {}) => (words[key] || en).replace(/\{(\w)\}/g, (m, k) => vals[k] ?? m);

  // Change what an element says, and keep it translatable
  const put = (e, key, en) => { e.dataset.t = key; e.dataset.en = en; e.textContent = t(key, en); };

  const paint = () => {
    root.lang = lang === "en" ? "en-GB" : lang; root.dir = lang === "ur" ? "rtl" : "ltr"; $("lang").value = lang;
    // An element whose data-t has been taken off now holds a real result, so leave it be
    texts.forEach(x => { if (x.e.dataset.t) x.e.textContent = t(x.e.dataset.t, x.e.dataset.en ?? x.en); });
    holders.forEach(x => { x.e.placeholder = t(x.key, x.en); });
    labels.forEach(x => x.e.setAttribute("aria-label", t(x.key, x.en)));
    subs.forEach(f => f());
  };
  const use = async l => {
    if (l !== "en") {
      try { const r = await fetch(`${base}lang/${l}.json`); if (!r.ok) throw 0; words = await r.json(); } catch { $("lang").value = lang; return; }
    } else words = {};
    lang = l; paint();
  };
  $("lang").addEventListener("change", e => { store.set("lang", e.target.value); use(e.target.value); });

  const box = $("opts");
  const look = () => { root.dataset.size = store.get("size") || "0"; for (const k of ["plain", "contrast"]) root.classList.toggle(k, store.get(k) === "1"); };
  look();
  document.querySelectorAll("[name=size]").forEach(r => { r.checked = r.value === root.dataset.size; r.addEventListener("change", () => { store.set("size", r.value); root.dataset.size = r.value; }); });
  for (const k of ["plain", "contrast"]) { $(k).checked = root.classList.contains(k); $(k).addEventListener("change", e => { store.set(k, e.target.checked ? "1" : "0"); root.classList.toggle(k, e.target.checked); }); }
  $("optsBtn").addEventListener("click", () => box.showModal());
  $("optsDone").addEventListener("click", () => box.close());

  // A link with ?lang=ro wins, then the last choice, then the phone's own language
  const pick = [new URLSearchParams(location.search).get("lang"), store.get("lang"), (navigator.language || "").slice(0, 2)].find(l => l === "en" || langs.includes(l)) || "en";
  return { t, put, get lang() { return lang; }, onChange: f => subs.push(f), start: () => { if (pick !== "en") use(pick); } };
})();
