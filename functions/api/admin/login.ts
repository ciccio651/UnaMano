// functions/api/admin/login.ts
// Verifica il token admin e restituisce autorizzazione

interface Env {
  ADMIN_SECRET: string;
}

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  try {
    const { token } = await ctx.request.json() as { token: string };
    const secret = ctx.env.ADMIN_SECRET || "unamano-admin-2026";

    if (token === secret) {
      return new Response(
        JSON.stringify({ success: true, message: "Accesso admin autorizzato." }),
        { headers }
      );
    }

    return new Response(
      JSON.stringify({ success: false, message: "Token non valido." }),
      { status: 401, headers }
    );
  } catch {
    return new Response(
      JSON.stringify({ success: false, message: "Errore nella richiesta." }),
      { status: 400, headers }
    );
  }
};

export const onRequestOptions: PagesFunction = async () =>
  new Response(null, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
