import React, { useState, useEffect, useCallback } from 'react';

interface AdminLogEntry {
  id: string;
  timestamp: string;
  tipo: 'richiesta_aiuto' | 'offerta_disponibilita' | 'registrazione_vicino' | 'chat_avviata';
  nomeRichiedente: string;
  cognomeRichiedente: string;
  emailRichiedente: string;
  quartiere: string;
  indirizzo: string;
  latRichiedente?: number;
  lngRichiedente?: number;
  nomeVicino?: string;
  cognomeVicino?: string;
  emailVicino?: string;
  quartiereVicino?: string;
  indirizzoVicino?: string;
  distanzaKm?: string;
  categoria: string;
  descrizione: string;
  tariffa: string;
  stato: 'aperta' | 'abbinata' | 'completata' | 'annullata';
}

interface AdminStats {
  total: number;
  byTipo: Record<string, number>;
  byStato: Record<string, number>;
  byQuartiere: Record<string, number>;
  byCategoria: Record<string, number>;
}

interface AdminDashboardProps {
  token: string;
  onLogout: () => void;
}

const TIPO_LABELS: Record<string, { label: string; color: string; icon: string }> = {
  richiesta_aiuto:       { label: 'Richiesta Aiuto',   color: 'bg-blue-900/40 text-blue-300 border-blue-700/40',   icon: 'front_hand' },
  offerta_disponibilita: { label: 'Offerta',            color: 'bg-emerald-900/40 text-emerald-300 border-emerald-700/40', icon: 'volunteer_activism' },
  registrazione_vicino:  { label: 'Reg. Vicino',        color: 'bg-purple-900/40 text-purple-300 border-purple-700/40',  icon: 'person_add' },
  chat_avviata:          { label: 'Chat Avviata',        color: 'bg-amber-900/40 text-amber-300 border-amber-700/40',     icon: 'chat' },
};

