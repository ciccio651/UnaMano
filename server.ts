import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;
app.use(express.json());

let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) console.warn("GEMINI_API_KEY not defined. AI features will use fallback responses.");
    aiClient = new GoogleGenAI({ apiKey: apiKey || "dummy-key", httpOptions: { headers: { "User-Agent": "aistudio-build" } } });
  }
  return aiClient;
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "UnaMano.it Bologna" });
});

app.post("/api/ai/match", async (req, res) => {
  try {
    const { prompt, neighborhood, userLocationAddress, requestLocationAddress } = req.body;
    if (!prompt || typeof prompt !== "string") return res.status(400).json({ error: "Descrizione richiesta mancante." });

    const reqAddress = requestLocationAddress || `Via Indipendenza / Zona ${neighborhood || "Bolognina"}, Bologna`;
    const userAddress = userLocationAddress || `Via Fioravanti, ${neighborhood || "Bolognina"}, Bologna`;

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        summary: prompt.trim(), neighborhood: neighborhood || "Bolognina",
        requestLocation: { address: reqAddress, neighborhood: neighborhood || "Bolognina", approxArea: `Zona ${neighborhood || "Bolognina"} (raggio 300m)` },
        userLocation: { address: userAddress, neighborhood: neighborhood || "Bolognina" },
        distanceInfo: { distanceKm: "0.4 km", walkTimeMinutes: "5 min a piedi", proximityBadge: "Molto vicino (stesso quartiere)" },
        category: "Assistenza di vicinato", urgency: "Normale", estimatedHours: "1-2 ore", suggestedRate: "7-8€/ora", privacyScore: "100% Privato",
        matches: [
          { id: "m-1", name: "Marco V.", neighborhood: neighborhood || "Bolognina", rating: 4.9, completedTasks: 28, bio: "Residente da 8 anni, disponibile per piccoli lavori e trasporti.", badge: "Vicino Verificato", locationArea: `Via Matteotti (${neighborhood || "Bolognina"})`, distanceFromRequest: "350 metri", walkTime: "4 min a piedi" },
          { id: "m-2", name: "Elena S.", neighborhood: neighborhood || "Bolognina", rating: 5.0, completedTasks: 42, bio: "Studentessa, felice di aiutare con spesa, animali e commissioni.", badge: "Super Vicino", locationArea: `Piazza dell'Unità (${neighborhood || "Bolognina"})`, distanceFromRequest: "500 metri", walkTime: "6 min a piedi" }
        ],
        aiGreeting: `Ciao! Ho analizzato la tua richiesta per ${reqAddress}. La tua posizione (${userAddress}) si trova a soli 5 min a piedi dal luogo della richiesta. Ho trovato 2 vicini verificati!`
      });
    }

    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analizza questa richiesta per '${neighborhood || "Bologna"}': Luogo Richiesta: "${reqAddress}", Luogo Utente: "${userAddress}", Testo: "${prompt}".`,
      config: {
        systemInstruction: `Sei l'assistente AI per UnaMano.it, piattaforma etica di aiuto di vicinato a Bologna. Analizza la richiesta, rispetta la privacy assoluta e calcola rimborso tra 6-10€/ora. Genera 2-3 profili vicini verificati compatibili.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            neighborhood: { type: Type.STRING },
            requestLocation: { type: Type.OBJECT, properties: { address: { type: Type.STRING }, neighborhood: { type: Type.STRING }, approxArea: { type: Type.STRING } }, required: ["address","neighborhood","approxArea"] },
            userLocation: { type: Type.OBJECT, properties: { address: { type: Type.STRING }, neighborhood: { type: Type.STRING } }, required: ["address","neighborhood"] },
            distanceInfo: { type: Type.OBJECT, properties: { distanceKm: { type: Type.STRING }, walkTimeMinutes: { type: Type.STRING }, proximityBadge: { type: Type.STRING } }, required: ["distanceKm","walkTimeMinutes","proximityBadge"] },
            category: { type: Type.STRING }, urgency: { type: Type.STRING }, estimatedHours: { type: Type.STRING }, suggestedRate: { type: Type.STRING }, privacyScore: { type: Type.STRING },
            matches: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { id: { type: Type.STRING }, name: { type: Type.STRING }, neighborhood: { type: Type.STRING }, rating: { type: Type.NUMBER }, completedTasks: { type: Type.INTEGER }, bio: { type: Type.STRING }, badge: { type: Type.STRING }, locationArea: { type: Type.STRING }, distanceFromRequest: { type: Type.STRING }, walkTime: { type: Type.STRING } }, required: ["id","name","neighborhood","rating","completedTasks","bio","badge","locationArea","distanceFromRequest","walkTime"] } },
            aiGreeting: { type: Type.STRING }
          },
          required: ["summary","neighborhood","requestLocation","userLocation","distanceInfo","category","urgency","estimatedHours","suggestedRate","privacyScore","matches","aiGreeting"]
        }
      }
    });
    if (response.text) return res.json(JSON.parse(response.text.trim()));
    throw new Error("Risposta vuota dal modello AI.");
  } catch (error: any) {
    console.error("Errore /api/ai/match:", error);
    res.status(500).json({ error: "Errore durante l'analisi.", details: error.message });
  }
});

