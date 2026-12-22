// deno test supabase/functions/roast/lib_test.ts
import { cleanUrl, finish, isPublicIp, readPage, requestBody, urlKey } from "./lib.ts";
const eq = (a: unknown, b: unknown) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${JSON.stringify(a)} != ${JSON.stringify(b)}`); };
const throws = (f: () => unknown, m: string) => { try { f(); } catch { return; } throw new Error(`should have refused ${m}`); };

Deno.test("urls", () => {
  eq(cleanUrl(" Fades.co.uk ").href, "https://fades.co.uk/");
  eq(urlKey(cleanUrl("https://www.fades.co.uk/prices/")), "fades.co.uk/prices");
  for (const u of ["", "hello", "ftp://a.com", "http://127.0.0.1", "http://2130706433", "http://0x7f.1", "http://[::1]", "localhost", "http://a.internal", "http://a.com:8080", "http://u:p@a.com", "javascript:alert(1)", "http://169.254.169.254/latest"]) throws(() => cleanUrl(u), u);
});
Deno.test("ips", () => {
  for (const i of ["8.8.8.8", "172.32.0.1", "2606:4700::1111"]) eq(isPublicIp(i), true);
  for (const i of ["10.0.0.1", "127.0.0.1", "169.254.169.254", "172.16.0.1", "192.168.1.1", "100.64.0.1", "0.0.0.0", "::1", "fd00::1", "fe80::1", "::ffff:10.0.0.1", "64:ff9b::a00:1", "2002:a00:1::", "junk"]) eq(isPublicIp(i), false);
});
const html = `<!doctype html><html lang="en"><head><title>Fades &amp; Co</title><meta name="viewport" content="width=device-width"><script>var secret="<h1>no</h1>"</script></head>
<body><h1>Welcome to <b>our</b> website</h1><img src=a.jpg><img src=b.jpg alt=""><a href="tel:01923">Call us</a><p>We cut hair in Watford.</p></body></html>`;
const page = readPage(html, new URL("https://fades.co.uk"));
Deno.test("crossed-out words and stray spaces", () => {
  const p = readPage("<body><h1>Works as hard as <b>you do</b>.</h1><s>Old joke</s><span>Open</span><p>Prices from £5.50 today</p></body>", new URL("https://a.co"));
  eq(p.h1, ["Works as hard as you do."]); eq(p.text, "Works as hard as you do. Open Prices from £5.50 today");
});
Deno.test("reading a page", () => {
  eq(page.title, "Fades & Co"); eq(page.h1, ["Welcome to our website"]); eq(page.actions, ["Call us"]);
  eq(page.text.includes("secret"), false);
  eq(page.checks.map((c) => c.ok), [true, true, true, false, true, true, false, true]);
});
const good = { after: { headline: "Haircuts in Watford", line: "Walk in or call.", button: "Call us" }, verdict: "Ok \u2014 fine", roast: "r", message: 99, trust: 0, action: 5, fixes: [{ problem: "a", quote: "welcome to our website", fix: "b" }, { problem: "a", quote: "made up line", fix: "b" }, { problem: "a", quote: "", fix: "b" }] };
Deno.test("checking the model's answer", () => {
  const r = finish(JSON.stringify(good), page);
  eq(r.scores, { message: 10, trust: 0, action: 5, basics: 8 }); eq(r.score, 58); eq(r.verdict, "Ok, fine");
  eq(r.fixes.map((f) => f.quote), ["welcome to our website", "", ""]);
  eq(r.before, "Welcome to our website"); eq(r.after?.headline, "Haircuts in Watford");
  eq(finish(JSON.stringify({ ...good, after: { headline: "Haircuts for £12", line: "x", button: "y" } }), page).after, null);
  eq(finish(JSON.stringify({ ...good, after: { headline: "", line: "x", button: "y" } }), page).after, null);
  throws(() => finish("nope", page), "junk");
  throws(() => finish(JSON.stringify({ ...good, fixes: [] }), page), "no fixes");
  throws(() => finish(JSON.stringify({ ...good, trust: "9" }), page), "text score");
});
Deno.test("languages", () => {
  eq(requestBody(page).system.includes("Language:"), false); eq(requestBody(page, "ro").system.includes("Romanian"), true); eq(requestBody(page, "constructor").system, requestBody(page).system);
});
