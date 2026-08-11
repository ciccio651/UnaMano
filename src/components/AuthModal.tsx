import React, { useState } from 'react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (email: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setLoggedIn(true); onLoginSuccess(email); }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#f5fbf5] border border-[#bccac0]/40 rounded-3xl max-w-md w-full p-6 md:p-8 shadow-2xl relative my-8">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#e4eae4] text-[#3d4a42]">
          <span className="material-symbols-outlined text-xl">close</span>
        </button>
        <div className="text-center space-y-2 mb-6">
          <div className="w-12 h-12 rounded-full bg-[#006948]/10 text-[#006948] flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-2xl">account_circle</span>
          </div>
          <h3 className="font-display text-2xl font-bold text-[#171d19]">Accedi a UnaMano.it</h3>
          <p className="font-sans text-xs text-[#3d4a42]">Inserisci la tua email per accedere o creare il tuo profilo di quartiere a Bologna</p>
        </div>
        {!loggedIn ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-display font-semibold text-[#171d19] mb-1 uppercase tracking-wider">Indirizzo Email</label>
              <input type="email" required placeholder="nome@esempio.it" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-[#bccac0] rounded-xl px-4 py-3 text-sm text-[#171d19] focus:outline-none focus:border-[#006948]" />
            </div>
            <button type="submit" disabled={loading || !email.trim()}
              className="w-full bg-[#006948] hover:bg-[#00855d] text-white font-display text-sm font-semibold py-3 px-6 rounded-full transition-all shadow-xs">
              {loading ? 'Accesso in corso...' : 'Continua con Email'}
            </button>
            <p className="text-[11px] text-center text-[#6d7a72] pt-2">Riceverai un link magico di accesso sicuro senza password.</p>
          </form>
        ) : (
          <div className="text-center py-4 space-y-3">
            <span className="material-symbols-outlined text-4xl text-[#006948]">verified</span>
            <h4 className="font-display font-bold text-[#171d19] text-lg">Accesso Effettuato!</h4>
            <p className="text-xs text-[#3d4a42]">Benvenuto! Il tuo account <strong>{email}</strong> è ora connesso alla rete di vicinato di Bologna.</p>
            <button onClick={onClose} className="bg-[#006948] text-white text-xs font-semibold py-2.5 px-6 rounded-full">Continua</button>
          </div>
        )}
      </div>
    </div>
  );
};
