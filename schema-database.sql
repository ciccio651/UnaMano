-- ============================================================
--  UnaMano.it – Schema Database Supabase / PostgreSQL
--  Principio: NESSUN ANNUNCIO PUBBLICO
--  Tutti i dati sono riservati e accessibili solo tramite AI
-- ============================================================

-- Abilita l'estensione per UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ────────────────────────────────────────────
-- 1. UTENTI VERIFICATI
-- ────────────────────────────────────────────
CREATE TABLE utenti (
    id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    nome                 VARCHAR(100) NOT NULL,
    cognome_iniziale     CHAR(1)     NOT NULL,           -- Solo iniziale per la privacy (es. "R.")
    quartiere            VARCHAR(100) NOT NULL,          -- es. Bolognina, Saragozza, Murri, Navile
    lat                  DECIMAL(9,6),                   -- Coordinate per calcolo distanza
    lng                  DECIMAL(9,6),
    telefono_hash        VARCHAR(255) NOT NULL,          -- Telefono hashato (bcrypt) – mai in chiaro
    documento_verificato BOOLEAN     DEFAULT FALSE,
    badge_rating         DECIMAL(3,2) DEFAULT 0.00,      -- Media valutazioni (0.00 – 5.00)
    num_recensioni       INT         DEFAULT 0,
    attivo               BOOLEAN     DEFAULT TRUE,
    created_at           TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Indice per ricerche per quartiere
CREATE INDEX idx_utenti_quartiere ON utenti (quartiere);
CREATE INDEX idx_utenti_attivo    ON utenti (attivo);

-- ────────────────────────────────────────────
-- 2. RICHIESTE E DISPONIBILITÀ RISERVATE
--    (mai visibili pubblicamente – solo l'AI le legge)
-- ────────────────────────────────────────────
CREATE TABLE richieste_riservate (
    id                     UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    utente_id              UUID        NOT NULL REFERENCES utenti(id) ON DELETE CASCADE,

    -- Tipo: l'utente cerca aiuto o lo offre
    tipo                   VARCHAR(25) NOT NULL
                               CHECK (tipo IN ('richiesta_aiuto', 'offerta_disponibilita', 'richiesta_alloggio', 'offerta_alloggio')),

    descrizione_testo      TEXT        NOT NULL,
    quartiere              VARCHAR(100) NOT NULL,

    -- Compenso: monetario calmierato o baratto tempo
    tipo_compenso          VARCHAR(30) NOT NULL
                               CHECK (tipo_compenso IN ('euro_calmierato', 'baratto_tempo')),

    -- Tetto etico: massimo 10 €/ora (regola di business applicata anche lato DB)
    prezzo_orario_proposto DECIMAL(5,2)
                               CHECK (prezzo_orario_proposto IS NULL
                                   OR (prezzo_orario_proposto >= 6.00 AND prezzo_orario_proposto <= 10.00)),

    -- Fascia oraria preferita
    disponibilita_giorni   VARCHAR(50),                  -- es. "lun-ven", "weekend"
    disponibilita_ore      VARCHAR(50),                  -- es. "mattina", "pomeriggio"

    stato                  VARCHAR(25) DEFAULT 'in_ricerca'
                               CHECK (stato IN ('in_ricerca', 'abbinato', 'completato', 'annullato')),

    created_at             TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    expires_at             TIMESTAMPTZ DEFAULT (CURRENT_TIMESTAMP + INTERVAL '30 days')
);

-- Indici per le query di matching dell'AI
CREATE INDEX idx_richieste_tipo      ON richieste_riservate (tipo);
CREATE INDEX idx_richieste_quartiere ON richieste_riservate (quartiere);
CREATE INDEX idx_richieste_stato     ON richieste_riservate (stato);
CREATE INDEX idx_richieste_utente    ON richieste_riservate (utente_id);

-- ────────────────────────────────────────────
-- 3. ABBINAMENTI PRIVATI TROVATI DALL'AI
--    (visibili solo agli utenti coinvolti)
-- ────────────────────────────────────────────
CREATE TABLE abbinamenti_ai (
    id                   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    richiesta_a_id       UUID        NOT NULL REFERENCES richieste_riservate(id) ON DELETE CASCADE,
    richiesta_b_id       UUID        NOT NULL REFERENCES richieste_riservate(id) ON DELETE CASCADE,

    -- Punteggio di compatibilità calcolato dall'AI (0–100)
    score_compatibilita  INT         CHECK (score_compatibilita BETWEEN 0 AND 100),

    -- Stato del flusso di conferma bilaterale
    stato_conferma       VARCHAR(30) DEFAULT 'in_attesa_a'
                             CHECK (stato_conferma IN (
                                 'in_attesa_a',           -- In attesa conferma utente A
                                 'in_attesa_b',           -- In attesa conferma utente B
                                 'confermato_entrambi',   -- Entrambi confermati → contatto sbloccato
                                 'rifiutato_a',
                                 'rifiutato_b',
                                 'scaduto'
                             )),

    -- Contatto sbloccato solo dopo doppia conferma
    contatto_sbloccato   BOOLEAN     DEFAULT FALSE,

    created_at           TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    confermato_at        TIMESTAMPTZ,

    -- Vincolo: i due ID non possono essere uguali
    CONSTRAINT no_self_match CHECK (richiesta_a_id <> richiesta_b_id)
);

CREATE INDEX idx_abbinamenti_a ON abbinamenti_ai (richiesta_a_id);
CREATE INDEX idx_abbinamenti_b ON abbinamenti_ai (richiesta_b_id);

-- ────────────────────────────────────────────
-- 4. MESSAGGI CHAT (privati, solo tra utente e AI)
-- ────────────────────────────────────────────
CREATE TABLE messaggi_chat (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    utente_id   UUID        NOT NULL REFERENCES utenti(id) ON DELETE CASCADE,
    mittente    VARCHAR(10) NOT NULL CHECK (mittente IN ('user', 'ai')),
    testo       TEXT        NOT NULL,
    tipo        VARCHAR(20) DEFAULT 'info' CHECK (tipo IN ('info', 'success', 'warning', 'error')),
    created_at  TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_messaggi_utente ON messaggi_chat (utente_id, created_at DESC);

-- ────────────────────────────────────────────
-- 5. RECENSIONI (anonimizzate)
-- ────────────────────────────────────────────
CREATE TABLE recensioni (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    abbinamento_id  UUID        NOT NULL REFERENCES abbinamenti_ai(id) ON DELETE CASCADE,
    recensore_id    UUID        NOT NULL REFERENCES utenti(id),
    recensito_id    UUID        NOT NULL REFERENCES utenti(id),
    voto            INT         NOT NULL CHECK (voto BETWEEN 1 AND 5),
    commento        TEXT,
    created_at      TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT no_self_review CHECK (recensore_id <> recensito_id)
);

-- ────────────────────────────────────────────
-- 6. ROW LEVEL SECURITY (Supabase)
--    Ogni utente vede SOLO i propri dati
-- ────────────────────────────────────────────
ALTER TABLE utenti              ENABLE ROW LEVEL SECURITY;
ALTER TABLE richieste_riservate ENABLE ROW LEVEL SECURITY;
ALTER TABLE abbinamenti_ai      ENABLE ROW LEVEL SECURITY;
ALTER TABLE messaggi_chat       ENABLE ROW LEVEL SECURITY;
ALTER TABLE recensioni          ENABLE ROW LEVEL SECURITY;

-- Policy utenti: l'utente vede solo il proprio profilo
CREATE POLICY "utente_vede_solo_se_stesso"
    ON utenti FOR SELECT
    USING (auth.uid() = id);

-- Policy richieste: l'utente vede solo le proprie
CREATE POLICY "utente_vede_proprie_richieste"
    ON richieste_riservate FOR SELECT
    USING (auth.uid() = utente_id);

CREATE POLICY "utente_inserisce_proprie_richieste"
    ON richieste_riservate FOR INSERT
    WITH CHECK (auth.uid() = utente_id);

-- Policy abbinamenti: visibili solo agli utenti coinvolti
CREATE POLICY "utente_vede_propri_abbinamenti"
    ON abbinamenti_ai FOR SELECT
    USING (
        auth.uid() = (SELECT utente_id FROM richieste_riservate WHERE id = richiesta_a_id)
        OR
        auth.uid() = (SELECT utente_id FROM richieste_riservate WHERE id = richiesta_b_id)
    );

-- Policy messaggi: l'utente vede solo la propria chat
CREATE POLICY "utente_vede_propri_messaggi"
    ON messaggi_chat FOR SELECT
    USING (auth.uid() = utente_id);

-- ────────────────────────────────────────────
-- 7. FUNZIONE: aggiorna badge_rating utente
--    Chiamata automaticamente dopo ogni recensione
-- ────────────────────────────────────────────
CREATE OR REPLACE FUNCTION aggiorna_rating_utente()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE utenti
    SET
        badge_rating   = (SELECT ROUND(AVG(voto)::NUMERIC, 2) FROM recensioni WHERE recensito_id = NEW.recensito_id),
        num_recensioni = (SELECT COUNT(*)                      FROM recensioni WHERE recensito_id = NEW.recensito_id),
        updated_at     = CURRENT_TIMESTAMP
    WHERE id = NEW.recensito_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_aggiorna_rating
    AFTER INSERT ON recensioni
    FOR EACH ROW EXECUTE FUNCTION aggiorna_rating_utente();

-- ────────────────────────────────────────────
-- 8. DATI DEMO (opzionale – rimuovere in produzione)
-- ────────────────────────────────────────────
-- INSERT INTO utenti (nome, cognome_iniziale, quartiere, telefono_hash, documento_verificato, badge_rating, num_recensioni)
-- VALUES
--   ('Marco',  'R.', 'Bolognina', 'hash_placeholder_1', TRUE,  4.80, 12),
--   ('Giulia', 'T.', 'Saragozza', 'hash_placeholder_2', TRUE,  5.00,  7),
--   ('Luca',   'M.', 'Murri',     'hash_placeholder_3', FALSE, 4.50,  3);


-- ────────────────────────────────────────────
-- 9. TABELLA LOG ADMIN (visibile solo all'admin)
--    Raccoglie ogni richiesta, offerta, registrazione e chat
-- ────────────────────────────────────────────
CREATE TABLE admin_log (
    id                      UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp               TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    tipo                    VARCHAR(40) NOT NULL
                                CHECK (tipo IN (
                                    'richiesta_aiuto',
                                    'offerta_disponibilita',
                                    'registrazione_vicino',
                                    'chat_avviata'
                                )),
    -- Dati utente richiedente (SENSIBILI – solo admin)
    nome_richiedente        VARCHAR(100) NOT NULL,
    cognome_richiedente     VARCHAR(100) NOT NULL,
    email_richiedente       VARCHAR(255) NOT NULL,
    quartiere               VARCHAR(100) NOT NULL,
    indirizzo               TEXT        NOT NULL,
    lat_richiedente         DECIMAL(9,6),
    lng_richiedente         DECIMAL(9,6),

    -- Dati vicino abbinato (SENSIBILI – solo admin, nullable)
    nome_vicino             VARCHAR(100),
    cognome_vicino          VARCHAR(100),
    email_vicino            VARCHAR(255),
    quartiere_vicino        VARCHAR(100),
    indirizzo_vicino        TEXT,
    lat_vicino              DECIMAL(9,6),
    lng_vicino              DECIMAL(9,6),
    distanza_km             VARCHAR(20),

    -- Dati richiesta/offerta
    categoria               VARCHAR(100) NOT NULL,
    descrizione             TEXT        NOT NULL,
    tariffa                 VARCHAR(30),
    stato                   VARCHAR(20) DEFAULT 'aperta'
                                CHECK (stato IN ('aperta','abbinata','completata','annullata')),

    -- Metadati
    ip_address              INET,
    user_agent              TEXT,
    note_admin              TEXT,

    created_at              TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Indici per query admin veloci
CREATE INDEX idx_admin_log_tipo      ON admin_log (tipo);
CREATE INDEX idx_admin_log_stato     ON admin_log (stato);
CREATE INDEX idx_admin_log_quartiere ON admin_log (quartiere);
CREATE INDEX idx_admin_log_email     ON admin_log (email_richiedente);
CREATE INDEX idx_admin_log_ts        ON admin_log (timestamp DESC);

-- RLS: solo il service_role (backend) può leggere questa tabella
ALTER TABLE admin_log ENABLE ROW LEVEL SECURITY;

-- Nessun utente autenticato normale può accedere
CREATE POLICY "admin_log_no_public_access"
    ON admin_log FOR ALL
    USING (false);

-- Trigger aggiorna updated_at
CREATE OR REPLACE FUNCTION update_admin_log_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_admin_log_updated_at
    BEFORE UPDATE ON admin_log
    FOR EACH ROW EXECUTE FUNCTION update_admin_log_timestamp();
