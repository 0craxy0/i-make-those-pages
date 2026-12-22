// Private preview only. Runs real inspections through the owner's own Supabase connector.
window.PREVIEW = true;
window.previewFix = "fix.html";
window.previewAsk = async url => {
  const mcp = await claude.use("mcp");
  if (!mcp) return { error: "This preview can't reach Supabase here. Open it in the Claude app or on claude.ai, signed in as you." };
  const sql = async query => {
    const r = await mcp.callTool("Supabase", "execute_sql", { project_id: "wydreptloanesxblcdra", query });
    let t = r.payload;
    if (typeof t === "string" && t.trim().startsWith("{")) { try { t = JSON.parse(t); } catch { /* already plain text */ } }
    if (t && typeof t === "object") t = t.result ?? JSON.stringify(t);
    const m = String(t).match(/<untrusted-data-[^>]+>\n([\s\S]*?)\n<\/untrusted-data/);
    return JSON.parse(m ? m[1] : t)[0];
  };
  // Hex, so nothing typed in the box can ever be read as SQL
  const hex = [...new TextEncoder().encode(url.slice(0, 500))].map(b => b.toString(16).padStart(2, "0")).join("");
  try {
    const { id } = await sql(`select public.preview_start(convert_from(decode('${hex}','hex'),'UTF8')) as id`);
    for (let n = 0; n < 25; n++) {
      await new Promise(r => setTimeout(r, n ? 2500 : 5000));
      const { a } = await sql(`select public.preview_get(${Number(id)}) as a`);
      if (a.done) return a.failed || !a.body ? { error: "The inspector didn't answer. Try again in a minute." } : JSON.parse(a.body);
    }
    return { error: "That took too long. Try again in a minute." };
  } catch (e) {
    console.error(e);
    const why = { needs_approval: "Say yes when Claude asks to use Supabase, then try again.", server_not_connected: "Your Supabase connector isn't connected. Connect it in Claude, then try again." };
    return { error: why[e && e.code] || `Supabase said no (${(e && e.code) || "unknown"}). Try again, and allow it if Claude asks.` };
  }
};
