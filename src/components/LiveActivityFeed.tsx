import React, { useState, useEffect } from 'react';
import { MOCK_REQUESTS, MOCK_STATS, MockEntry } from '../data/mockRequests';

// Mostra un feed live di attività anonimizzate (senza dati personali)
export const LiveActivityFeed: React.FC = () => {
  const [visibleItems, setVisibleItems] = useState<MockEntry[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Seleziona 6 entry iniziali casuali
  useEffect(() => {
    const shuffled = [...MOCK_REQUESTS].sort(() => Math.random() - 0.5);
    setVisibleItems(shuffled.slice(0, 6));
    setCurrentIndex(6);
  }, []);

  // Ogni 4s aggiunge una nuova entry in cima
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex(prev => {
        const nextIdx = prev % MOCK_REQUESTS.length;
        const newEntry = MOCK_REQUESTS[nextIdx];
        setVisibleItems(current => [newEntry, ...current.slice(0, 5)]);
        return nextIdx + 1;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const categoryIcon: Record<string, string> = {
    'Spesa & Farmacia':           'shopping_cart',
    'Piccola Manutenzione':       'build',
    'Assistenza Digitale':        'devices',
    'Pet Sitting':                'pets',
    'Compagnia & Commissioni':    'volunteer_activism',
    'Piccoli Trasporti':          'local_shipping',
    'Giardinaggio':               'yard',
    'Ripetizioni & Studio':       'menu_book',
    'Alloggio in cambio di Aiuto':'home',
  };

  const categoryColor: Record<string, string> = {
    'Spesa & Farmacia':           'bg-emerald-100 text-emerald-700',
    'Piccola Manutenzione':       'bg-blue-100 text-blue-700',
    'Assistenza Digitale':        'bg-purple-100 text-purple-700',
    'Pet Sitting':                'bg-amber-100 text-amber-700',
    'Compagnia & Commissioni':    'bg-pink-100 text-pink-700',
    'Piccoli Trasporti':          'bg-orange-100 text-orange-700',
    'Giardinaggio':               'bg-lime-100 text-lime-700',
    'Ripetizioni & Studio':       'bg-cyan-100 text-cyan-700',
    'Alloggio in cambio di Aiuto':'bg-rose-100 text-rose-700',
  };

  return (
    <section className="px-5 md:px-10 max-w-[1200px] mx-auto py-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#006948] animate-pulse inline-block"></span>
            <span className="font-display text-xs font-bold text-[#006948] uppercase tracking-widest">Attività in Tempo Reale</span>
          </div>
          <h2 className="font-display text-3xl font-semibold text-[#171d19]">
            Richieste & Disponibilità nel Quartiere
          </h2>
          <p className="font-sans text-sm text-[#3d4a42] mt-1">
            Aggiornato ogni pochi secondi. Tutti i dati sono anonimi e privati.
          </p>
        </div>

        {/* Statistiche */}
        <div className="flex gap-4 flex-wrap">
          <div className="bg-[#eff5ef] border border-[#bccac0]/40 rounded-2xl px-4 py-3 text-center min-w-[100px]">
            <div className="font-display text-2xl font-bold text-[#006948]">{MOCK_STATS.totalRequests}</div>
            <div className="font-sans text-[11px] text-[#3d4a42]">Richieste attive</div>
          </div>
          <div className="bg-[#eff5ef] border border-[#bccac0]/40 rounded-2xl px-4 py-3 text-center min-w-[100px]">
            <div className="font-display text-2xl font-bold text-[#9d4300]">{MOCK_STATS.totalAvailabilities}</div>
            <div className="font-sans text-[11px] text-[#3d4a42]">Disponibilità</div>
          </div>
          <div className="bg-[#eff5ef] border border-[#bccac0]/40 rounded-2xl px-4 py-3 text-center min-w-[100px]">
            <div className="font-display text-2xl font-bold text-[#171d19]">{MOCK_STATS.totalEntries}</div>
            <div className="font-sans text-[11px] text-[#3d4a42]">Totale schede</div>
          </div>
        </div>
      </div>

      {/* Feed cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {visibleItems.map((entry, idx) => (
          <div
            key={`${entry.id}-${idx}`}
            className={`bg-[#f5fbf5]/90 border border-[#bccac0]/30 rounded-2xl p-4 shadow-xs hover:shadow-md transition-all duration-300 ${idx === 0 ? 'ring-1 ring-[#006948]/30' : ''}`}
            style={{ animation: idx === 0 ? 'slideInFade 0.4s ease-out' : undefined }}
          >
            {/* Header card */}
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${categoryColor[entry.categoria] || 'bg-gray-100 text-gray-600'}`}>
                  <span className="material-symbols-outlined text-base">{categoryIcon[entry.categoria] || 'help'}</span>
                </div>
                <div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${entry.tipo === 'richiesta' ? 'bg-[#006948]/10 text-[#006948]' : 'bg-[#9d4300]/10 text-[#9d4300]'}`}>
                    {entry.tipo === 'richiesta' ? '🔍 Cerca' : '🙋 Offre'}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1 flex-shrink-0">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${entry.tariffa === 'Baratto' || entry.tariffa === 'Baratto Tempo' ? 'bg-purple-100 text-purple-700' : 'bg-amber-100 text-amber-800'}`}>
                  {entry.tariffa}
                </span>
                {entry.badge !== 'Nuovo Utente' && (
                  <span className="text-[9px] bg-[#85f8c4] text-[#002114] font-bold px-1.5 py-0.5 rounded-full">✓ Verif.</span>
                )}
              </div>
            </div>

            {/* Testo anonimizzato */}
            <p className="font-sans text-xs text-[#3d4a42] leading-relaxed mb-3 line-clamp-2">
              "{entry.testo}"
            </p>

            {/* Info row */}
            <div className="flex items-center justify-between text-[11px] text-[#6d7a72] mb-2">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-xs text-[#006948]">location_on</span>
                {entry.quartiere} · {entry.distanza}
              </span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">schedule</span>
                {entry.disponibilitaGiorni}
              </span>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1">
              {entry.tags.slice(0, 3).map(tag => (
                <span key={tag} className="text-[10px] bg-[#dee4de] text-[#3d4a42] px-2 py-0.5 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes slideInFade {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
};