app.post("/api/ai/chat", async (req, res) => {
  try {
    const { messages, taskContext, neighborName } = req.body;
    if (!messages || !Array.isArray(messages)) return res.status(400).json({ error: "Messaggi non validi." });

    if (!process.env.GEMINI_API_KEY) {
      const lastMsg = messages[messages.length - 1]?.text || "";
      return res.json({ reply: `Ho letto il tuo messaggio: "${lastMsg.slice(0, 50)}...". Posso aiutarti volentieri! Ci accordiamo per l'orario e il rimborso di 7€/ora.` });
    }

    const ai = getAI();
    const chatHistory = messages.map((m: any) => ({ role: m.sender === "user" ? "user" : "model", parts: [{ text: m.text }] }));
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: chatHistory,
      config: {
        systemInstruction: `Sei ${neighborName || "Marco V."}, un vicino verificato della community UnaMano.it a Bologna. Chat 100% privata. Contesto: ${JSON.stringify(taskContext || {})}. Sii cordiale, etico (max 10€/ora). Non rivelare indirizzi esatti fino alla conferma. Rispondi in italiano in modo conciso e caloroso.`,
        temperature: 0.7
      }
    });
    return res.json({ reply: response.text || "Perfetto, restiamo d'accordo così! Quando vuoi possiamo confermare." });
  } catch (error: any) {
    console.error("Errore /api/ai/chat:", error);
    res.status(500).json({ error: "Errore durante l'invio del messaggio.", details: error.message });
  }
});

// ─────────────────────────────────────────────────────────────
//  IN-MEMORY STORE (sostituire con Supabase/Postgres in prod)
//  Accumula tutte le richieste/offerte inviate tramite l'app
// ─────────────────────────────────────────────────────────────
interface AdminLogEntry {
  id: string;
  timestamp: string;
  tipo: 'richiesta_aiuto' | 'offerta_disponibilita' | 'registrazione_vicino' | 'chat_avviata';
  // Dati utente richiedente
  nomeRichiedente: string;
  cognomeRichiedente: string;
  emailRichiedente: string;
  quartiere: string;
  indirizzo: string;
  // Dati vicino (se presente)
  nomeVicino?: string;
  cognomeVicino?: string;
  emailVicino?: string;
  quartiereVicino?: string;
  indirizzoVicino?: string;
  // Dati richiesta
  categoria: string;
  descrizione: string;
  tariffa: string;
  stato: 'aperta' | 'abbinata' | 'completata' | 'annullata';
  // Geo
  latRichiedente?: number;
  lngRichiedente?: number;
  latVicino?: number;
  lngVicino?: number;
  distanzaKm?: string;
}

