import React from 'react';

interface CtaSectionProps {
  onJoinCommunity: () => void;
}

export const CtaSection: React.FC<CtaSectionProps> = ({ onJoinCommunity }) => {
  return (
    <section className="px-5 md:px-10 max-w-[1200px] mx-auto py-24 text-center">
      <div className="max-w-2xl mx-auto space-y-6">
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#171d19]">
          Inizia a dare o ricevere una mano oggi.
        </h2>
        <p className="font-sans text-base md:text-lg text-[#3d4a42] leading-relaxed">
          Unisciti alla rete di vicinato più sicura ed etica di Bologna. Bastano 2 minuti per registrarsi.
        </p>
        <div className="flex justify-center pt-3">
          <button onClick={onJoinCommunity}
            className="bg-[#9d4300] hover:bg-[#fd761a] text-white font-display text-base font-semibold py-4 px-9 rounded-full transition-all shadow-md hover:shadow-xl hover:-translate-y-1 active:scale-95 flex items-center gap-3 relative overflow-hidden group cursor-pointer">
            <span className="relative z-10 flex items-center gap-2">
              Unisciti alla Community
              <span className="material-symbols-outlined text-[22px] group-hover:animate-bounce">waving_hand</span>
            </span>
            <div className="absolute inset-0 shimmer-btn opacity-30"></div>
          </button>
        </div>
      </div>
    </section>
  );
};