const STATO_LABELS: Record<string, { label: string; color: string }> = {
  aperta:     { label: 'Aperta',     color: 'bg-sky-900/40 text-sky-300 border-sky-700/40' },
  abbinata:   { label: 'Abbinata',   color: 'bg-amber-900/40 text-amber-300 border-amber-700/40' },
  completata: { label: 'Completata', color: 'bg-emerald-900/40 text-emerald-300 border-emerald-700/40' },
  annullata:  { label: 'Annullata',  color: 'bg-red-900/40 text-red-300 border-red-700/40' },
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ token, onLogout }) => {
  const [entries, setEntries]       = useState<AdminLogEntry[]>([]);
  const [stats, setStats]           = useState<AdminStats | null>(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [search, setSearch]         = useState('');
  const [filterTipo, setFilterTipo] = useState('tutti');
  const [filterStato, setFilterStato] = useState('tutti');
  const [filterQ, setFilterQ]       = useState('tutti');
  const [expanded, setExpanded]     = useState<string | null>(null);
  const [activeTab, setActiveTab]   = useState<'log' | 'stats'>('log');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const headers = { 'x-admin-token': token };

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [logRes, statsRes] = await Promise.all([
        fetch('/api/admin/log', { headers }),
        fetch('/api/admin/stats', { headers }),
      ]);
      if (!logRes.ok) { setError('Token scaduto o non valido.'); onLogout(); return; }
      const logData  = await logRes.json();
      const statsData = await statsRes.json();
      setEntries(logData.entries || []);
      setStats(statsData);
    } catch {
      setError('Errore di connessione al server.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const updateStato = async (id: string, stato: string) => {
    setUpdatingId(id);
    try {
      await fetch(`/api/admin/log/${id}`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ stato }),
      });
      setEntries(prev => prev.map(e => e.id === id ? { ...e, stato: stato as any } : e));
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteEntry = async (id: string) => {
    if (!confirm('Eliminare definitivamente questa entry dal log?')) return;
    await fetch(`/api/admin/log/${id}`, { method: 'DELETE', headers });
    setEntries(prev => prev.filter(e => e.id !== id));
  };

  // Filtri
  const filtered = entries.filter(e => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      e.nomeRichiedente.toLowerCase().includes(q) ||
      e.cognomeRichiedente.toLowerCase().includes(q) ||
      e.emailRichiedente.toLowerCase().includes(q) ||
      e.quartiere.toLowerCase().includes(q) ||
      e.categoria.toLowerCase().includes(q) ||
      e.descrizione.toLowerCase().includes(q) ||
      (e.nomeVicino || '').toLowerCase().includes(q) ||
      (e.emailVicino || '').toLowerCase().includes(q);
    const matchTipo  = filterTipo  === 'tutti' || e.tipo  === filterTipo;
    const matchStato = filterStato === 'tutti' || e.stato === filterStato;
    const matchQ     = filterQ     === 'tutti' || e.quartiere === filterQ;
    return matchSearch && matchTipo && matchStato && matchQ;
  });

  const quartieri = Array.from(new Set(entries.map(e => e.quartiere))).sort();

  const formatDate = (ts: string) =>
    new Date(ts).toLocaleString('it-IT', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' });

  return (
    <div className="min-h-screen bg-[#171d19] text-white font-sans">

      {/* ── TOP BAR ── */}
      <header className="bg-[#2c322e] border-b border-[#3d4a42] px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#006948] flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 32 32" fill="none">
              <path d="M10.5 17C10.5 13.962 12.962 11.5 16 11.5C19.038 11.5 21.5 13.962 21.5 17" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
              <path d="M12.5 20L14.25 18.25L16 20L17.75 18.25L19.5 20" stroke="#85f8c4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <h1 className="font-display text-base font-bold text-white">UnaMano.it — Admin</h1>
            <p className="text-[11px] text-[#6d7a72]">Pannello Amministratore Riservato</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchData} className="flex items-center gap-1.5 bg-[#3d4a42] hover:bg-[#4a5a50] text-white text-xs font-medium px-3 py-2 rounded-lg transition-colors">
            <span className="material-symbols-outlined text-base">refresh</span>
            Aggiorna
          </button>
          <button onClick={onLogout} className="flex items-center gap-1.5 bg-red-900/40 hover:bg-red-900/60 text-red-300 text-xs font-medium px-3 py-2 rounded-lg border border-red-700/40 transition-colors">
            <span className="material-symbols-outlined text-base">logout</span>
            Esci
          </button>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto px-4 md:px-6 py-6">

        {error && (
          <div className="bg-red-900/30 border border-red-700/40 rounded-xl p-4 mb-6 flex items-center gap-2 text-red-300 text-sm">
            <span className="material-symbols-outlined text-xl">error</span>{error}
          </div>
        )}

        {/* ── TAB NAVIGATION ── */}
        <div className="flex gap-2 mb-6">
          {(['log', 'stats'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${activeTab === tab ? 'bg-[#006948] text-white' : 'bg-[#2c322e] text-[#bccac0] hover:bg-[#3d4a42]'}`}>
              {tab === 'log' ? '📋 Log Attività' : '📊 Statistiche'}
            </button>
          ))}
        </div>

        {/* ══════════ TAB: LOG ══════════ */}
        {activeTab === 'log' && (
          <>
            {/* ── FILTRI ── */}
            <div className="bg-[#2c322e] border border-[#3d4a42] rounded-xl p-4 mb-4 flex flex-wrap gap-3 items-center">
              <div className="relative flex-1 min-w-[200px]">
                <span className="material-symbols-outlined absolute left-3 top-2.5 text-[#6d7a72] text-base">search</span>
                <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Cerca per nome, email, quartiere, categoria..."
                  className="w-full bg-[#171d19] border border-[#3d4a42] rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-[#6d7a72] focus:outline-none focus:border-[#006948]" />
              </div>
              <select value={filterTipo} onChange={e => setFilterTipo(e.target.value)}
                className="bg-[#171d19] border border-[#3d4a42] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#006948]">
                <option value="tutti">Tutti i tipi</option>
                <option value="richiesta_aiuto">Richieste Aiuto</option>
                <option value="offerta_disponibilita">Offerte</option>
                <option value="registrazione_vicino">Registrazioni</option>
                <option value="chat_avviata">Chat Avviate</option>
              </select>
              <select value={filterStato} onChange={e => setFilterStato(e.target.value)}
                className="bg-[#171d19] border border-[#3d4a42] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#006948]">
                <option value="tutti">Tutti gli stati</option>
                <option value="aperta">Aperta</option>
                <option value="abbinata">Abbinata</option>
                <option value="completata">Completata</option>
                <option value="annullata">Annullata</option>
              </select>
              <select value={filterQ} onChange={e => setFilterQ(e.target.value)}
                className="bg-[#171d19] border border-[#3d4a42] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#006948]">
                <option value="tutti">Tutti i quartieri</option>
                {quartieri.map(q => <option key={q} value={q}>{q}</option>)}
              </select>
              <span className="text-[#6d7a72] text-xs ml-auto">{filtered.length} / {entries.length} entry</span>
            </div>

            {/* ── TABELLA ── */}
            {loading ? (
              <div className="flex items-center justify-center py-20 gap-3 text-[#6d7a72]">
                <span className="material-symbols-outlined text-2xl animate-spin">sync</span>
                Caricamento dati...
              </div>
            ) : (
              <div className="space-y-2">
                {filtered.length === 0 && (
                  <div className="text-center py-16 text-[#6d7a72]">
                    <span className="material-symbols-outlined text-4xl block mb-2">inbox</span>
                    Nessuna entry trovata con i filtri selezionati.
                  </div>
                )}
                {filtered.map(entry => {
                  const tipo = TIPO_LABELS[entry.tipo] || { label: entry.tipo, color: 'bg-gray-800 text-gray-300 border-gray-600', icon: 'help' };
                  const stato = STATO_LABELS[entry.stato] || { label: entry.stato, color: 'bg-gray-800 text-gray-300' };
                  const isOpen = expanded === entry.id;

                  return (
                    <div key={entry.id} className={`bg-[#2c322e] border rounded-xl overflow-hidden transition-all ${isOpen ? 'border-[#006948]/60' : 'border-[#3d4a42] hover:border-[#4a5a50]'}`}>

                      {/* ── ROW HEADER ── */}
                      <div className="flex items-center gap-3 px-4 py-3 cursor-pointer" onClick={() => setExpanded(isOpen ? null : entry.id)}>
                        {/* Tipo badge */}
                        <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full border flex-shrink-0 ${tipo.color}`}>
                          <span className="material-symbols-outlined text-xs">{tipo.icon}</span>
                          {tipo.label}
                        </span>

                        {/* Data */}
                        <span className="text-[11px] text-[#6d7a72] flex-shrink-0">{formatDate(entry.timestamp)}</span>

                        {/* Richiedente */}
                        <div className="flex-1 min-w-0">
                          <span className="text-sm font-semibold text-white">{entry.nomeRichiedente} {entry.cognomeRichiedente}</span>
                          <span className="text-xs text-[#6d7a72] ml-2">{entry.emailRichiedente}</span>
                        </div>

                        {/* Quartiere */}
                        <span className="text-xs text-[#85f8c4] flex-shrink-0 hidden sm:block">{entry.quartiere}</span>

                        {/* Categoria */}
                        <span className="text-xs text-[#bccac0] flex-shrink-0 hidden md:block max-w-[130px] truncate">{entry.categoria}</span>

                        {/* Stato */}
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full border flex-shrink-0 ${stato.color}`}>{stato.label}</span>

                        {/* Expand icon */}
                        <span className={`material-symbols-outlined text-[#6d7a72] text-base transition-transform ${isOpen ? 'rotate-180' : ''}`}>expand_more</span>
                      </div>

                      {/* ── DETTAGLIO ESPANSO ── */}
                      {isOpen && (
                        <div className="border-t border-[#3d4a42] px-4 py-4 space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                            {/* Richiedente */}
                            <div className="bg-[#171d19] rounded-xl p-4 space-y-2">
                              <h4 className="text-xs font-bold text-[#006948] uppercase tracking-wider flex items-center gap-1.5 mb-3">
                                <span className="material-symbols-outlined text-sm">person</span>
                                Richiedente / Utente
                              </h4>
                              <Row label="Nome" value={`${entry.nomeRichiedente} ${entry.cognomeRichiedente}`} />
                              <Row label="Email" value={entry.emailRichiedente} copyable />
                              <Row label="Quartiere" value={entry.quartiere} />
                              <Row label="Indirizzo" value={entry.indirizzo} />
                              {entry.latRichiedente && <Row label="Coordinate GPS" value={`${entry.latRichiedente}, ${entry.lngRichiedente}`} />}
                            </div>

                            {/* Vicino (se presente) */}
                            {entry.nomeVicino ? (
                              <div className="bg-[#171d19] rounded-xl p-4 space-y-2">
                                <h4 className="text-xs font-bold text-[#9d4300] uppercase tracking-wider flex items-center gap-1.5 mb-3">
                                  <span className="material-symbols-outlined text-sm">handshake</span>
                                  Vicino Abbinato
                                </h4>
                                <Row label="Nome" value={`${entry.nomeVicino} ${entry.cognomeVicino || ''}`} />
                                <Row label="Email" value={entry.emailVicino || '—'} copyable />
                                <Row label="Quartiere" value={entry.quartiereVicino || '—'} />
                                <Row label="Indirizzo" value={entry.indirizzoVicino || '—'} />
                                {entry.distanzaKm && <Row label="Distanza" value={entry.distanzaKm} />}
                              </div>
                            ) : (
                              <div className="bg-[#171d19] rounded-xl p-4 flex items-center justify-center text-[#3d4a42] text-sm">
                                <span className="text-center">
                                  <span className="material-symbols-outlined text-3xl block mb-1 text-[#3d4a42]">person_search</span>
                                  Nessun vicino abbinato ancora
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Descrizione */}
                          <div className="bg-[#171d19] rounded-xl p-4">
                            <h4 className="text-xs font-bold text-[#bccac0] uppercase tracking-wider mb-2">Descrizione Richiesta / Offerta</h4>
                            <p className="text-sm text-[#dee4de] leading-relaxed">"{entry.descrizione}"</p>
                            <div className="flex flex-wrap gap-3 mt-3 text-xs text-[#6d7a72]">
                              <span>Categoria: <strong className="text-white">{entry.categoria}</strong></span>
                              <span>Tariffa: <strong className="text-[#85f8c4]">{entry.tariffa}</strong></span>
                              <span>ID: <strong className="text-[#6d7a72] font-mono">{entry.id}</strong></span>
                            </div>
                          </div>

                          {/* Azioni */}
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs text-[#6d7a72] mr-1">Cambia stato:</span>
                            {(['aperta','abbinata','completata','annullata'] as const).map(s => (
                              <button key={s} onClick={() => updateStato(entry.id, s)} disabled={updatingId === entry.id || entry.stato === s}
                                className={`text-xs px-3 py-1.5 rounded-lg border transition-colors disabled:opacity-40 ${entry.stato === s ? 'bg-[#006948] border-[#006948] text-white' : 'bg-transparent border-[#3d4a42] text-[#bccac0] hover:border-[#6d7a72]'}`}>
                                {STATO_LABELS[s].label}
                              </button>
                            ))}
                            <button onClick={() => deleteEntry(entry.id)}
                              className="ml-auto flex items-center gap-1 text-xs text-red-400 hover:text-red-300 border border-red-800/40 hover:border-red-700/60 px-3 py-1.5 rounded-lg transition-colors">
                              <span className="material-symbols-outlined text-sm">delete</span>
                              Elimina
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ══════════ TAB: STATS ══════════ */}
        {activeTab === 'stats' && stats && (
          <div className="space-y-6">
            {/* KPI */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard label="Totale Entry" value={stats.total} icon="database" color="text-[#85f8c4]" />
              <StatCard label="Richieste" value={stats.byTipo?.richiesta_aiuto || 0} icon="front_hand" color="text-blue-400" />
              <StatCard label="Registrazioni" value={stats.byTipo?.registrazione_vicino || 0} icon="person_add" color="text-purple-400" />
              <StatCard label="Chat Avviate" value={stats.byTipo?.chat_avviata || 0} icon="chat" color="text-amber-400" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Per Stato */}
              <StatTable title="Per Stato" icon="pie_chart" data={stats.byStato} colorFn={k => STATO_LABELS[k]?.color || ''} />
              {/* Per Quartiere */}
              <StatTable title="Per Quartiere" icon="location_on" data={stats.byQuartiere} />
            </div>
            {/* Per Categoria */}
            <StatTable title="Per Categoria" icon="category" data={stats.byCategoria} />
          </div>
        )}
      </div>
    </div>
  );
};

// ── Mini componenti interni ────────────────────────────────────
const Row: React.FC<{ label: string; value: string; copyable?: boolean }> = ({ label, value, copyable }) => (
  <div className="flex items-start justify-between gap-2">
    <span className="text-[11px] text-[#6d7a72] flex-shrink-0 w-28">{label}</span>
    <span className="text-xs text-white text-right break-all flex items-center gap-1">
      {value}
      {copyable && value !== '—' && (
        <button onClick={() => navigator.clipboard.writeText(value)}
          className="text-[#6d7a72] hover:text-white transition-colors flex-shrink-0"
          title="Copia">
          <span className="material-symbols-outlined text-sm">content_copy</span>
        </button>
      )}
    </span>
  </div>
);

const StatCard: React.FC<{ label: string; value: number; icon: string; color: string }> = ({ label, value, icon, color }) => (
  <div className="bg-[#2c322e] border border-[#3d4a42] rounded-xl p-5 flex items-center gap-4">
    <span className={`material-symbols-outlined text-3xl ${color}`}>{icon}</span>
    <div>
      <div className={`font-display text-3xl font-bold ${color}`}>{value}</div>
      <div className="text-xs text-[#6d7a72]">{label}</div>
    </div>
  </div>
);

const StatTable: React.FC<{ title: string; icon: string; data: Record<string, number>; colorFn?: (k: string) => string }> = ({ title, icon, data, colorFn }) => (
  <div className="bg-[#2c322e] border border-[#3d4a42] rounded-xl p-5">
    <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
      <span className="material-symbols-outlined text-[#006948] text-lg">{icon}</span>
      {title}
    </h3>
    <div className="space-y-2">
      {Object.entries(data).sort(([,a],[,b]) => b-a).map(([k, v]) => {
        const total = Object.values(data).reduce((s, n) => s + n, 0);
        const pct = total > 0 ? Math.round((v / total) * 100) : 0;
        return (
          <div key={k}>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-[#bccac0] truncate max-w-[70%]">{k}</span>
              <span className="text-white font-semibold">{v} <span className="text-[#6d7a72]">({pct}%)</span></span>
            </div>
            <div className="h-1.5 bg-[#171d19] rounded-full overflow-hidden">
              <div className="h-full bg-[#006948] rounded-full transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  </div>
);