const adminLog: AdminLogEntry[] = [];
let adminLogIdCounter = 1;

// Seed con dati mock realistici per demo
const SEED_DATA: AdminLogEntry[] = [
  { id:'log001', timestamp:'2026-08-10T09:15:00Z', tipo:'richiesta_aiuto', nomeRichiedente:'Anna', cognomeRichiedente:'Marchetti', emailRichiedente:'anna.marchetti@email.it', quartiere:'Bolognina', indirizzo:'Via Matteotti 14, Bologna', nomeVicino:'Lorenzo', cognomeVicino:'Bianchi', emailVicino:'lorenzo.bianchi@email.it', quartiereVicino:'Bolognina', indirizzoVicino:'Via Fioravanti 8, Bologna', categoria:'Spesa & Farmacia', descrizione:'Cerco qualcuno che mi faccia la spesa al Conad di Via Lame, difficoltà deambulazione, terzo piano senza ascensore.', tariffa:'7 €/ora', stato:'abbinata', distanzaKm:'0.3 km' },
  { id:'log002', timestamp:'2026-08-10T10:32:00Z', tipo:'registrazione_vicino', nomeRichiedente:'Lorenzo', cognomeRichiedente:'Bianchi', emailRichiedente:'lorenzo.bianchi@email.it', quartiere:'Bolognina', indirizzo:'Via Fioravanti 8, Bologna', categoria:'Spesa & Farmacia', descrizione:'Studente universitario disponibile per spesa e farmaci per anziani, mattine libere.', tariffa:'6 €/ora', stato:'aperta' },
  { id:'log003', timestamp:'2026-08-10T11:05:00Z', tipo:'richiesta_aiuto', nomeRichiedente:'Rosa', cognomeRichiedente:'Conti', emailRichiedente:'rosa.conti@gmail.com', quartiere:'Saragozza', indirizzo:'Via Saragozza 45, Bologna', categoria:'Spesa & Farmacia', descrizione:'Ritiro ricetta e farmaci in farmacia Via Toscana entro giovedì. Allettata temporaneamente.', tariffa:'8 €/ora', stato:'aperta', distanzaKm:'0.5 km' },
  { id:'log004', timestamp:'2026-08-10T12:20:00Z', tipo:'richiesta_aiuto', nomeRichiedente:'Bruno', cognomeRichiedente:'Antonelli', emailRichiedente:'b.antonelli@libero.it', quartiere:'Bolognina', indirizzo:'Via Ferrarese 90, Bologna', nomeVicino:'Davide', cognomeVicino:'Martini', emailVicino:'davide.m@email.it', quartiereVicino:'Bolognina', indirizzoVicino:'Via Matteotti 66, Bologna', categoria:'Piccola Manutenzione', descrizione:'Montaggio 4 mensole IKEA KALLAX nel soggiorno. Materiale disponibile.', tariffa:'9 €/ora', stato:'abbinata', distanzaKm:'0.4 km' },
  { id:'log005', timestamp:'2026-08-10T14:00:00Z', tipo:'chat_avviata', nomeRichiedente:'Emilio', cognomeRichiedente:'Grassi', emailRichiedente:'emilio.g@email.it', quartiere:'Murri', indirizzo:'Viale Ercolani 22, Bologna', nomeVicino:'Alice', cognomeVicino:'Paoli', emailVicino:'alice.paoli@email.it', quartiereVicino:'Murri', indirizzoVicino:'Via Castiglione 12, Bologna', categoria:'Pet Sitting', descrizione:'Labrador 5 anni, due passeggiate al giorno 15-22 agosto.', tariffa:'7 €/ora', stato:'abbinata', distanzaKm:'0.6 km' },
  { id:'log006', timestamp:'2026-08-10T15:45:00Z', tipo:'richiesta_aiuto', nomeRichiedente:'Aldo', cognomeRichiedente:'Venturi', emailRichiedente:'aldo.venturi75@gmail.com', quartiere:'Bolognina', indirizzo:'Via Matteotti 88, Bologna', categoria:'Assistenza Digitale', descrizione:'Attivazione SPID, ho 75 anni e non riesco con lo smartphone.', tariffa:'7 €/ora', stato:'aperta' },
  { id:'log007', timestamp:'2026-08-10T16:10:00Z', tipo:'registrazione_vicino', nomeRichiedente:'Marco', cognomeRichiedente:'Rossi', emailRichiedente:'marco.rossi@unibo.it', quartiere:'Bolognina', indirizzo:'Via Matteotti 2, Bologna', categoria:'Spesa & Farmacia, Piccola Manutenzione', descrizione:'Disponibile per lavoretti, spesa, trasporti. Residente da 8 anni.', tariffa:'8 €/ora', stato:'aperta' },
  { id:'log008', timestamp:'2026-08-10T17:30:00Z', tipo:'richiesta_aiuto', nomeRichiedente:'Sabrina', cognomeRichiedente:'Monti', emailRichiedente:'s.monti@email.it', quartiere:'Saragozza', indirizzo:'Via Saragozza 90, Bologna', nomeVicino:'Francesco', cognomeVicino:'Bellini', emailVicino:'f.bellini@unibo.it', quartiereVicino:'Saragozza', indirizzoVicino:'Via del Pratello 40, Bologna', categoria:'Ripetizioni & Studio', descrizione:'Figlio 14 anni in difficoltà con matematica e fisica al liceo scientifico.', tariffa:'9 €/ora', stato:'abbinata', distanzaKm:'0.7 km' },
  { id:'log009', timestamp:'2026-08-11T08:00:00Z', tipo:'richiesta_aiuto', nomeRichiedente:'Ivano', cognomeRichiedente:'Mazzoni', emailRichiedente:'ivano.m@email.it', quartiere:'Bolognina', indirizzo:'Via Matteotti 55, Bologna', categoria:'Piccoli Trasporti', descrizione:'Spostare divano 3 posti dal secondo al quarto piano, sabato pomeriggio.', tariffa:'9 €/ora', stato:'aperta' },
  { id:'log010', timestamp:'2026-08-11T09:30:00Z', tipo:'richiesta_aiuto', nomeRichiedente:'Camilla', cognomeRichiedente:'Vitali', emailRichiedente:'camilla.vitali@gmail.com', quartiere:'Murri', indirizzo:'Via Murri 34, Bologna', nomeVicino:'Alice', cognomeVicino:'Paoli', emailVicino:'alice.paoli@email.it', quartiereVicino:'Murri', indirizzoVicino:'Via Castiglione 12, Bologna', categoria:'Pet Sitting', descrizione:'Dog-sitter labrador 5 anni dal 15 al 22 agosto, due passeggiate al giorno.', tariffa:'7 €/ora', stato:'completata', distanzaKm:'0.5 km' },
  { id:'log011', timestamp:'2026-08-11T10:15:00Z', tipo:'registrazione_vicino', nomeRichiedente:'Elena', cognomeRichiedente:'Salvi', emailRichiedente:'elena.salvi@email.it', quartiere:'Bolognina', indirizzo:'Piazza dell\'Unità 7, Bologna', categoria:'Spesa & Farmacia, Pet Sitting', descrizione:'Studentessa magistrale, aiuto spesa, animali e commissioni ogni giorno 15-19.', tariffa:'6 €/ora', stato:'aperta' },
  { id:'log012', timestamp:'2026-08-11T11:00:00Z', tipo:'richiesta_aiuto', nomeRichiedente:'Anita', cognomeRichiedente:'Colombo', emailRichiedente:'anita.c@email.it', quartiere:'Murri', indirizzo:'Giardini Margherita 8, Bologna', nomeVicino:'Gerardo', cognomeVicino:'Ferretti', emailVicino:'gerardo.f@email.it', quartiereVicino:'Murri', indirizzoVicino:'Via Murri 22, Bologna', categoria:'Giardinaggio', descrizione:'Giardino 80 mq incolto, potature e aiuole. Attrezzi disponibili, sabato mattina.', tariffa:'7 €/ora', stato:'abbinata', distanzaKm:'0.4 km' },
];
SEED_DATA.forEach(e => adminLog.push(e));

