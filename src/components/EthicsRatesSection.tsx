import React, { useState } from 'react';
import { ETHICS_IMAGE_URL } from '../data/bolognaData';

export const EthicsRatesSection: React.FC = () => {
  const [taskHours, setTaskHours] = useState<number>(2);
  const [selectedRate, setSelectedRate] = useState<number>(7);
  const totalRefund = taskHours * selectedRate;

  return (
    <section className="px-5 md:px-10 max-w-[1200px] mx-auto py-20">
      <div className="bg-[#006948] rounded-[32px] overflow-hidden flex flex-col lg:flex-row shadow-xl">
        <div className="p-8 md:p-12 lg:p-16 flex-1 flex flex-col justify-center text-white">
          <span className="font-display text-xs font-semibold text-[#85f8c4] mb-3 uppercase tracking-widest">Trasparenza</span>
          <h2 className="font-display text-3xl md:text-4xl font-semibold mb-4 leading-tight">Tariffe Etiche Garantite</h2>
          <p className="font-sans text-base md:text-lg text-white/90 mb-8 max-w-xl leading-relaxed">
            Crediamo in un aiuto accessibile. Per questo abbiamo stabilito un tetto massimo etico per i rimborsi spese, garantendo equità per tutti i cittadini di Bologna.
          </p>
          <div className="flex flex-wrap items-center gap-6 pb-6 border-b border-white/20">
            <div className="text-4xl md:text-5xl font-display font-bold text-white tracking-tight">6-10€</div>
            <div className="font-sans text-sm text-white/80 leading-tight">all'ora<br />massimo consentito</div>
          </div>
          <div className="mt-6 bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20">
            <div className="flex items-center justify-between mb-3">
              <span className="font-display text-xs font-bold uppercase tracking-wider text-[#85f8c4] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base">calculate</span>
                Calcolatore Rimborso Etico
              </span>
              <span className="text-xs text-white/80">Stima istantanea</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-white/80 mb-1 font-medium">Tempo stimato (ore): {taskHours}h</label>
                <input type="range" min="1" max="6" value={taskHours} onChange={(e) => setTaskHours(Number(e.target.value))}
                  className="w-full accent-[#85f8c4] cursor-pointer" />
              </div>
              <div>
                <label className="block text-white/80 mb-1 font-medium">Tariffa oraria etica: {selectedRate}€/h</label>
                <input type="range" min="6" max="10" value={selectedRate} onChange={(e) => setSelectedRate(Number(e.target.value))}
                  className="w-full accent-[#85f8c4] cursor-pointer" />
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="text-xs text-white/90">Rimborso spese totale suggerito:</span>
              <span className="font-display text-lg font-bold text-[#85f8c4]">{totalRefund}€</span>
            </div>
          </div>
        </div>
        <div className="lg:w-2/5 relative min-h-[280px] lg:min-h-full overflow-hidden">
          <img src={ETHICS_IMAGE_URL} alt="Scambio etico di aiuto"
            className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-85 transition-transform duration-1000 hover:scale-105" />
          <div className="absolute inset-0 bg-[#006948]/20 pointer-events-none"></div>
        </div>
      </div>
    </section>
  );
};
