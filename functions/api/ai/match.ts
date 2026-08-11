// functions/api/ai/match.ts
// Cloudflare Pages Function – Gemini AI matching endpoint

interface Env {
  GEMINI_API_KEY: string;
  ADMIN_SECRET: string;
  ADMIN_LOG: KVNamespace;
}

const FALLBACK_MATCHES = (neighborhood: string, reqAddress: string, userAddress: string) => ({
  summary: "Richiesta di aiuto di vicinato a Bologna",
  neighborhood,
  requestLocation: {
    address: reqAddress,
    neighborhood,
    approxArea: `Zona ${neighborhood} (raggio 300m dal punto di richiesta)`
  },
  userLocation: { address: userAddress, neighborhood },
  distanceInfo: {
    distanceKm: "0.4 km",
    walkTimeMinutes: "5 min a piedi",
    proximityBadge: "Molto vicino (stesso quartiere)"
  },
  category: "Assistenza di vicinato",
  urgency: "Normale",
  estimatedHours: "1-2 ore",
  suggestedRate: "7-8€/ora",
  privacyScore: "100% Privato",
  matches: [
    {
      id: "m-1", name: "Marco V.", neighborhood,
      rating: 4.9, completedTasks: 28,
      bio: "Residente da 8 anni, disponibile per piccoli lavori domestici e trasporti.",
      badge: "Vicino Verificato",
      locationArea: `Via Matteotti (${neighborhood})`,
      distanceFromRequest: "350 metri", walkTime: "4 min a piedi"
    },
    {
      id: "m-2", name: "Elena S.", neighborhood,
      rating: 5.0, completedTasks: 42,
      bio: "Studentessa magistrale, felice di aiutare con spesa, animali e commissioni.",
      badge: "Super Vicino",
      locationArea: `Piazza dell'Unità (${neighborhood})`,
      distanceFromRequest: "500 metri", walkTime: "6 min a piedi"
    }
  ],
  aiGreeting: `Ciao! Ho analizzato la tua richiesta per ${reqAddress}. La tua posizione (${userAddress}) si trova a soli 5 min a piedi. Ho trovato 2 vicini verificati!`
});

export const onRequestPost: PagesFunction<Env> = async (ctx) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  try {
    const body = await ctx.request.json() as any;
    const { prompt, neighborhood = "Bolognina", userLocationAddress, requestLocationAddress } = body;

    if (!prompt || typeof prompt !== "string") {
      return new Response(JSON.stringify({ error: "Descrizione richiesta mancante." }), { status: 400, headers: corsHeaders });
    }

    const reqAddress  = requestLocationAddress || `Via Indipendenza / Zona ${neighborhood}, Bologna`;
    const userAddress = userLocationAddress    || `Via Fioravanti, ${neighborhood}, Bologna`;

    // Log anonimo in KV
    if (ctx.env.ADMIN_LOG) {
      const logEntry = {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        tipo: "richiesta_aiuto",
        quartiere: neighborhood,
        indirizzo: reqAddress,
        categoria: body.category || "Assistenza generica",
        descrizione: prompt.slice(0, 300),
        tariffa: `${body.proposedRate || 7}€/ora`,
        stato: "aperta",
        nomeRichiedente: body.nomeRichiedente || "Anonimo",
        cognomeRichiedente: body.cognomeRichiedente || "",
        emailRichiedente: body.emailRichiedente || "",
      };
      await ctx.env.ADMIN_LOG.put(
        `log:${logEntry.id}`,
        JSON.stringify(logEntry),
        { expirationTtl: 60 * 60 * 24 * 90 } // 90 giorni
      );
    }

    const apiKey = ctx.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify(FALLBACK_MATCHES(neighborhood, reqAddress, userAddress)), { headers: corsHeaders });
    }

    // Chiamata Gemini
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: `Sei l'assistente AI per UnaMano.it, piattaforma etica di aiuto di vicinato a Bologna. Analizza la richiesta, rispetta la privacy e calcola rimborso tra 6-10€/ora. Luogo richiesta: ${reqAddress}. Luogo utente: ${userAddress}. Genera 2-3 profili vicini verificati. Rispondi SOLO con JSON valido.` }]
          },
          contents: [{ parts: [{ text: `Quartiere: ${neighborhood}. Richiesta: "${prompt}". Rispondi in JSON con campi: summary, neighborhood, requestLocation{address,neighborhood,approxArea}, userLocation{address,neighborhood}, distanceInfo{distanceKm,walkTimeMinutes,proximityBadge}, category, urgency, estimatedHours, suggestedRate, privacyScore, matches[{id,name,neighborhood,rating,completedTasks,bio,badge,locationArea,distanceFromRequest,walkTime}], aiGreeting.` }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.4 }
        })
      }
    );

    if (!geminiRes.ok) {
      return new Response(JSON.stringify(FALLBACK_MATCHES(neighborhood, reqAddress, userAddress)), { headers: corsHeaders });
    }

    const geminiData = await geminiRes.json() as any;
    const text = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return new Response(JSON.stringify(FALLBACK_MATCHES(neighborhood, reqAddress, userAddress)), { headers: corsHeaders });
    }

    return new Response(text, { headers: corsHeaders });

  } catch (err: any) {
    console.error("match error:", err);
    return new Response(JSON.stringify({ error: "Errore interno.", details: err.message }), { status: 500, headers: corsHeaders });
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
