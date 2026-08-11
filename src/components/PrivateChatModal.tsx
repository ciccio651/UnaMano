import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, MatchResult, NeighborMatch } from '../types';

interface PrivateChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  matchResult: MatchResult | null;
  selectedNeighbor: NeighborMatch | null;
}

export const PrivateChatModal: React.FC<PrivateChatModalProps> = ({ isOpen, onClose, matchResult, selectedNeighbor }) => {
  const neighborName = selectedNeighbor?.name || "Marco V. (Vicino Verificato)";
  const neighborhood = selectedNeighbor?.neighborhood || matchResult?.neighborhood || "Bolognina";
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      const greeting = matchResult?.aiGreeting || `Ciao! Sono ${neighborName} di ${neighborhood}. Ho visto la tua richiesta ed ho la disponibilità per aiutarti. Di quali orari avresti bisogno?`;
      const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMessages([
        { id: 'init-1', sender: 'ai', text: `🔒 Chat Privata UnaMano.it Attivata per ${neighborhood}. Nessun numero di telefono o indirizzo è visibile fino all'accordo finale.`, timestamp: ts },
        { id: 'init-2', sender: 'neighbor', text: greeting, timestamp: ts }
      ]);
      setAgreed(false);
    }
  }, [isOpen, matchResult, selectedNeighbor]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  if (!isOpen) return null;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userMsgText = input.trim();
    const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = { id: `usr-${Date.now()}`, sender: 'user', text: userMsgText, timestamp: ts };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages.filter(m => m.sender !== 'ai'), taskContext: matchResult, neighborName })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { id: `nb-${Date.now()}`, sender: 'neighbor', text: data.reply || "Va benissimo per me! Ci possiamo organizzare per quell'orario.", timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    } catch {
      setMessages(prev => [...prev, { id: `nb-${Date.now()}`, sender: 'neighbor', text: "Perfetto, concordo sul punto di ritrovo e sulla tariffa etica. Quando vuoi possiamo confermare!", timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#f5fbf5] border border-[#bccac0]/50 rounded-3xl max-w-2xl w-full h-[600px] max-h-[90vh] flex flex-col shadow-2xl overflow-hidden relative">
        <div className="bg-[#006948] text-white p-4 px-6 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-lg">{neighborName.slice(0, 2)}</div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-display font-semibold text-base">{neighborName}</h4>
                <span className="bg-[#85f8c4] text-[#002114] text-[10px] font-bold px-2 py-0.5 rounded-full">{neighborhood}</span>
              </div>
              <p className="text-[11px] text-white/80 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs text-[#85f8c4]">verified_user</span>
                Chat Cifrata & Protezione IA Attiva
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10 text-white transition-colors">
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {matchResult && (
          <div className="bg-[#eff5ef] px-4 sm:px-6 py-2.5 border-b border-[#bccac0]/30 text-xs text-[#3d4a42] space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="truncate"><strong>Richiesta:</strong> {matchResult.summary.slice(0, 45)}...</div>
              <div className="flex items-center gap-2">
                <span className="bg-white border border-[#bccac0]/60 px-2 py-0.5 rounded-full text-[10px] font-bold text-[#006948]">
                  {matchResult.distanceInfo?.distanceKm || "0.4 km"} ({matchResult.distanceInfo?.walkTimeMinutes || "5 min a piedi"})
                </span>
                <span className="font-bold text-[#9d4300]">{matchResult.suggestedRate}</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[11px] gap-1 bg-white/70 p-2 rounded-xl border border-[#bccac0]/40">
              <div className="truncate flex items-center gap-1">
                <span className="material-symbols-outlined text-xs text-[#006948]">pin_drop</span>
                <span><strong>Luogo:</strong> {matchResult.requestLocation?.address || `Zona ${neighborhood}`}</span>
              </div>
              <div className="truncate flex items-center gap-1">
                <span className="material-symbols-outlined text-xs text-[#2b5338]">my_location</span>
                <span><strong>Utente:</strong> {matchResult.userLocation?.address || "Bologna"}</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-3.5 bg-[#f5fbf5]">
          {messages.map((msg) => {
            if (msg.sender === 'ai') return (
              <div key={msg.id} className="text-center my-2">
                <span className="inline-block bg-[#006948]/10 text-[#006948] text-xs font-medium px-3.5 py-1.5 rounded-full border border-[#006948]/20">{msg.text}</span>
              </div>
            );
            const isUser = msg.sender === 'user';
            return (
              <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[82%] p-3.5 rounded-2xl text-sm leading-relaxed ${isUser ? 'bg-[#006948] text-white rounded-br-sm shadow-xs' : 'bg-white text-[#171d19] border border-[#bccac0]/40 rounded-bl-sm shadow-xs'}`}>
                  {msg.text}
                </div>
                <span className="text-[10px] text-[#6d7a72] mt-1 px-1">{msg.timestamp}</span>
              </div>
            );
          })}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#006948] p-2 italic">
              <span className="material-symbols-outlined text-sm animate-spin">sync</span>
              {neighborName} sta digitando...
            </div>
          )}
          {agreed && (
            <div className="p-4 rounded-2xl bg-[#85f8c4]/30 border border-[#006948] text-center space-y-2 my-2">
              <span className="material-symbols-outlined text-3xl text-[#006948]">check_circle</span>
              <h5 className="font-display font-bold text-[#002114] text-base">Accordo Confermato con Successo!</h5>
              <p className="text-xs text-[#005137]">Siete d'accordo sull'aiuto a {neighborhood}. Ora potete condividere in sicurezza l'indirizzo esatto per l'incontro.</p>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-3 sm:p-4 bg-white border-t border-[#bccac0]/30 space-y-3">
          {!agreed && (
            <div className="flex items-center justify-between text-xs text-[#3d4a42] bg-[#eff5ef] p-2.5 rounded-xl">
              <span>Raggiunto un accordo soddisfacente?</span>
              <button onClick={() => setAgreed(true)} className="bg-[#006948] hover:bg-[#00855d] text-white text-xs font-semibold py-1 px-3.5 rounded-full transition-all cursor-pointer">
                Conferma Accordo & Scambia Contatto
              </button>
            </div>
          )}
          <form onSubmit={handleSendMessage} className="flex items-center gap-2">
            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Scrivi un messaggio privato..."
              className="flex-1 bg-[#f5fbf5] border border-[#bccac0] rounded-full px-4 py-2.5 text-sm text-[#171d19] focus:outline-none focus:border-[#006948]" />
            <button type="submit" disabled={!input.trim() || loading}
              className="bg-[#006948] hover:bg-[#00855d] disabled:opacity-40 text-white p-2.5 rounded-full transition-all flex items-center justify-center cursor-pointer">
              <span className="material-symbols-outlined text-xl">send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
