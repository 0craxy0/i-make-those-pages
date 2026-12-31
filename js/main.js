const EMAIL = "lennyvincentsingh@gmail.com";
const $ = id => document.getElementById(id);

const yr = $("yr");
if (yr) yr.textContent = new Date().getFullYear();

// Code tab: the actual HTML for the preview, highlighted
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
let brand = "#44CF6E";
function renderCode(name, line) {
  const out = $("codeOut");
  if (!out) return;
  const t = (tag, attrs = "") => `<span class="t">&lt;${tag}</span>${attrs}<span class="t">&gt;</span>`;
  const c = tag => `<span class="t">&lt;/${tag}&gt;</span>`;
  const a = (k, v) => ` <span class="a">${k}</span>=<span class="s">"${esc(v)}"</span>`;
  const x = s => `<span class="x">${esc(s)}</span>`;
  out.innerHTML = [
    `${t("style")}:root { --brand: <span class="c" style="--c:${brand}">${brand}</span>; }${c("style")}`,
    `${t("header")}`,
    `  ${t("a", a("class", "logo"))}${x(name)}${c("a")}`,
    `  ${t("a", a("class", "btn") + a("href", "#start"))}${x("Get started")}${c("a")}`,
    `${c("header")}`,
    `${t("h1")}${x(line)}${c("h1")}`,
    `${t("p")}${x("Built for people who'd rather be doing the actual work.")}${c("p")}`,
    `${t("a", a("class", "btn") + a("href", "#start"))}${x("Get started")}${c("a")}`
  ].join("\n");
}
const tabP = $("tabPreview"), tabC = $("tabCode");
if (tabP && tabC) {
  const show = code => {
    tabP.setAttribute("aria-selected", String(!code)); tabC.setAttribute("aria-selected", String(code));
    tabP.tabIndex = code ? -1 : 0; tabC.tabIndex = code ? 0 : -1;
    $("codePanel").hidden = !code; $("frame").hidden = code;
  };
  tabP.addEventListener("click", () => show(false));
  tabC.addEventListener("click", () => show(true));
  [tabP, tabC].forEach(b => b.addEventListener("keydown", e => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const code = b === tabP; show(code); (code ? tabC : tabP).focus(); }
  }));
}
if ($("dName")) renderCode($("dName").value, $("dLine").value);
document.querySelectorAll('input[name="dColor"]').forEach(r => r.addEventListener("change", () => {
  brand = r.value;
  $("frame").style.setProperty("--brand", brand);
  renderCode($("dName").value.trim() || "Your startup", $("dLine").value.trim() || "Say what you do in one line.");
}));

// Live demo: type a startup in, the page rebuilds
const frame = $("frame");
if (frame) {
  let t;
  const slug = s => (s.toLowerCase().replace(/[^a-z0-9]+/g, "") || "yourstartup") + ".com";
  const render = () => {
    const name = $("dName").value.trim() || "Your startup";
    const line = $("dLine").value.trim() || "Say what you do in one line.";
    $("pName").textContent = name;
    $("pLine").textContent = line;
    $("dUrl").textContent = slug(name);
    frame.classList.remove("loading");
    renderCode(name, line);
  };
  const onType = () => {
    frame.classList.add("loading");
    clearTimeout(t);
    t = setTimeout(render, 450);
  };
  $("dName").addEventListener("input", onType);
  $("dLine").addEventListener("input", onType);
}

// Carry a name typed in the demo into the order form, never over something typed there
const dName = $("dName"), startup = $("contactForm")?.elements.startup;
if (dName && startup) {
  let filled = "";
  dName.addEventListener("input", () => {
    if (startup.value && startup.value !== filled) return;
    const name = dName.value.trim();
    startup.value = filled = name === dName.defaultValue ? "" : name;
  });
}

const API = "https://wydreptloanesxblcdra.supabase.co/functions/v1";

const form = $("contactForm");
if (form) {
  const started = Date.now();
  const fields = ["name", "email", "description"].map(n => form.elements[n]);
  const check = el => {
    const v = el.value.trim();
    const ok = el.type === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) : el.name === "description" ? v.length >= 20 : v.length > 0;
    el.setAttribute("aria-invalid", ok ? "false" : "true");
    $("e-" + el.name).hidden = ok;
    return ok;
  };
  const showServerErrors = fieldsErr => {
    Object.entries(fieldsErr || {}).forEach(([name, msg]) => {
      const el = form.elements[name], err = $("e-" + name);
      if (el) el.setAttribute("aria-invalid", "true");
      if (err) { err.textContent = msg; err.hidden = false; }
    });
  };
  fields.forEach(el => el.addEventListener("input", () => { if (el.getAttribute("aria-invalid") === "true") check(el); }));
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const formErr = $("formErr");
    formErr.hidden = true;
    const bad = fields.filter(el => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    const btn = $("sendBtn");
    const labelNode = btn.firstChild;
    const label = labelNode.textContent;
    btn.disabled = true; btn.classList.add("busy");
    labelNode.textContent = "Sending your order ";
    const f = Object.fromEntries(new FormData(form));
    try {
      const res = await fetch(`${API}/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, started })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showServerErrors(data.fields);
        throw new Error(data.error || "Something went wrong.");
      }
      location.href = `order.html?t=${data.token}&new=1`;
    } catch (err) {
      formErr.textContent = `${err.message || "Couldn't send your order."} You can also email me at ${EMAIL}.`;
      formErr.hidden = false;
      btn.disabled = false; btn.classList.remove("busy");
      labelNode.textContent = label;
    }
  });
}

// Sticky mobile CTA: shows once the hero's gone, hides at the contact form
const mcta = $("mcta");
if (mcta) {
  const seen = { hero: true, contact: false };
  const upd = () => mcta.classList.toggle("show", !seen.hero && !seen.contact);
  const io = new IntersectionObserver(es => es.forEach(e => { seen[e.target.id === "contact" ? "contact" : "hero"] = e.isIntersecting; upd(); }));
  io.observe(document.querySelector(".hero-wrap")); io.observe($("contact"));
}

// How it works: each step shows that stage of an example order page
const how = document.querySelector(".how-steps");
if (how) {
  const tabs = [...how.querySelectorAll('[role="tab"]')];
  const panel = $("orderPreview");
  const pick = (tab, focus) => {
    tabs.forEach(t => { const on = t === tab; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
    panel.dataset.stage = tab.dataset.stage;
    panel.setAttribute("aria-labelledby", tab.id);
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => pick(t));
    t.addEventListener("keydown", e => {
      const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); pick(tabs[(i + k + tabs.length) % tabs.length], true); }
      else if (e.key === "Home") { e.preventDefault(); pick(tabs[0], true); }
      else if (e.key === "End") { e.preventDefault(); pick(tabs[tabs.length - 1], true); }
    });
  });
}
