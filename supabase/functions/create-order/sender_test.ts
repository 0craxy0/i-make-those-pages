import { code, connection, country, device, language } from "./sender.ts";
const eq = (a: unknown, b: unknown) => { if (a !== b) throw new Error(`${a} is not ${b}`); };

Deno.test("device", () => {
  eq(device("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/27.3 Safari/605.1.15"), "Mac or iPad, Safari");
  eq(device("Mozilla/5.0 (Windows NT 10.0) Chrome/140.0 Safari/537.36 Edg/140.0"), "Windows PC, Edge");
  eq(device("Mozilla/5.0 (Linux; Android 16) Chrome/140.0 Mobile Safari/537.36"), "Android phone, Chrome");
  eq(device(""), "Unknown device, unknown browser");
});
Deno.test("language and country", () => {
  eq(language("en-GB,en;q=0.9"), "en-GB"); eq(language("<b>"), null); eq(country("GB"), "GB"); eq(country("XX"), null);
});
Deno.test("connection", () => {
  eq(connection("::ffff:1.2.3.4"), "1.2.3.4");
  eq(connection("2a00:23c5:1:2:aaaa::1"), connection("2a00:23c5:1:2:bbbb:1:2:3"));
  eq(connection("2a00::1"), "2a00:0:0:0"); eq(connection("unknown"), null);
});
Deno.test("code is stable and hides the address", async () => {
  const a = await code("1.2.3.4", "k");
  eq(a, await code("1.2.3.4", "k")); eq(a!.length, 32); eq(a === await code("1.2.3.5", "k"), false); eq(await code("", "k"), null);
});
