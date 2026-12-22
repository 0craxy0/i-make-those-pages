// Shared helpers for the order functions.
import { createClient } from "jsr:@supabase/supabase-js@2";

export const SITE = Deno.env.get("SITE_URL") ?? "https://i-make-those-pages.tinkerdevs.workers.dev";
// The old Netlify address still works until it redirects here. Remove it once the redirect is live.
const OLD_SITE = "https://i-make-those-pages.netlify.app";
const ORIGINS = new Set([SITE, OLD_SITE, "https://stateofthat.tinkerdevs.workers.dev", "https://stateofthat.com", "https://www.stateofthat.com", "https://stateofthat.netlify.app", "http://localhost:8766"]);

export function cors(req: Request): Record<string, string> {
  const origin = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.has(origin) ? origin : SITE,
    "Access-Control-Allow-Headers": "content-type, x-admin-key",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Vary": "Origin",
  };
}

export function json(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(req), "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export const db = () =>
  createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });
