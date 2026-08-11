import React from 'react';
import { NeighborhoodInfo } from '../types';

interface NeighborhoodsGridProps {
  neighborhoods: NeighborhoodInfo[];
  onSelectNeighborhood: (neighborhood: NeighborhoodInfo) => void;
  onExploreAll: () => void;
}

export const NeighborhoodsGrid: React.FC<NeighborhoodsGridProps> = ({ neighborhoods, onSelectNeighborhood, onExploreAll }) => {
  const topFeatured = neighborhoods.slice(0, 3);

  return (
    <section className="bg-[#eff5ef]/60 backdrop-blur-sm py-20 border-y border-[#bccac0]/20">
      <div className="px-5 md:px-10 max-w-[1200px] mx-auto">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#171d19] mb-2">Quartieri Attivi</h2>
            <p className="font-sans text-base text-[#3d4a42]">Dove la nostra community sta già collaborando.</p>
          </div>
          <button onClick={onExploreAll} className="hidden md:flex items-center gap-2 text-[#006948] font-display text-sm font-semibold hover:opacity-80 transition-all hover:translate-x-1 cursor-pointer">
            Vedi mappa e tutti i quartieri
            <span className="material-symbols-outlined text-lg">map</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {topFeatured.map((q) => (
            <div key={q.id} onClick={() => onSelectNeighborhood(q)}
              className="bg-[#f5fbf5]/90 backdrop-blur rounded-2xl overflow-hidden border border-[#bccac0]/30 group cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between">
              <div className="h-36 relative bg-[#e4eae4] overflow-hidden">
                <img src={q.imageUrl} alt={q.name} className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-all duration-500 group-hover:scale-110" />
                <span className="absolute top-2.5 right-2.5 bg-[#171d19]/60 backdrop-blur-md text-white text-[11px] font-medium px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#85f8c4] animate-pulse"></span>
                  {q.recentRequestsCount} richieste
                </span>
              </div>
              <div className="p-4">
                <h4 className="font-display text-lg font-semibold text-[#171d19] group-hover:text-[#006948] transition-colors">{q.name}</h4>
                <p className="font-sans text-xs text-[#3d4a42] mt-1.5 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#006948] inline-block animate-pulse"></span>
                  <span className="font-medium text-[#171d19]">{q.activeNeighbors}</span> vicini attivi
                </p>
              </div>
            </div>
          ))}

          <div onClick={onExploreAll}
            className="bg-[#f5fbf5]/90 backdrop-blur rounded-2xl border border-[#bccac0]/30 flex flex-col items-center justify-center p-6 text-center hover:bg-[#e9efe9] transition-all duration-300 cursor-pointer hover:-translate-y-1.5 hover:shadow-lg group min-h-[200px]">
            <div className="w-12 h-12 rounded-full bg-[#e4eae4] flex items-center justify-center text-[#3d4a42] mb-3 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-90">
              <span className="material-symbols-outlined text-2xl">add</span>
            </div>
            <h4 className="font-display text-lg font-semibold text-[#171d19]">Esplora tutti</h4>
            <p className="font-sans text-xs text-[#3d4a42] mt-1 font-medium">9 quartieri coperti a Bologna</p>
          </div>
        </div>

        <div className="mt-8 flex md:hidden justify-center">
          <button onClick={onExploreAll} className="flex items-center gap-2 text-[#006948] font-display text-sm font-semibold py-2 px-4 rounded-full bg-[#006948]/10">
            Vedi mappa <span className="material-symbols-outlined text-base">map</span>
          </button>
        </div>
      </div>
    </section>
  );
};
