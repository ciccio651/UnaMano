import React from 'react';

interface SafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SafetyModal: React.FC<SafetyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#f5fbf5] border border-[#bccac0]/40 rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl relative my-8">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#e4eae4] text-[#3d4a42]">
          <span className="material-symbols-outlined text-xl">close</span>
        </button>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-[#fd761a]/10 text-[#9d4300] flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl">verified_user</span>
          </div>
          <div>
            <h3 className="font-display text-2xl font-bold text-[#171d19]">Garanzie di Sicurezza & Privacy</h3>
            <p className="font-sans text-xs text-[#3d4a42]">La prima rete cittadina protetta da intelligenza artificiale</p>
          </div>
        </div>
        <div className="space-y-4 text-xs text-[#3d4a42]">
          {[
            { icon: 'badge', title: "Verifica dell'Identità dei Vicini", text: "Tutti i vicini che offrono aiuto a Bologna eseguono la verifica del documento d'identità e della residenza/domicilio nel quartiere." },
            { icon: 'no_accounts', title: "Protezione dei Dati Sensibili", text: "La tua richiesta è trasformata in sintesi anonima dall'IA. Cognome, numero civico esatto e telefono personale restano cifrati e non accessibili a terzi." },
            { icon: 'euro', title: "Tetto Massimo Etico (6-10€/ora)", text: "Per prevenire speculazioni commerciali e mantenere lo spirito di vicinato puro, non è consentito richiedere o proporre importi superiori al tetto stabilito per Bologna." },
            { icon: 'star', title: "Recensioni Reali e Filtro Comportamentale", text: "Dopo ogni scambio, sia chi chiede sia chi aiuta lascia una valutazione. L'IA monitora il rispetto delle regole comunitarie per escludere comportamenti scorretti." },
          ].map(({ icon, title, text }) => (
            <div key={icon} className="p-4 rounded-2xl bg-white border border-[#bccac0]/40 space-y-1">
              <div className="flex items-center gap-2 text-[#006948] font-bold text-sm">
                <span className="material-symbols-outlined text-lg">{icon}</span>
                {title}
              </div>
              <p className="font-sans">{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 pt-4 border-t border-[#bccac0]/30 flex justify-end">
          <button onClick={onClose} className="bg-[#006948] text-white text-xs font-semibold py-2.5 px-6 rounded-full hover:bg-[#00855d]">
            Ho Capito
          </button>
        </div>
      </div>
    </div>
  );
};
