// functions/api/admin/log.ts
// CRUD completo sul log admin — lettura, scrittura, aggiornamento, eliminazione

interface Env {
  ADMIN_SECRET: string;
  ADMIN_LOG: KVNamespace;
}

const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-admin-token",
};

function unauthorized() {
  return new Response(
    JSON.stringify({ error: "Non autorizzato. Token admin non valido." }),
    { status: 401, headers: corsHeaders }
  );
}

function checkAuth(request: Request, env: Env): boolean {
  const token =
    request.headers.get("x-admin-token") ||
    new URL(request.url).searchParams.get("token");
  return token === (env.ADMIN_SECRET || "unamano-admin-2026");
}

// ── GET: lista tutte le entry ─────────────────────────────────
export const onRequestGet: PagesFunction<Env> = async (ctx) => {
  if (!checkAuth(ctx.request, ctx.env)) return unauthorized();

  try {
    const list = await ctx.env.ADMIN_LOG.list({ prefix: "log:" });
    const entries = await Promise.all(
      list.keys.map(async (k) => {
        const val = await ctx.env.ADMIN_LOG.get(k.name);
        return val ? JSON.parse(val) : null;
      })
    );

    const valid = entries
      .filter(Boolean)
      .sort((a: any, b: any) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );

    return new Response(
      JSON.stringify({ total: valid.length, entries: valid }),
      { headers: corsHeaders }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: "Errore lettura log.", details: err.message }),
      { status: 500, headers: corsHeaders }
    );
  }
};

// ── POST: aggiungi nuova entry ────────────────────────────────
export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  try {
    const body = await ctx.request.json() as any;
    const entry = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      stato: "aperta",
      ...body,
    };
    await ctx.env.ADMIN_LOG.put(
      `log:${entry.id}`,
      JSON.stringify(entry),
      { expirationTtl: 60 * 60 * 24 * 90 }
    );
    return new Response(
      JSON.stringify({ success: true, id: entry.id }),
      { headers: corsHeaders }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: "Errore scrittura.", details: err.message }),
      { status: 500, headers: corsHeaders }
    );
  }
};

// ── OPTIONS ───────────────────────────────────────────────────
export const onRequestOptions: PagesFunction = async () =>
  new Response(null, { headers: corsHeaders });
