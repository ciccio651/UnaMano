import React, { useState } from 'react';
import { BOLOGNA_NEIGHBORHOODS } from '../data/bolognaData';

interface NeighborhoodExplorerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectNeighborhoodToRequest: (neighborhoodName: string) => void;
}

export const NeighborhoodExplorerModal: React.FC<NeighborhoodExplorerModalProps> = ({ isOpen, onClose, onSelectNeighborhoodToRequest }) => {
  const [searchTerm, setSearchTerm] = useState('');
  if (!isOpen) return null;

  const filtered = BOLOGNA_NEIGHBORHOODS.filter(n =>
    n.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    n.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#f5fbf5] border border-[#bccac0]/40 rounded-3xl max-w-4xl w-full p-6 md:p-8 shadow-2xl relative my-8 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between pb-4 border-b border-[#bccac0]/30">
          <div>
            <h3 className="font-display text-2xl font-bold text-[#171d19] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#006948]">map</span>
              Quartieri Attivi a Bologna
            </h3>
            <p className="font-sans text-xs text-[#3d4a42]">Esplora la rete di vicinato attiva nei vari quartieri bolognesi</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-[#e4eae4] text-[#3d4a42]">
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        <div className="my-4">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3.5 top-3 text-[#6d7a72]">search</span>
            <input type="text" placeholder="Cerca quartiere..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white border border-[#bccac0] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#171d19] focus:outline-none focus:border-[#006948]" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-1 space-y-4 my-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((q) => (
              <div key={q.id} className="bg-white rounded-2xl border border-[#bccac0]/40 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
                <div className="h-32 relative bg-[#e4eae4]">
                  <img src={q.imageUrl} alt={q.name} className="w-full h-full object-cover" />
                  <div className="absolute top-2 right-2 bg-black/60 text-white text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur-md">
                    {q.activeNeighbors} vicini attivi
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-display font-semibold text-lg text-[#171d19]">{q.name}</h4>
                    <p className="font-sans text-xs text-[#3d4a42] mt-1 line-clamp-2">{q.description}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {q.popularCategories.map((cat, idx) => (
                        <span key={idx} className="bg-[#eff5ef] text-[#006948] text-[10px] font-medium px-2 py-0.5 rounded-full">{cat}</span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#bccac0]/20 flex items-center justify-between">
                    <span className="text-[11px] text-[#6d7a72]">{q.recentRequestsCount} richieste attive</span>
                    <button onClick={() => { onClose(); onSelectNeighborhoodToRequest(q.name); }}
                      className="bg-[#006948] hover:bg-[#00855d] text-white text-xs font-semibold py-1.5 px-4 rounded-full transition-all cursor-pointer">
                      Chiedi a {q.name}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-[#bccac0]/30 flex justify-between items-center text-xs text-[#3d4a42]">
          <span>Non trovi la tua zona? Nuovi quartieri vengono aggiunti ogni mese!</span>
          <button onClick={onClose} className="text-[#006948] font-bold hover:underline">Chiudi</button>
        </div>
      </div>
    </div>
  );
};
