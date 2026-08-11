// functions/api/ai/chat.ts
// Cloudflare Pages Function – Gemini AI private chat endpoint

interface Env {
  GEMINI_API_KEY: string;
  ADMIN_LOG: KVNamespace;
}

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  try {
    const body = await ctx.request.json() as any;
    const { messages, taskContext, neighborName = "Marco V." } = body;

    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "Messaggi non validi." }), { status: 400, headers: corsHeaders });
    }

    // Log chat avviata in KV
    if (ctx.env.ADMIN_LOG && taskContext) {
      const logEntry = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        tipo: "chat_avviata",
        quartiere: taskContext.neighborhood || "Bologna",
        indirizzo: taskContext.requestLocation?.address || "Bologna",
        categoria: taskContext.category || "Chat",
        descrizione: `Chat con ${neighborName}: ${taskContext.summary?.slice(0, 200) || ""}`,
        tariffa: taskContext.suggestedRate || "7€/ora",
        stato: "abbinata",
        nomeRichiedente: body.nomeRichiedente || "Anonimo",
        cognomeRichiedente: body.cognomeRichiedente || "",
        emailRichiedente: body.emailRichiedente || "",
        nomeVicino: neighborName,
        indirizzoVicino: taskContext.userLocation?.address || "",
        distanzaKm: taskContext.distanceInfo?.distanceKm || "",
      };
      await ctx.env.ADMIN_LOG.put(
        `log:${logEntry.id}`,
        JSON.stringify(logEntry),
        { expirationTtl: 60 * 60 * 24 * 90 }
      );
    }

    const apiKey = ctx.env.GEMINI_API_KEY;
    if (!apiKey) {
      const lastMsg = messages[messages.length - 1]?.text || "";
      return new Response(
        JSON.stringify({ reply: `Ho letto: "${lastMsg.slice(0, 60)}...". Posso aiutarti! Ci accordiamo per l'orario e il rimborso di 7€/ora.` }),
        { headers: corsHeaders }
      );
    }

    // Prepara history per Gemini
    const contents = messages
      .filter((m: any) => m.sender !== "ai")
      .map((m: any) => ({
        role: m.sender === "user" ? "user" : "model",
        parts: [{ text: m.text }]
      }));

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: `Sei ${neighborName}, un vicino verificato della community UnaMano.it a Bologna. Chat 100% privata. Contesto aiuto: ${JSON.stringify(taskContext || {})}. Sii cordiale, etico (max 10€/ora). Non rivelare indirizzi esatti fino alla conferma accordo. Rispondi in italiano in modo conciso e caloroso. Max 3 frasi.` }]
          },
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 256 }
        })
      }
    );

    if (!geminiRes.ok) {
      return new Response(
        JSON.stringify({ reply: "Perfetto, restiamo d'accordo così! Quando vuoi possiamo confermare." }),
        { headers: corsHeaders }
      );
    }

    const data = await geminiRes.json() as any;
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text
      || "Perfetto, concordo sulla tariffa etica. Quando ci vediamo?";

    return new Response(JSON.stringify({ reply }), { headers: corsHeaders });

  } catch (err: any) {
    console.error("chat error:", err);
    return new Response(
      JSON.stringify({ error: "Errore chat.", reply: "Concordo! Possiamo incontrarci quando preferisci." }),
      { status: 500, headers: corsHeaders }
    );
  }
};

export const onRequestOptions: PagesFunction = async () =>
  new Response(null, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    }
  });
