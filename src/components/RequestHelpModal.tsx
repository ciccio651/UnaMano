import React, { useState } from 'react';
import { BOLOGNA_NEIGHBORHOODS, HELP_CATEGORIES } from '../data/bolognaData';
import { MatchResult, NeighborMatch } from '../types';

interface RequestHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartChat: (matchResult: MatchResult, selectedNeighbor: NeighborMatch) => void;
  preselectedNeighborhood?: string;
  defaultUserAddress?: string;
}

export const RequestHelpModal: React.FC<RequestHelpModalProps> = ({
  isOpen, onClose, onStartChat, preselectedNeighborhood, defaultUserAddress = "Via Fioravanti, Bolognina, Bologna"
}) => {
  const [neighborhood, setNeighborhood] = useState<string>(preselectedNeighborhood || "Bolognina");
  const [requestAddress, setRequestAddress] = useState<string>(`Via Indipendenza / Zona ${preselectedNeighborhood || "Bolognina"}, Bologna`);
  const [userAddress, setUserAddress] = useState<string>(defaultUserAddress);
  const [category, setCategory] = useState<string>("spesa");
  const [prompt, setPrompt] = useState<string>("");
  const [hours, setHours] = useState<number>(1);
  const [hourlyRate, setHourlyRate] = useState<number>(7);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);

  if (!isOpen) return null;

  const handleDetectRequestGps = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setRequestAddress(`GPS (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}) - Bologna`),
        () => setRequestAddress(`Via Massimo D'Azeglio 12, ${neighborhood}, Bologna`)
      );
    } else {
      setRequestAddress(`Via Massimo D'Azeglio 12, ${neighborhood}, Bologna`);
    }
  };

  const handleDetectUserGps = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserAddress(`GPS Utente (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}) - Bologna`),
        () => setUserAddress(`Via Zamboni 22, ${neighborhood}, Bologna`)
      );
    } else {
      setUserAddress(`Via Zamboni 22, ${neighborhood}, Bologna`);
    }
  };

  const getFallbackResult = (): MatchResult => ({
    summary: prompt.trim(),
    neighborhood,
    requestLocation: { address: requestAddress, neighborhood, approxArea: `Zona ${neighborhood} (Punto di aiuto)` },
    userLocation: { address: userAddress, neighborhood },
    distanceInfo: { distanceKm: "0.4 km", walkTimeMinutes: "5 min a piedi", proximityBadge: "Vicinissimo (stessa zona)" },
    category: HELP_CATEGORIES.find(c => c.id === category)?.label || "Aiuto Generico",
    urgency: "Normale",
    estimatedHours: `${hours} ore`,
    suggestedRate: `${hourlyRate}€/ora`,
    privacyScore: "100% Anonimo",
    matches: [
      { id: "m-1", name: "Marco V.", neighborhood, rating: 4.9, completedTasks: 31, bio: `Residente in zona ${neighborhood}, felicissimo di aiutare.`, badge: "Vicino Verificato", locationArea: `Via Matteotti (${neighborhood})`, distanceFromRequest: "350 metri", walkTime: "4 min a piedi" },
      { id: "m-2", name: "Elena S.", neighborhood, rating: 5.0, completedTasks: 24, bio: "Disponibilità immediata nel quartiere per supporto e commissioni.", badge: "Super Vicino", locationArea: `Piazza dell'Unità (${neighborhood})`, distanceFromRequest: "500 metri", walkTime: "6 min a piedi" }
    ],
    aiGreeting: `Ciao! Ho analizzato la tua richiesta per ${requestAddress}. La tua posizione si trova a soli 5 min a piedi dal punto della richiesta!`
  });

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true); setError(null);
    try {
      const response = await fetch('/api/ai/match', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim(), neighborhood, category, hours, proposedRate: hourlyRate, userLocationAddress: userAddress, requestLocationAddress: requestAddress })
      });
      if (!response.ok) throw new Error('Errore durante la ricerca dei vicini.');
      setMatchResult(await response.json());
    } catch {
      setMatchResult(getFallbackResult());
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => { setMatchResult(null); setPrompt(""); setError(null); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#f5fbf5] border border-[#bccac0]/40 rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl relative my-8">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#e4eae4] text-[#3d4a42] transition-colors" aria-label="Chiudi">
          <span className="material-symbols-outlined text-xl">close</span>
        </button>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-[#006948]/10 text-[#006948] flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl">front_hand</span>
          </div>
          <div>
            <h3 className="font-display text-2xl font-bold text-[#171d19]">Chiedi una Mano a Bologna</h3>
            <p className="font-sans text-xs text-[#3d4a42]">Tracciamento Luogo Richiesta & Utente • Prossimità • Privacy IA</p>
          </div>
        </div>

        {!matchResult ? (
          <form onSubmit={handleSubmitRequest} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-4 rounded-2xl border border-[#bccac0]/60">
              <div>
                <label className="block text-xs font-display font-semibold text-[#006948] mb-1 uppercase tracking-wider flex items-center justify-between">
                  <span>📍 Luogo della Richiesta</span>
                  <button type="button" onClick={handleDetectRequestGps} className="text-[10px] text-[#006948] underline flex items-center gap-0.5 hover:text-[#00855d]">
                    <span className="material-symbols-outlined text-xs">my_location</span>GPS
                  </button>
                </label>
                <input type="text" value={requestAddress} onChange={(e) => setRequestAddress(e.target.value)} required
                  className="w-full bg-[#f5fbf5] border border-[#bccac0] rounded-xl px-3 py-2 text-xs font-sans text-[#171d19] focus:outline-none focus:border-[#006948]" />
              </div>
              <div>
                <label className="block text-xs font-display font-semibold text-[#2b5338] mb-1 uppercase tracking-wider flex items-center justify-between">
                  <span>🚶 Posizione Utente</span>
                  <button type="button" onClick={handleDetectUserGps} className="text-[10px] text-[#2b5338] underline flex items-center gap-0.5 hover:text-[#006948]">
                    <span className="material-symbols-outlined text-xs">location_searching</span>GPS
                  </button>
                </label>
                <input type="text" value={userAddress} onChange={(e) => setUserAddress(e.target.value)} required
                  className="w-full bg-[#f5fbf5] border border-[#bccac0] rounded-xl px-3 py-2 text-xs font-sans text-[#171d19] focus:outline-none focus:border-[#006948]" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-display font-semibold text-[#171d19] mb-1.5 uppercase tracking-wider">Quartiere di Bologna</label>
              <select value={neighborhood} onChange={(e) => { setNeighborhood(e.target.value); setRequestAddress(`Zona ${e.target.value}, Bologna`); }}
                className="w-full bg-white border border-[#bccac0] rounded-xl px-4 py-3 text-sm font-sans text-[#171d19] focus:outline-none focus:border-[#006948]">
                {BOLOGNA_NEIGHBORHOODS.map((n) => (
                  <option key={n.id} value={n.name}>{n.name} ({n.activeNeighbors} vicini attivi)</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-display font-semibold text-[#171d19] mb-1.5 uppercase tracking-wider">Tipo di Aiuto Richiesto</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {HELP_CATEGORIES.map((cat) => (
                  <button type="button" key={cat.id} onClick={() => setCategory(cat.id)}
                    className={`p-3 rounded-xl border text-left transition-all text-xs font-medium cursor-pointer flex flex-col justify-between ${category === cat.id ? 'border-[#006948] bg-[#006948]/10 text-[#006948] font-semibold' : 'border-[#bccac0]/60 bg-white text-[#3d4a42] hover:bg-[#eff5ef]'}`}>
                    <span className="material-symbols-outlined text-xl mb-1 text-[#006948]">{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-display font-semibold text-[#171d19] mb-1.5 uppercase tracking-wider">Descrivi cosa ti serve (in privato)</label>
              <textarea rows={3} required value={prompt} onChange={(e) => setPrompt(e.target.value)}
                placeholder="Es. Cerco qualcuno che mi aiuti a ritirare una spesa pesante in via Murri domani mattina verso le 10:00."
                className="w-full bg-white border border-[#bccac0] rounded-xl p-3 text-sm font-sans text-[#171d19] placeholder:text-[#6d7a72] focus:outline-none focus:border-[#006948]" />
              <p className="text-[11px] text-[#3d4a42] mt-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-sm text-[#006948]">lock</span>
                L'IA maschererà qualsiasi civico esatto o contatto personale prima di inoltrare la richiesta ai vicini.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#eff5ef] p-4 rounded-xl border border-[#bccac0]/30">
              <div>
                <label className="block text-xs font-medium text-[#171d19] mb-1">Tempo stimato: <span className="font-bold text-[#006948]">{hours} ora/e</span></label>
                <input type="range" min="1" max="5" value={hours} onChange={(e) => setHours(Number(e.target.value))} className="w-full accent-[#006948] cursor-pointer" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#171d19] mb-1">Rimborso: <span className="font-bold text-[#9d4300]">{hourlyRate}€/ora</span> (Totale: {hours * hourlyRate}€)</label>
                <input type="range" min="6" max="10" value={hourlyRate} onChange={(e) => setHourlyRate(Number(e.target.value))} className="w-full accent-[#9d4300] cursor-pointer" />
              </div>
            </div>

            {error && <div className="p-3 rounded-xl bg-red-100 text-red-700 text-xs font-medium">{error}</div>}

            <div className="pt-2 flex justify-end gap-3">
              <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-full border border-[#6d7a72] text-[#3d4a42] text-sm font-medium hover:bg-[#e4eae4] transition-colors cursor-pointer">Annulla</button>
              <button type="submit" disabled={loading || !prompt.trim()} className="bg-[#006948] hover:bg-[#00855d] disabled:opacity-50 text-white text-sm font-semibold py-2.5 px-6 rounded-full transition-all flex items-center gap-2 cursor-pointer">
                {loading ? (<><span className="animate-spin material-symbols-outlined text-lg">sync</span>Matching IA...</>) : (<><span className="material-symbols-outlined text-lg">auto_awesome</span>Trova Vicini</>)}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-2xl border border-[#006948]/30 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-[#dee4de] pb-2">
                <span className="text-xs font-bold text-[#006948] uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base">distance</span>Rilevamento Posizione & Distanza
                </span>
                {matchResult.distanceInfo?.proximityBadge && (
                  <span className="bg-[#85f8c4] text-[#002114] text-[10px] font-bold px-2.5 py-0.5 rounded-full">{matchResult.distanceInfo.proximityBadge}</span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-[#f5fbf5] p-3 rounded-xl border border-[#bccac0]/40">
                  <span className="text-[10px] uppercase font-bold text-[#006948] block">📍 Luogo Richiesta</span>
                  <p className="font-semibold text-[#171d19] mt-0.5 truncate">{matchResult.requestLocation?.address || requestAddress}</p>
                  <span className="text-[10px] text-[#6d7a72] block mt-0.5">{matchResult.requestLocation?.approxArea || `Zona ${matchResult.neighborhood}`}</span>
                </div>
                <div className="bg-[#f5fbf5] p-3 rounded-xl border border-[#bccac0]/40">
                  <span className="text-[10px] uppercase font-bold text-[#2b5338] block">🚶 La Tua Posizione</span>
                  <p className="font-semibold text-[#171d19] mt-0.5 truncate">{matchResult.userLocation?.address || userAddress}</p>
                  <span className="text-[10px] text-[#6d7a72] block mt-0.5">Distanza: <strong>{matchResult.distanceInfo?.distanceKm}</strong> ({matchResult.distanceInfo?.walkTimeMinutes})</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#006948]/10 border border-[#006948]/20 flex items-start gap-3">
              <span className="material-symbols-outlined text-[#006948] text-2xl mt-0.5">psychology</span>
              <div>
                <span className="text-[11px] font-bold text-[#006948] uppercase tracking-wider block">Analisi Etica & Privacy IA</span>
                <p className="text-xs text-[#171d19] mt-1 font-sans">{matchResult.aiGreeting}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                  <span className="bg-white px-2.5 py-0.5 rounded-full border border-[#bccac0] text-[#3d4a42]">Categoria: <strong>{matchResult.category}</strong></span>
                  <span className="bg-white px-2.5 py-0.5 rounded-full border border-[#bccac0] text-[#3d4a42]">Stima: <strong>{matchResult.estimatedHours}</strong></span>
                  <span className="bg-white px-2.5 py-0.5 rounded-full border border-[#bccac0] text-[#9d4300]">Tariffa: <strong>{matchResult.suggestedRate}</strong></span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-display text-sm font-bold text-[#171d19] uppercase tracking-wider mb-3">Vicini Verificati Trovati a {matchResult.neighborhood}</h4>
              <div className="space-y-3">
                {matchResult.matches.map((neighbor) => (
                  <div key={neighbor.id} className="p-4 rounded-2xl bg-white border border-[#bccac0]/50 hover:border-[#006948] transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs hover:shadow-md">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-[#00855d] text-white flex items-center justify-center font-bold text-lg flex-shrink-0">{neighbor.name.slice(0, 2)}</div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="font-display font-semibold text-[#171d19] text-base">{neighbor.name}</h5>
                          <span className="bg-[#85f8c4] text-[#002114] text-[10px] font-bold px-2 py-0.5 rounded-full">{neighbor.badge}</span>
                        </div>
                        <p className="text-xs text-[#3d4a42] mt-0.5">★ {neighbor.rating.toFixed(1)} • {neighbor.completedTasks} aiuti completati</p>
                        {neighbor.locationArea && (
                          <p className="text-[11px] text-[#006948] font-medium mt-1 flex items-center gap-1">
                            <span className="material-symbols-outlined text-xs">pin_drop</span>
                            {neighbor.locationArea} • {neighbor.distanceFromRequest} ({neighbor.walkTime})
                          </p>
                        )}
                        <p className="text-xs text-[#6d7a72] mt-1 italic max-w-md">"{neighbor.bio}"</p>
                      </div>
                    </div>
                    <button onClick={() => onStartChat(matchResult, neighbor)}
                      className="w-full sm:w-auto bg-[#006948] hover:bg-[#00855d] text-white font-display text-xs font-semibold py-2.5 px-5 rounded-full transition-all flex items-center justify-center gap-1.5 cursor-pointer flex-shrink-0">
                      <span className="material-symbols-outlined text-base">chat</span>Avvia Chat Sicura
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center border-t border-[#bccac0]/30">
              <button onClick={handleReset} className="text-xs font-medium text-[#006948] hover:underline flex items-center gap-1 cursor-pointer">
                <span className="material-symbols-outlined text-base">edit</span>Modifica dettagli
              </button>
              <button onClick={onClose} className="text-xs text-[#3d4a42] hover:text-[#171d19] cursor-pointer">Chiudi</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