// ── Middleware autenticazione admin ──────────────────────────
const ADMIN_TOKEN = process.env.ADMIN_SECRET || "unamano-admin-2026";

function requireAdmin(req: any, res: any, next: any) {
  const auth = req.headers['x-admin-token'] || req.query.token;
  if (auth !== ADMIN_TOKEN) {
    return res.status(401).json({ error: 'Non autorizzato. Token admin non valido.' });
  }
  next();
}

// ── Endpoint: verifica token admin ───────────────────────────
app.post("/api/admin/login", (req, res) => {
  const { token } = req.body;
  if (token === ADMIN_TOKEN) {
    res.json({ success: true, message: 'Accesso admin autorizzato.' });
  } else {
    res.status(401).json({ success: false, message: 'Token non valido.' });
  }
});

// ── Endpoint: lista completa log (solo admin) ─────────────────
app.get("/api/admin/log", requireAdmin, (_req, res) => {
  const sorted = [...adminLog].sort((a, b) =>
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  res.json({ total: sorted.length, entries: sorted });
});

// ── Endpoint: statistiche aggregate (solo admin) ──────────────
app.get("/api/admin/stats", requireAdmin, (_req, res) => {
  const byTipo = adminLog.reduce((acc, e) => {
    acc[e.tipo] = (acc[e.tipo] || 0) + 1; return acc;
  }, {} as Record<string, number>);

  const byStato = adminLog.reduce((acc, e) => {
    acc[e.stato] = (acc[e.stato] || 0) + 1; return acc;
  }, {} as Record<string, number>);

  const byQuartiere = adminLog.reduce((acc, e) => {
    acc[e.quartiere] = (acc[e.quartiere] || 0) + 1; return acc;
  }, {} as Record<string, number>);

  const byCategoria = adminLog.reduce((acc, e) => {
    acc[e.categoria] = (acc[e.categoria] || 0) + 1; return acc;
  }, {} as Record<string, number>);

  res.json({ total: adminLog.length, byTipo, byStato, byQuartiere, byCategoria });
});

// ── Endpoint: aggiungi entry log (chiamato da /api/ai/match) ──
app.post("/api/admin/log", (req, res) => {
  const entry: AdminLogEntry = {
    id: `log${String(adminLogIdCounter++).padStart(3,'0')}`,
    timestamp: new Date().toISOString(),
    stato: 'aperta',
    ...req.body,
  };
  adminLog.push(entry);
  res.json({ success: true, id: entry.id });
});

// ── Endpoint: aggiorna stato entry ───────────────────────────
app.patch("/api/admin/log/:id", requireAdmin, (req, res) => {
  const entry = adminLog.find(e => e.id === req.params.id);
  if (!entry) return res.status(404).json({ error: 'Entry non trovata.' });
  Object.assign(entry, req.body);
  res.json({ success: true, entry });
});

// ── Endpoint: elimina entry ───────────────────────────────────
app.delete("/api/admin/log/:id", requireAdmin, (req, res) => {
  const idx = adminLog.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Entry non trovata.' });
  adminLog.splice(idx, 1);
  res.json({ success: true });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Tutte le route (incluso /admin) servono l'SPA index.html
    app.get("*", (_req, res) => res.sendFile(path.join(distPath, "index.html")));
  }
  app.listen(PORT, "0.0.0.0", () => console.log(`UnaMano.it server running on http://0.0.0.0:${PORT}`));
}

startServer();
