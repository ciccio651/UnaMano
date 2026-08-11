import React, { useState } from 'react';
import { BOLOGNA_NEIGHBORHOODS, HELP_CATEGORIES } from '../data/bolognaData';

interface OfferHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (helperName: string, neighborhood: string) => void;
}

export const OfferHelpModal: React.FC<OfferHelpModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [name, setName] = useState('');
  const [neighborhood, setNeighborhood] = useState('Bolognina');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(['spesa', 'lavori']);
  const [bio, setBio] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const toggleSkill = (skillId: string) => {
    setSelectedSkills(prev => prev.includes(skillId) ? prev.filter(s => s !== skillId) : [...prev, skillId]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);
    setTimeout(() => { setIsSubmitting(false); setSubmitted(true); onSuccess(name, neighborhood); }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-[#f5fbf5] border border-[#bccac0]/40 rounded-3xl max-w-xl w-full p-6 md:p-8 shadow-2xl relative my-8">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#e4eae4] text-[#3d4a42] transition-colors" aria-label="Chiudi">
          <span className="material-symbols-outlined text-xl">close</span>
        </button>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-[#9d4300]/10 text-[#9d4300] flex items-center justify-center">
            <span className="material-symbols-outlined text-2xl">handshake</span>
          </div>
          <div>
            <h3 className="font-display text-2xl font-bold text-[#171d19]">Offri il tuo Aiuto a Bologna</h3>
            <p className="font-sans text-xs text-[#3d4a42]">Unisciti ai vicini verificati • Imposta la tua disponibilità • Ricevi rimborsi etici</p>
          </div>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-display font-semibold text-[#171d19] mb-1 uppercase tracking-wider">Il tuo Nome e Iniziale Cognome</label>
              <input type="text" required placeholder="Es. Luca M." value={name} onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-[#bccac0] rounded-xl px-4 py-2.5 text-sm font-sans text-[#171d19] focus:outline-none focus:border-[#006948]" />
            </div>
            <div>
              <label className="block text-xs font-display font-semibold text-[#171d19] mb-1 uppercase tracking-wider">Quartiere di Bologna in cui vivi o lavori</label>
              <select value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)}
                className="w-full bg-white border border-[#bccac0] rounded-xl px-4 py-2.5 text-sm font-sans text-[#171d19] focus:outline-none focus:border-[#006948]">
                {BOLOGNA_NEIGHBORHOODS.map((n) => (
                  <option key={n.id} value={n.name}>{n.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-display font-semibold text-[#171d19] mb-1 uppercase tracking-wider">Competenze & Categorie di Aiuto</label>
              <div className="grid grid-cols-2 gap-2">
                {HELP_CATEGORIES.map((cat) => (
                  <label key={cat.id} className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer text-xs transition-colors ${selectedSkills.includes(cat.id) ? 'border-[#006948] bg-[#006948]/10 font-semibold text-[#006948]' : 'border-[#bccac0]/50 bg-white text-[#3d4a42]'}`}>
                    <input type="checkbox" checked={selectedSkills.includes(cat.id)} onChange={() => toggleSkill(cat.id)} className="rounded accent-[#006948]" />
                    <span>{cat.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-display font-semibold text-[#171d19] mb-1 uppercase tracking-wider">Presentazione breve ai vicini</label>
              <textarea rows={2} placeholder="Es. Abito in Saragozza da 5 anni..." value={bio} onChange={(e) => setBio(e.target.value)}
                className="w-full bg-white border border-[#bccac0] rounded-xl p-3 text-sm font-sans text-[#171d19] focus:outline-none focus:border-[#006948]" />
            </div>
            <div className="p-3 bg-[#fd761a]/10 rounded-xl border border-[#fd761a]/20 text-xs text-[#9d4300] flex items-center gap-2">
              <span className="material-symbols-outlined text-lg">verified</span>
              <span>I profili vengono verificati per garantire la massima sicurezza del vicinato.</span>
            </div>
            <div className="pt-2 flex justify-end gap-3">
              <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-full border border-[#6d7a72] text-[#3d4a42] text-sm font-medium hover:bg-[#e4eae4]">Annulla</button>
              <button type="submit" disabled={isSubmitting || !name.trim()} className="bg-[#9d4300] hover:bg-[#fd761a] disabled:opacity-50 text-white text-sm font-semibold py-2.5 px-6 rounded-full transition-all flex items-center gap-2 cursor-pointer">
                {isSubmitting ? 'Registrazione in corso...' : 'Diventa Vicino Verificato'}
              </button>
            </div>
          </form>
        ) : (
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#85f8c4] text-[#002114] flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-3xl">check_circle</span>
            </div>
            <h4 className="font-display text-2xl font-bold text-[#171d19]">Benvenuto nella Community, {name}!</h4>
            <p className="font-sans text-sm text-[#3d4a42] max-w-md mx-auto">Il tuo profilo da Vicino Verificato a <strong>{neighborhood}</strong> è attivo.</p>
            <button onClick={onClose} className="bg-[#006948] text-white text-sm font-semibold py-2.5 px-8 rounded-full">Ritorna alla Home</button>
          </div>
        )}
      </div>
    </div>
  );
};
