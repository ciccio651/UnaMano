// functions/api/admin/stats.ts
// Statistiche aggregate del log admin

interface Env {
  ADMIN_SECRET: string;
  ADMIN_LOG: KVNamespace;
}

const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-admin-token",
};

function checkAuth(request: Request, env: Env): boolean {
  const token =
    request.headers.get("x-admin-token") ||
    new URL(request.url).searchParams.get("token");
  return token === (env.ADMIN_SECRET || "unamano-admin-2026");
}

export const onRequestGet: PagesFunction<Env> = async (ctx) => {
  if (!checkAuth(ctx.request, ctx.env)) {
    return new Response(
      JSON.stringify({ error: "Non autorizzato." }),
      { status: 401, headers: corsHeaders }
    );
  }

  try {
    const list = await ctx.env.ADMIN_LOG.list({ prefix: "log:" });
    const entries = await Promise.all(
      list.keys.map(async (k) => {
        const val = await ctx.env.ADMIN_LOG.get(k.name);
        return val ? JSON.parse(val) : null;
      })
    );

    const valid = entries.filter(Boolean) as any[];

    const reduce = (field: string) =>
      valid.reduce((acc: Record<string, number>, e: any) => {
        const key = e[field] || "sconosciuto";
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {});

    // Trend ultimi 7 giorni
    const now = Date.now();
    const trend: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      trend[key] = 0;
    }
    valid.forEach((e: any) => {
      const day = e.timestamp?.slice(0, 10);
      if (day && day in trend) trend[day]++;
    });

    return new Response(
      JSON.stringify({
        total: valid.length,
        byTipo: reduce("tipo"),
        byStato: reduce("stato"),
        byQuartiere: reduce("quartiere"),
        byCategoria: reduce("categoria"),
        trend7giorni: trend,
        ultimaAttivita: valid[0]?.timestamp || null,
      }),
      { headers: corsHeaders }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: "Errore statistiche.", details: err.message }),
      { status: 500, headers: corsHeaders }
    );
  }
};

export const onRequestOptions: PagesFunction = async () =>
  new Response(null, { headers: corsHeaders });
