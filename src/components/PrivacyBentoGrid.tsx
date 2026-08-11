import React from 'react';

export const PrivacyBentoGrid: React.FC = () => {
  return (
    <section className="bg-[#eff5ef]/60 backdrop-blur-sm py-20 border-y border-[#bccac0]/20">
      <div className="px-5 md:px-10 max-w-[1200px] mx-auto space-y-12">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="font-display text-3xl font-semibold text-[#171d19]">Come garantiamo la tua privacy</h2>
          <p className="font-sans text-base text-[#3d4a42]">Un approccio etico e tecnologico per un vicinato sicuro.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#f5fbf5]/90 backdrop-blur rounded-[24px] p-6 border border-[#bccac0]/30 shadow-xs hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[260px] group">
            <div className="w-12 h-12 bg-[#00855d]/15 rounded-full flex items-center justify-center text-[#006948] mb-6 transition-transform group-hover:scale-110">
              <span className="material-symbols-outlined text-[26px]">lock</span>
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-[#171d19] mb-2">Nessuna Bacheca Pubblica</h3>
              <p className="font-sans text-sm text-[#3d4a42] leading-relaxed">Le tue richieste sono invisibili all'esterno. Non esistono elenchi pubblici o profili navigabili da sconosciuti.</p>
            </div>
          </div>
          <div className="bg-[#f5fbf5]/90 backdrop-blur rounded-[24px] p-6 border border-[#bccac0]/30 shadow-xs hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[260px] group">
            <div className="w-12 h-12 bg-[#fd761a]/15 rounded-full flex items-center justify-center text-[#9d4300] mb-6 transition-transform group-hover:scale-110">
              <span className="material-symbols-outlined text-[26px]">smart_toy</span>
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-[#171d19] mb-2">AI Matching Intelligente</h3>
              <p className="font-sans text-sm text-[#3d4a42] leading-relaxed">Il nostro sistema analizza la tua richiesta privata e contatta solo i vicini con le competenze giuste e verificati.</p>
            </div>
          </div>
          <div className="bg-[#f5fbf5]/90 backdrop-blur rounded-[24px] p-6 border border-[#bccac0]/30 shadow-xs hover:shadow-lg transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[260px] group">
            <div className="w-12 h-12 bg-[#ba5551]/15 rounded-full flex items-center justify-center text-[#9b3e3b] mb-6 transition-transform group-hover:scale-110">
              <span className="material-symbols-outlined text-[26px]">shield_person</span>
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-[#171d19] mb-2">Dati Sensibili Protetti</h3>
              <p className="font-sans text-sm text-[#3d4a42] leading-relaxed">Indirizzo e numero di telefono vengono scambiati solo quando entrambe le parti accettano l'incontro.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
