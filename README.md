# 🤝 UnaMano.it — Piattaforma di Aiuto di Vicinato

**UnaMano.it** è una piattaforma digitale nata a Bologna che reinventa l'aiuto di quartiere integrando l'intelligenza artificiale per facilitare lo scambio di favori e servizi in modo sicuro, anonimo ed etico.

---

## 🚀 Come Funziona

A differenza dei classici siti di annunci, non esistono bacheche pubbliche o profili navigabili:

1. **Chat con l'AI:** L'utente descrive cosa serve o cosa offre all'*Assistente AI di Quartiere*.

2. **Matching Anonimo:** L'AI analizza la richiesta ed effettua l'abbinamento in background nel raggio di prossimità.

3. **Contatto Sicuro:** I dati personali si sbloccano solo dopo la conferma d'interesse di entrambe le parti.

---

## 🛠️ Servizi & Funzionalità

* **Supporto Quotidiano:** Spesa, ritiro farmaci, piccole manutenzioni, supporto digitale, babysitting, pet sitting, ripetizioni, trasporti e compagnia.

* **Baratto Tempo:** Possibilità di scambiare competenze senza transazioni monetarie.

* **Tetto Etico (10€/h max):** Regola applicata automaticamente dall'AI per prevenire speculazioni e garantire l'accessibilità.

* **Fiducia & Sicurezza:** Identità verificate tramite documento e sistema di recensioni reciproche post-servizio.

---

## 🎯 Mission

Partita da Bologna come laboratorio urbano, UnaMano.it è un modello scalabile ideato non come marketplace commerciale, ma come strumento tecnologico per ripristinare il valore sociale e la solidarietà della vita di quartiere.

---

## 🧱 Stack Tecnico

| Layer | Tecnologia |
|---|---|
| Frontend | React 19 + TypeScript + Tailwind CSS v3 |
| AI | Google Gemini 2.0 Flash |
| Backend (dev) | Node.js + Express + tsx |
| Backend (prod) | Cloudflare Pages Functions |
| Storage admin | Cloudflare KV |
| Font & Icone | Geist + Inter + Material Symbols |
| Deploy | Cloudflare Pages |

---

## 📁 Struttura del Progetto

```
UnaMano.it/
├── src/
│   ├── components/       # Tutti i componenti React
│   ├── pages/            # AdminDashboard
│   ├── data/             # Dati quartieri, categorie, mock
│   └── types.ts          # Tipi TypeScript
├── functions/
│   └── api/
│       ├── ai/           # match.ts, chat.ts
│       └── admin/        # login.ts, log.ts, stats.ts
├── public/               # Asset statici
├── server.ts             # Server Express per sviluppo locale
├── wrangler.toml         # Config Cloudflare Pages
└── schema-database.sql   # Schema Supabase/PostgreSQL
```

---

## ⚙️ Sviluppo Locale

```bash
# Installa dipendenze
npm install

# Avvia server di sviluppo (Express + Vite)
npm run dev
# → http://localhost:3000

# Pannello admin
# → http://localhost:3000/admin
# Token: unamano-admin-2026
```

---

## 🚀 Deploy su Cloudflare Pages

```bash
# 1. Login Cloudflare
npx wrangler login

# 2. Crea KV namespace per il log admin
npm run kv:create
# → Copia gli ID restituiti in wrangler.toml

# 3. Imposta i segreti
npx wrangler pages secret put GEMINI_API_KEY
npx wrangler pages secret put ADMIN_SECRET

# 4. Build e deploy
npm run cf:deploy
# → https://unamano-it.pages.dev
```

---

## 🔐 Variabili d'Ambiente

Copia `.env.example` in `.env` e compila:

```env
GEMINI_API_KEY=your_gemini_api_key
ADMIN_SECRET=your_secret_token
APP_URL=https://unamano.it
```

---

## 🗄️ Database (Supabase/PostgreSQL)

Lo schema completo è in `schema-database.sql` e include:

- `utenti` — profili verificati con RLS
- `richieste_riservate` — mai pubbliche, solo AI le legge
- `abbinamenti_ai` — contatto sbloccato solo dopo doppia conferma
- `messaggi_chat` — log chat privata
- `recensioni` — valutazioni post-servizio
- `admin_log` — archivio completo visibile solo all'admin

---

© 2026 UnaMano.it — Bologna. Tutti i diritti riservati.
