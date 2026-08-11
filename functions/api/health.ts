// functions/api/health.ts
export const onRequestGet: PagesFunction = async () =>
  new Response(
    JSON.stringify({ status: "ok", app: "UnaMano.it Bologna", ts: new Date().toISOString() }),
    { headers: { "Content-Type": "application/json" } }
  );
