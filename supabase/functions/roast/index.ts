// POST { url } from stateofthat/. Reads the page's words, gets Haiku to roast them, sends back a score and three fixes.
import { cors, db, json } from "./common.ts";
import { cleanUrl, finish, isPublicIp, LANGS, readPage, requestBody, RoastError, urlKey } from "./lib.ts";

const MAX_BYTES = 1_500_000;
const cantOpen = () => new RoastError("I couldn't open that site. Check the address, or it might be blocking visitors like me.", "cant_open");

async function assertPublic(host: string) {
  const ask = async (type: string) => {
    const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=${type}`, {
      headers: { accept: "application/dns-json" }, signal: AbortSignal.timeout(4000),
    });
    if (!r.ok) throw cantOpen();
    const d = await r.json();
    return (d.Answer ?? []).filter((a: { type: number }) => a.type === 1 || a.type === 28).map((a: { data: string }) => a.data) as string[];
  };
  const ips = (await Promise.all([ask("A"), ask("AAAA")])).flat();
  if (!ips.length || !ips.every(isPublicIp)) throw cantOpen();
}

async function readCapped(res: Response): Promise<string> {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (size < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); size += value.length;
  }
  await reader.cancel().catch(() => {});
  const all = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) { all.set(c, at); at += c.length; }
  const charset = res.headers.get("content-type")?.match(/charset=["']?([\w-]+)/i)?.[1] ?? "utf-8";
  try { return new TextDecoder(charset).decode(all); } catch { return new TextDecoder().decode(all); }
}

async function getPage(start: URL): Promise<{ html: string; url: URL }> {
  let url = start;
  const signal = AbortSignal.timeout(12000);
  for (let hop = 0; hop < 5; hop++) {
    await assertPublic(url.hostname);
    const res = await fetch(url, {
      redirect: "manual", signal,
      headers: { "User-Agent": "StateOfThat/1.0 (+https://i-make-those-pages.tinkerdevs.workers.dev)", Accept: "text/html", "Accept-Language": "en-GB,en" },
    });
    const next = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && next) {
      await res.body?.cancel();
      url = cleanUrl(new URL(next, url).href); // every hop gets the same checks
      continue;
    }
    if (!res.ok || !/text\/html|application\/xhtml/i.test(res.headers.get("content-type") ?? "")) {
      await res.body?.cancel();
      throw cantOpen();
    }
    return { html: await readCapped(res), url };
  }
  throw cantOpen();
}

async function sha(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "Use POST." }, 405);
  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) return json(req, { code: "off", error: "The inspector isn't switched on yet. Come back soon." }, 503);

  let id: number | null = null;
  try {
    const b = await req.json().catch(() => ({}));
    const url = cleanUrl(String(b?.url ?? ""));
    const lang = Object.hasOwn(LANGS, String(b?.lang)) ? String(b.lang) : "en";
    const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
    const ipHash = await sha(`${ip}|${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`);

    // Counts the attempt before spending anything, or hands back today's roast of the same page.
    const { data, error } = await db().rpc("start_roast", { p_url: urlKey(url).slice(0, 490) + (lang === "en" ? "" : ` [${lang}]`), p_ip_hash: ipHash });
    if (error) {
      if (error.message.includes("rate_limited")) throw new RoastError("That's 5 inspections this hour. Go fix something, then come back.", "rate", 429);
      if (error.message.includes("daily_cap")) throw new RoastError("The inspector's gone home for the day. Try again tomorrow.", "cap", 429);
      throw error;
    }
    if (data.result) return json(req, data.result);
    id = data.id;

    const got = await getPage(url).catch((e) => { throw e instanceof RoastError ? e : cantOpen(); });
    const page = readPage(got.html, got.url);
    if (page.text.length < 150) {
      throw new RoastError("There's barely any text I can read on that page. It's probably built so only a full browser can see the words, so I can't judge it fairly.", "thin");
    }

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST", signal: AbortSignal.timeout(40000),
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify(requestBody(page, lang)),
    });
    if (!res.ok) throw new Error(`anthropic ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const msg = await res.json();
    console.log("tokens", JSON.stringify({ in: msg.usage?.input_tokens, out: msg.usage?.output_tokens }));
    if (msg.stop_reason === "refusal") {
      console.error("refused", JSON.stringify(msg.stop_details));
      throw new RoastError("The inspector won't touch that one. Try a different page.", "refused");
    }
    if (msg.stop_reason !== "end_turn") throw new Error(`stopped: ${msg.stop_reason}`);
    const text = msg.content.filter((c: { type: string }) => c.type === "text").map((c: { text: string }) => c.text).join("");
    const result = { site: got.url.hostname.replace(/^www\./, ""), lang, ...finish(text, page) };

    const saved = await db().from("roasts").update({ result }).eq("id", id);
    if (saved.error) console.error("save failed", saved.error);
    return json(req, result);
  } catch (e) {
    if (e instanceof RoastError) return json(req, { code: e.code, error: e.message }, e.status);
    console.error("roast failed", e);
    return json(req, { code: "broke", error: "Something broke on my end, not yours. Try again in a minute." }, 500);
  }
});
