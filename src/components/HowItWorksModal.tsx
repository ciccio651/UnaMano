import React from 'react';

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequestHelp: () => void;
}

export const HowItWorksModal: React.FC<HowItWorksModalProps> = ({ isOpen, onClose, onRequestHelp }) => {
  if (!isOpen) return null;
  const steps = [
    { n: 1, title: "Descrivi la tua richiesta in privato", text: "Scrivi cosa ti serve (es. spesa, montaggio mensola, aiuto con il PC). Nessuna bacheca pubblica visualizzerà mai il tuo nome o indirizzo." },
    { n: 2, title: "L'AI trova il vicino ideale a Bologna", text: "Il nostro algoritmo individua i vicini verificati nel tuo quartiere (Bolognina, Saragozza, Murri, ecc.) che hanno le giuste disponibilità." },
    { n: 3, title: "Chat anonima & Rimborso Etico (6-10€/h)", text: "Conversate in una chat sicura per concordare l'orario ed il rimborso spese etico, rispettando il tetto massimo garantito per Bologna." },
    { n: 4, title: "Conferma l'Incontro", text: "Solo dopo l'accettazione di entrambe le parti, scambiate i dettagli esatti dell'indirizzo e vi incontrate per darvi una mano!" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#f5fbf5] border border-[#bccac0]/40 rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl relative my-8">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#e4eae4] text-[#3d4a42]">
          <span className="material-symbols-outlined text-xl">close</span>
        </button>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-[#006948]/10 text-[#006948] flex items-center justify-center font-bold">
            <span className="material-symbols-outlined text-2xl">help</span>
          </div>
          <div>
            <h3 className="font-display text-2xl font-bold text-[#171d19]">Come funziona UnaMano.it</h3>
            <p className="font-sans text-xs text-[#3d4a42]">L'aiuto di vicinato etico e sicuro a Bologna in 4 semplici passaggi</p>
          </div>
        </div>
        <div className="space-y-4">
          {steps.map(({ n, title, text }) => (
            <div key={n} className="p-4 rounded-2xl bg-white border border-[#bccac0]/40 flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-[#006948] text-white flex items-center justify-center font-bold text-sm flex-shrink-0">{n}</div>
              <div>
                <h4 className="font-display font-semibold text-[#171d19] text-base">{title}</h4>
                <p className="font-sans text-xs text-[#3d4a42] mt-1">{text}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 pt-4 border-t border-[#bccac0]/30 flex justify-between items-center">
          <button onClick={onClose} className="text-xs text-[#3d4a42] hover:underline font-medium">Chiudi</button>
          <button onClick={() => { onClose(); onRequestHelp(); }} className="bg-[#006948] text-white text-xs font-semibold py-2.5 px-6 rounded-full hover:bg-[#00855d] cursor-pointer">
            Prova Ora: Chiedi una Mano
          </button>
        </div>
      </div>
    </div>
  );
};
