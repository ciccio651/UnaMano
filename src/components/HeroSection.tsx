import React from 'react';
import { HERO_IMAGE_URL } from '../data/bolognaData';

interface HeroSectionProps {
  onRequestHelp: () => void;
  onOfferHelp: () => void;
  onOpenPrivateChatDemo: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onRequestHelp, onOfferHelp, onOpenPrivateChatDemo }) => {
  return (
    <section className="relative px-5 md:px-10 max-w-[1200px] mx-auto py-12 md:py-24 flex flex-col md:flex-row items-center gap-8 md:gap-12">
      <div className="flex-1 space-y-6 z-10">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fd761a]/10 text-[#9d4300] font-display text-xs font-semibold">
          <span className="material-symbols-outlined text-[18px]">verified_user</span>
          Sicuro e Privato
        </span>

        <h1 className="font-display text-4xl sm:text-5xl lg:text-[40px] lg:leading-[48px] font-bold text-[#171d19] tracking-tight">
          L'aiuto di vicinato a <span className="text-[#006948]">Bologna</span>, protetto dall'Intelligenza Artificiale
        </h1>

        <p className="font-sans text-lg text-[#3d4a42] leading-relaxed max-w-xl">
          Nessuna bacheca pubblica. Niente dati in chiaro. Descrivi ciò di cui hai bisogno in una chat privata sicura, e la nostra AI ti connette con il vicino giusto, in totale anonimato fino all'accordo.
        </p>

        <div className="pt-2 flex flex-wrap gap-4">
          <button onClick={onRequestHelp}
            className="bg-[#006948] hover:bg-[#00855d] text-white font-display text-sm font-semibold py-3.5 px-8 rounded-full transition-all shadow-sm hover:shadow-md active:scale-95 flex items-center gap-2 relative overflow-hidden group cursor-pointer">
            <span className="relative z-10 flex items-center gap-2">
              Chiedi una Mano
              <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
            </span>
            <div className="absolute inset-0 shimmer-btn opacity-40"></div>
          </button>

          <button onClick={onOfferHelp}
            className="bg-transparent border border-[#6d7a72] hover:border-[#006948] text-[#006948] hover:bg-[#006948]/5 font-display text-sm font-semibold py-3.5 px-8 rounded-full transition-all active:scale-95 cursor-pointer">
            Offri il tuo Aiuto
          </button>
        </div>
      </div>

      <div className="flex-1 relative w-full h-[380px] sm:h-[480px] rounded-[2rem] overflow-hidden shadow-xl border border-[#bccac0]/30 group">
        <img src={HERO_IMAGE_URL} alt="Vicini che collaborano a Bologna"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#006c4a]/80 via-transparent to-transparent flex items-end p-6 md:p-8">
          <button onClick={onOpenPrivateChatDemo}
            className="glass-card p-4 rounded-2xl flex items-center gap-4 w-full text-left transform transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer group/card border border-white/40">
            <div className="bg-[#00855d] p-3 rounded-full text-white animate-pulse flex-shrink-0">
              <span className="material-symbols-outlined text-2xl">forum</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="font-display text-sm font-semibold text-[#171d19]">Chat privata attiva</p>
                <span className="bg-[#85f8c4] text-[#002114] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Live AI Match</span>
              </div>
              <p className="font-sans text-xs text-[#3d4a42] mt-0.5">Connessione sicura in corso con i vicini del tuo quartiere...</p>
            </div>
            <span className="material-symbols-outlined text-[#006948] group-hover/card:translate-x-1 transition-transform">chevron_right</span>
          </button>
        </div>
      </div>
    </section>
  );
};
