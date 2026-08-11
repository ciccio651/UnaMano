import React, { useState } from 'react';

interface AdminLoginProps {
  onSuccess: (token: string) => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess }) => {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (attempts >= 5) {
      setError('Troppi tentativi. Ricarica la pagina.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: token.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        onSuccess(token.trim());
      } else {
        setAttempts(a => a + 1);
        setError('Token non valido. Verifica le credenziali admin.');
        setToken('');
      }
    } catch {
      setError('Errore di connessione al server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#171d19] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#006948] mb-4">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <path d="M10.5 17C10.5 13.962 12.962 11.5 16 11.5C19.038 11.5 21.5 13.962 21.5 17"
                stroke="white" strokeWidth="2" strokeLinecap="round"/>
              <path d="M12.5 20L14.25 18.25L16 20L17.75 18.25L19.5 20"
                stroke="#85f8c4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 className="font-display text-2xl font-bold text-white">UnaMano.it</h1>
          <p className="text-[#6d7a72] text-sm mt-1">Pannello Amministratore</p>
        </div>

        {/* Form */}
        <div className="bg-[#2c322e] border border-[#3d4a42] rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <span className="material-symbols-outlined text-[#006948] text-xl">admin_panel_settings</span>
            <h2 className="font-display text-base font-semibold text-white">Accesso Riservato</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#bccac0] mb-1.5 uppercase tracking-wider">
                Token Amministratore
              </label>
              <input
                type="password"
                value={token}
                onChange={e => setToken(e.target.value)}
                placeholder="Inserisci il token segreto"
                required
                autoComplete="off"
                className="w-full bg-[#171d19] border border-[#3d4a42] focus:border-[#006948] rounded-xl px-4 py-3 text-white text-sm placeholder-[#6d7a72] focus:outline-none transition-colors"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-900/30 border border-red-700/40 rounded-xl p-3 text-red-400 text-xs">
                <span className="material-symbols-outlined text-base">error</span>
                {error}
              </div>
            )}

            {attempts >= 3 && attempts < 5 && (
              <div className="text-amber-400 text-xs flex items-center gap-1">
                <span className="material-symbols-outlined text-base">warning</span>
                {5 - attempts} tentativi rimanenti
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !token.trim() || attempts >= 5}
              className="w-full bg-[#006948] hover:bg-[#00855d] disabled:opacity-40 disabled:cursor-not-allowed text-white font-display font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <><span className="material-symbols-outlined text-base animate-spin">sync</span>Verifica...</>
              ) : (
                <><span className="material-symbols-outlined text-base">lock_open</span>Accedi al Pannello</>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-[#3d4a42] text-xs mt-6">
          🔒 Accesso riservato esclusivamente all'amministratore di UnaMano.it
        </p>
      </div>
    </div>
  );
};
