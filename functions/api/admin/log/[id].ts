// functions/api/admin/log/[id].ts
// PATCH (aggiorna stato) e DELETE su singola entry

interface Env {
  ADMIN_SECRET: string;
  ADMIN_LOG: KVNamespace;
}

const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-admin-token",
};

function checkAuth(request: Request, env: Env): boolean {
  const token =
    request.headers.get("x-admin-token") ||
    new URL(request.url).searchParams.get("token");
  return token === (env.ADMIN_SECRET || "unamano-admin-2026");
}

function unauthorized() {
  return new Response(
    JSON.stringify({ error: "Non autorizzato." }),
    { status: 401, headers: corsHeaders }
  );
}

// ── PATCH: aggiorna campi entry (es. stato) ───────────────────
export const onRequestPatch: PagesFunction<Env> = async (ctx) => {
  if (!checkAuth(ctx.request, ctx.env)) return unauthorized();

  const id = ctx.params.id as string;
  const key = `log:${id}`;

  try {
    const existing = await ctx.env.ADMIN_LOG.get(key);
    if (!existing) {
      return new Response(
        JSON.stringify({ error: "Entry non trovata." }),
        { status: 404, headers: corsHeaders }
      );
    }

    const current = JSON.parse(existing);
    const updates = await ctx.request.json() as any;
    const updated = { ...current, ...updates, updatedAt: new Date().toISOString() };

    await ctx.env.ADMIN_LOG.put(key, JSON.stringify(updated), {
      expirationTtl: 60 * 60 * 24 * 90,
    });

    return new Response(
      JSON.stringify({ success: true, entry: updated }),
      { headers: corsHeaders }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: "Errore aggiornamento.", details: err.message }),
      { status: 500, headers: corsHeaders }
    );
  }
};

// ── DELETE: elimina entry ─────────────────────────────────────
export const onRequestDelete: PagesFunction<Env> = async (ctx) => {
  if (!checkAuth(ctx.request, ctx.env)) return unauthorized();

  const id = ctx.params.id as string;
  const key = `log:${id}`;

  try {
    await ctx.env.ADMIN_LOG.delete(key);
    return new Response(
      JSON.stringify({ success: true }),
      { headers: corsHeaders }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: "Errore eliminazione.", details: err.message }),
      { status: 500, headers: corsHeaders }
    );
  }
};

export const onRequestOptions: PagesFunction = async () =>
  new Response(null, { headers: corsHeaders });
