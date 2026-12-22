// Works out where an order came from, using only what every browser sends anyway.
// The IP address itself is never saved, only a scrambled code that can't be turned back without the server's key.

export function device(ua: string): string {
  const os = /iPhone/.test(ua) ? "iPhone"
    : /iPad/.test(ua) ? "iPad"
    : /Android/.test(ua) ? (/Mobile/.test(ua) ? "Android phone" : "Android tablet")
    : /CrOS/.test(ua) ? "Chromebook"
    : /Windows/.test(ua) ? "Windows PC"
    : /Macintosh/.test(ua) ? "Mac or iPad" // iPads pretend to be Macs
    : /Linux/.test(ua) ? "Linux PC" : "Unknown device";
  const browser = /EdgA?\/|EdgiOS\//.test(ua) ? "Edge"
    : /OPR\//.test(ua) ? "Opera"
    : /SamsungBrowser\//.test(ua) ? "Samsung Internet"
    : /Firefox\/|FxiOS\//.test(ua) ? "Firefox"
    : /Chrome\/|CriOS\//.test(ua) ? "Chrome"
    : /Safari\//.test(ua) ? "Safari" : "unknown browser";
  return `${os}, ${browser}`;
}

// First language the browser asks for, like "en-GB".
export function language(header: string): string | null {
  const first = header.split(",")[0].split(";")[0].trim();
  return /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i.test(first) && first.length <= 35 ? first : null;
}

// Two-letter country, when the network in front of Supabase supplies one.
export function country(header: string | null): string | null {
  return header && /^[A-Z]{2}$/.test(header) && header !== "XX" ? header : null;
}

// Devices on one home connection share the first half of an IPv6 address, so only that half counts.
export function connection(ip: string): string | null {
  ip = ip.trim().toLowerCase();
  const v4 = ip.match(/^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (v4) return v4[1];
  if (!/^[0-9a-f:]+$/.test(ip) || !ip.includes(":")) return null;
  const [head, tail] = ip.split("::");
  const a = head ? head.split(":") : [], b = tail ? tail.split(":") : [];
  const full = tail === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill("0"), ...b];
  return full.length === 8 ? full.slice(0, 4).map((x) => parseInt(x || "0", 16).toString(16)).join(":") : null;
}

export async function code(ip: string, secret: string): Promise<string | null> {
  const net = connection(ip);
  if (!net) return null;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`order-sender|${net}`));
  return [...new Uint8Array(sig)].slice(0, 16).map((x) => x.toString(16).padStart(2, "0")).join("");
}

export async function sender(h: Headers, secret: string) {
  const ip = h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "";
  return {
    p_device: device(h.get("user-agent") ?? ""),
    p_language: language(h.get("accept-language") ?? ""),
    p_country: country(h.get("cf-ipcountry")),
    p_connection: await code(ip, secret),
  };
}
