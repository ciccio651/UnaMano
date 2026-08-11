import React, { useState, useRef, useEffect } from 'react';

/* ─────────────────────────────────────────────
   ICONE MATERIAL SYMBOLS (inline helper)
───────────────────────────────────────────── */
function Icon({ name, fill = 0, className = '' }) {
  return (
    <span
      className={`material-symbols-outlined select-none ${className}`}
      style={{ fontVariationSettings: `'FILL' ${fill}` }}
    >
      {name}
    </span>
  );
}

/* ─────────────────────────────────────────────
   DATI MOCK – profili abbinamenti
───────────────────────────────────────────── */
const MOCK_MATCHES = [
  {
    id: 1,
    name: 'Marco R.',
    avatar: 'MR',
    avatarBg: 'bg-blue-600',
    verified: true,
    rating: 4.8,
    reviews: 12,
    district: 'Bolognina (a 350 m da te)',
    type: 'Disponibilità per Lavoretti',
    price: '8 € / ora',
    desc: 'Studente UNIBO disponibile per piccoli lavoretti di casa, trasporto pesi e commissioni varie.',
    tags: ['Traslochi', 'Commissioni', 'Bricolage'],
  },
  {
    id: 2,
    name: 'Giulia T.',
    avatar: 'GT',
    avatarBg: 'bg-purple-600',
    verified: true,
    rating: 5.0,
    reviews: 7,
    district: 'Saragozza (a 680 m da te)',
    type: 'Baratto Tempo',
    price: 'Baratto Tempo',
    desc: 'Pensionata attiva, offro accompagnamento anziani e spesa in cambio di aiuto con il computer.',
    tags: ['Spesa', 'Accompagnamento', 'Compagnia'],
  },
  {
    id: 3,
    name: 'Luca M.',
    avatar: 'LM',
    avatarBg: 'bg-orange-600',
    verified: false,
    rating: 4.5,
    reviews: 3,
    district: 'Murri (a 1,1 km da te)',
    type: 'Alloggio in cambio di aiuto',
    price: '6 € / ora',
    desc: 'Offro stanza singola in cambio di 2h/settimana di aiuto domestico o giardinaggio.',
    tags: ['Alloggio', 'Giardinaggio', 'Pulizie'],
  },
];

/* ─────────────────────────────────────────────
   QUICK CHIPS – categorie
───────────────────────────────────────────── */
const QUICK_CATEGORIES = [
  {
    label: 'Casa & Lavoretti',
    chips: [
      { icon: 'build',            label: 'Cerco aiuto lavoretti',        text: 'Cerco aiuto per piccoli lavoretti di casa nel mio quartiere a Bologna.' },
      { icon: 'home_repair_service', label: 'Piccole riparazioni',        text: 'Ho bisogno di qualcuno per piccole riparazioni (lampadine, mobili IKEA, ecc.) a Bologna.' },
      { icon: 'yard',             label: 'Giardinaggio / balcone',        text: 'Cerco aiuto per il giardinaggio o la cura del balcone nel mio quartiere.' },
    ],
  },
  {
    label: 'Aiuto quotidiano',
    chips: [
      { icon: 'volunteer_activism', label: 'Offro tempo libero',          text: 'Ho del tempo libero e voglio offrire una mano a qualcuno nel quartiere.' },
      { icon: 'local_pharmacy',   label: 'Farmaci / spesa urgente',       text: 'Ho bisogno di qualcuno che ritiri farmaci o faccia una spesa urgente per me.' },
      { icon: 'package_2',        label: 'Ricevere un pacco',             text: 'Ho bisogno di qualcuno che riceva un pacco a casa mia mentre sono fuori.' },
      { icon: 'directions_car',   label: 'Passaggio in auto',             text: 'Cerco un passaggio in auto (visita medica, aeroporto, commissioni) nel quartiere.' },
      { icon: 'directions_walk',  label: 'Accompagnamento a piedi',       text: 'Cerco qualcuno che mi accompagni a piedi per una commissione o visita medica.' },
    ],
  },
  {
    label: 'Famiglia & Animali',
    chips: [
      { icon: 'child_care',       label: 'Babysitting occasionale',       text: 'Cerco una persona di fiducia per babysitting occasionale nel mio quartiere a Bologna.' },
      { icon: 'pets',             label: 'Pet sitting / animali',         text: 'Ho bisogno di qualcuno che accudisca il mio animale per qualche ora o nel weekend.' },
    ],
  },
  {
    label: 'Competenze',
    chips: [
      { icon: 'devices',          label: 'Aiuto computer / smartphone',   text: 'Ho bisogno di aiuto con il computer o lo smartphone (configurazione, problemi tecnici).' },
      { icon: 'menu_book',        label: 'Doposcuola / ripetizioni',      text: 'Cerco qualcuno per ripetizioni o doposcuola per me o per mio figlio.' },
    ],
  },
  {
    label: 'Sociale',
    chips: [
      { icon: 'chat',             label: 'Compagnia / chiacchiere',       text: "Cerco un po' di compagnia e qualcuno con cui fare quattro chiacchiere nel quartiere." },
      { icon: 'home',             label: 'Alloggio in cambio di aiuto',   text: 'Cerco alloggio in cambio di aiuto, o offro una stanza in cambio di piccoli lavori.' },
      { icon: 'swap_horiz',       label: 'Baratto Tempo',                 text: 'Sono interessato al Baratto Tempo: offro le mie competenze in cambio di quelle di un altro abitante.' },
    ],
  },
];

/* ─────────────────────────────────────────────
   LOGICA AI – analisi testo e risposte
───────────────────────────────────────────── */
function buildAiResponse(text) {
  const t = text.toLowerCase();

  const priceMatch = text.match(/(\d+)\s*[€$](?:\s*\/?\s*or[ae]?)?/i);
  if (priceMatch && parseInt(priceMatch[1]) > 10) {
    return {
      type: 'warning',
      text: `⚠️ Tariffa oltre il limite etico: ho rilevato ${priceMatch[1]}€/ora.\n\nSu UnaMano.it le tariffe sono calmierate tra 6€ e 10€/ora (o Baratto Tempo) per garantire un aiuto accessibile a tutti nel quartiere.\n\nHo impostato automaticamente il tetto massimo di 10€/ora. Posso procedere così?`,
      triggerMatch: false,
    };
  }
  if (t.includes('alloggio') || t.includes('stanza') || t.includes('affitto') || t.includes('posto letto'))
    return { type: 'success', text: `🏠 Ho registrato la tua richiesta/offerta di alloggio in modo 100% riservato.\n\nSto cercando un abbinamento compatibile nel tuo quartiere a Bologna. Ti notificherò appena trovo l'incastro perfetto.`, triggerMatch: true, matchIndex: 2 };
  if (t.includes('passaggio') || t.includes('auto') || t.includes('macchina') || t.includes('aeroporto') || t.includes('carpooling'))
    return { type: 'success', text: `🚗 Richiesta di trasporto registrata in privato.\n\nSto cercando un vicino disponibile nella tua zona. Ti avviso appena trovo l'abbinamento giusto a tariffa etica!`, triggerMatch: true, matchIndex: 0 };
  if (t.includes('farmac') || t.includes('spesa') || t.includes('pacco') || t.includes('urgente') || t.includes('commissione'))
    return { type: 'success', text: `🛒 Richiesta registrata in modo riservato.\n\nSto cercando qualcuno di fiducia nel tuo quartiere. Riceverai una notifica privata con i dettagli dell'abbinamento!`, triggerMatch: true, matchIndex: 0 };
  if (t.includes('babysitting') || t.includes('bambin') || t.includes('figlio') || t.includes('bimb'))
    return { type: 'success', text: `👶 Richiesta di babysitting registrata in modo completamente riservato.\n\nSto cercando tra le persone verificate nel tuo quartiere. Ti contatto appena trovo un abbinamento compatibile!`, triggerMatch: true, matchIndex: 1 };
  if (t.includes('animale') || t.includes('cane') || t.includes('gatto') || t.includes('pet') || t.includes('cucciolo'))
    return { type: 'success', text: `🐾 Richiesta pet sitting registrata in privato!\n\nSto cercando un amante degli animali disponibile nel tuo quartiere. Ti avviso appena trovo la persona giusta!`, triggerMatch: true, matchIndex: 1 };
  if (t.includes('computer') || t.includes('smartphone') || t.includes('telefono') || t.includes('tablet') || t.includes(' pc'))
    return { type: 'success', text: `💻 Richiesta di supporto digitale registrata.\n\nSto cercando qualcuno con competenze informatiche nel tuo quartiere. Il contatto avverrà in modo sicuro e riservato!`, triggerMatch: true, matchIndex: 0 };
  if (t.includes('ripetizione') || t.includes('doposcuola') || t.includes('studiare') || t.includes('lezione'))
    return { type: 'success', text: `📚 Richiesta di ripetizioni registrata in privato.\n\nSto cercando uno studente o insegnante disponibile nella tua zona. Ti notificherò l'abbinamento entro breve!`, triggerMatch: true, matchIndex: 0 };
  if (t.includes('giardin') || t.includes('balcone') || t.includes('piante') || t.includes('orto'))
    return { type: 'success', text: `🌿 Ho preso nota della tua richiesta per giardinaggio/balcone.\n\nSto cercando qualcuno con il pollice verde disponibile nel tuo quartiere. Ti avviso presto!`, triggerMatch: true, matchIndex: 2 };
  if (t.includes('compagnia') || t.includes('chiacchier') || t.includes('solitudin') || t.includes('parlare'))
    return { type: 'success', text: `💛 Ho registrato la tua richiesta in modo riservato.\n\nLa solitudine è una cosa seria e sono qui per aiutarti. Sto cercando un vicino disponibile per un po' di compagnia nel tuo quartiere.`, triggerMatch: true, matchIndex: 1 };
  if (t.includes('offro') || t.includes('disponib') || t.includes('tempo libero') || t.includes('voglio aiutare'))
    return { type: 'success', text: `🙌 Ottimo! Ho registrato la tua disponibilità in modo riservato.\n\nL'AI sta analizzando le richieste attive nel tuo quartiere. Appena trova l'incastro ideale ti avviserò privatamente. Grazie per la tua generosità!`, triggerMatch: true, matchIndex: 1 };
  if (t.includes('cerco') || t.includes('aiuto') || t.includes('bisogno') || t.includes('lavorett') || t.includes('riparazione'))
    return { type: 'success', text: `✅ Richiesta registrata in modo 100% privato.\n\nL'AI sta analizzando le disponibilità nel tuo quartiere a Bologna. Ti invierò una notifica riservata appena trovo la persona giusta a tariffa etica.`, triggerMatch: true, matchIndex: 0 };

  return {
    type: 'info',
    text: `📋 Ho preso nota. Per aiutarti al meglio, puoi descrivermi:\n\n• Cosa ti serve (o cosa offri)\n• Il tuo quartiere a Bologna\n• Quando sei disponibile\n\nTutti i dati restano riservati e mai visibili pubblicamente.`,
    triggerMatch: false,
  };
}

/* ─────────────────────────────────────────────
   SUB-COMPONENT: Typing indicator
───────────────────────────────────────────── */
function TypingIndicator() {
  return (
    <div className="flex items-end gap-3 self-start max-w-[85%]">
      <div className="w-8 h-8 rounded-full bg-[#00855d] flex items-center justify-center shrink-0">
        <Icon name="smart_toy" fill={1} className="text-white text-base" />
      </div>
      <div className="bg-[#e4eae4] text-[#171d19] p-4 rounded-2xl rounded-bl-sm shadow-sm flex items-center gap-1 h-[52px]">
        <div className="typing-dot w-2 h-2 bg-[#3d4a42] rounded-full" />
        <div className="typing-dot w-2 h-2 bg-[#3d4a42] rounded-full" />
        <div className="typing-dot w-2 h-2 bg-[#3d4a42] rounded-full" />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   SUB-COMPONENT: Message bubble
───────────────────────────────────────────── */
function MessageBubble({ msg }) {
  const isUser = msg.sender === 'user';
  return (
    <div className={`flex items-end gap-3 ${isUser ? 'self-end flex-row-reverse' : 'self-start'} max-w-[85%]`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-[#00855d] flex items-center justify-center shrink-0">
          <Icon name="smart_toy" fill={1} className="text-white text-base" />
        </div>
      )}
      <div className="flex flex-col gap-1">
        <div className={`p-4 rounded-2xl shadow-sm whitespace-pre-wrap text-body-md font-body-md ${
          isUser
            ? 'bg-[#006948] text-white rounded-br-sm'
            : msg.type === 'warning'
              ? 'bg-[#ffdad6] text-[#93000a] border border-[#ba1a1a]/20 rounded-bl-sm'
              : 'bg-[#e4eae4] text-[#171d19] rounded-bl-sm'
        }`}>
          {msg.text}
        </div>
        <span className={`text-[11px] text-[#6d7a72] px-1 ${isUser ? 'text-right' : 'text-left'}`}>
          {msg.time}
        </span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   SUB-COMPONENT: Match card
───────────────────────────────────────────── */
function MatchCard({ match, onContact }) {
  return (
    <div className="bg-[#f5fbf5] rounded-xl p-4 shadow-sm border border-[#bccac0]/40 flex flex-col gap-3 match-card-enter">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full ${match.avatarBg} text-white text-sm font-bold flex items-center justify-center shrink-0`}>
            {match.avatar}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-label-md text-label-md text-[#171d19]">{match.name}</span>
              {match.verified && (
                <span className="bg-[#00855d]/15 text-[#006948] text-[10px] font-semibold px-1.5 py-0.5 rounded">
                  ✓ Verif.
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 mt-0.5">
              <Icon name="star" fill={1} className="text-amber-400 text-sm" />
              <span className="text-[11px] text-[#6d7a72]">{match.rating} ({match.reviews} rec.)</span>
            </div>
          </div>
        </div>
        <span className={`text-xs font-bold px-2 py-1 rounded-full shrink-0 ${
          match.price === 'Baratto Tempo'
            ? 'bg-purple-100 text-purple-800'
            : 'bg-[#ffdbca] text-[#5c2400]'
        }`}>
          {match.price}
        </span>
      </div>

      <div className="flex flex-col gap-1 text-sm text-[#3d4a42]">
        <div className="flex items-center gap-1.5">
          <Icon name="location_on" className="text-[#006948] text-base" />
          <span>{match.district}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Icon name="handyman" className="text-[#6d7a72] text-base" />
          <span>{match.type}</span>
        </div>
      </div>

      <p className="text-xs text-[#3d4a42] italic">"{match.desc}"</p>

      <div className="flex flex-wrap gap-1">
        {match.tags.map(tag => (
          <span key={tag} className="text-[10px] bg-[#dee4de] text-[#3d4a42] px-2 py-0.5 rounded-full">
            {tag}
          </span>
        ))}
      </div>

      <button
        onClick={() => onContact(match)}
        className="w-full border border-[#9d4300] text-[#9d4300] hover:bg-[#9d4300]/8 active:bg-[#9d4300]/15 py-2.5 rounded-lg font-label-md text-label-md transition-colors flex items-center justify-center gap-2"
      >
        <Icon name="phone_in_talk" className="text-base" /> Richiedi Contatto
      </button>
    </div>
  );
}

/* ─────────────────────────────────────────────
   SUB-COMPONENT: Contact modal
───────────────────────────────────────────── */
function ContactModal({ match, onClose }) {
  if (!match) return null;
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-5">
      <div className="bg-[#f5fbf5] rounded-2xl shadow-2xl w-full max-w-sm p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-[#6d7a72] hover:text-[#171d19] transition-colors">
          <Icon name="close" className="text-xl" />
        </button>
        <div className="text-center mb-5">
          <div className={`w-16 h-16 rounded-full ${match.avatarBg} text-white text-xl font-bold flex items-center justify-center mx-auto mb-3`}>
            {match.avatar}
          </div>
          <h3 className="text-headline-md font-headline-md text-[#171d19]">{match.name}</h3>
          <p className="text-body-sm text-[#6d7a72]">{match.district}</p>
        </div>

        <div className="bg-[#00855d]/10 border border-[#006948]/20 rounded-xl p-4 mb-4">
          <p className="font-label-md text-label-md text-[#006948] mb-1 flex items-center gap-1.5">
            <Icon name="verified_user" fill={1} className="text-base" /> Intermediazione Sicura
          </p>
          <p className="text-body-sm text-[#3d4a42]">
            Il contatto avviene tramite UnaMano.it per tutelare la privacy di entrambi.
            I dati personali vengono condivisi solo dopo la conferma reciproca.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <button className="w-full bg-[#006948] hover:bg-[#005137] text-white font-label-md text-label-md py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
            <Icon name="check_circle" fill={1} className="text-base" /> Conferma la Messa in Contatto
          </button>
          <button onClick={onClose} className="w-full bg-[#dee4de] hover:bg-[#bccac0] text-[#171d19] font-label-md text-label-md py-2.5 rounded-xl transition-colors">
            Annulla
          </button>
        </div>
        <p className="text-[11px] text-center text-[#6d7a72] mt-3">
          🔒 Nessun numero o email condiviso prima della conferma
        </p>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN APP
───────────────────────────────────────────── */
const WELCOME_MSG = {
  id: 'welcome',
  sender: 'ai',
  type: 'info',
  text: `Ciao! Cosa ti serve oggi o che disponibilità hai per dare una mano nel tuo quartiere?\n\nAd esempio:\n• "Cerco aiuto per spostare mobili in Bolognina"\n• "Ho 2 ore libere per fare la spesa a un anziano a Saragozza"\n• "Offro stanza in cambio di piccoli lavoretti"\n\nTutti i dati restano 100% privati — nessun annuncio pubblico.`,
  time: 'Adesso',
};

export default function App() {
  const [messages, setMessages]           = useState([WELCOME_MSG]);
  const [input, setInput]                 = useState('');
  const [isProcessing, setIsProcessing]   = useState(false);
  const [activeMatches, setActiveMatches] = useState([]);
  const [contactModal, setContactModal]   = useState(null);
  const [activeTab, setActiveTab]         = useState('chat');   // 'chat' | 'matches' | 'profile'
  const [newMatchBadge, setNewMatchBadge] = useState(0);
  const chatEndRef  = useRef(null);
  const inputRef    = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  const now = () => new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed || isProcessing) return;
    setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: trimmed, time: now() }]);
    setInput('');
    setIsProcessing(true);
    const response = buildAiResponse(trimmed);
    setTimeout(() => {
      setMessages(prev => [...prev, { id: Date.now(), sender: 'ai', type: response.type, text: response.text, time: now() }]);
      setIsProcessing(false);
      if (response.triggerMatch) {
        setTimeout(() => {
          const newMatch = MOCK_MATCHES[response.matchIndex ?? 0];
          setActiveMatches(prev => {
            if (prev.find(m => m.id === newMatch.id)) return prev;
            setNewMatchBadge(n => n + 1);
            setMessages(p => [...p, {
              id: Date.now(), sender: 'ai', type: 'success',
              text: `🎯 Abbinamento trovato! Ho trovato una persona compatibile: ${newMatch.name} (${newMatch.district}).\n\nPuoi vedere i dettagli nella scheda "Abbinamenti". Il contatto avviene sempre in modo sicuro tramite la nostra intermediazione.`,
              time: now(),
            }]);
            return [...prev, newMatch];
          });
        }, 3200);
      }
    }, 1400);
  };

  return (
    <>
      <ContactModal match={contactModal} onClose={() => setContactModal(null)} />

      <div className="bg-[#f5fbf5] text-[#171d19] min-h-screen flex flex-col relative overflow-hidden">

        {/* ── TOP APP BAR ── */}
        <header className="bg-[#f5fbf5] flex justify-between items-center px-5 md:px-10 h-16 w-full max-w-7xl mx-auto sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#006948] flex items-center justify-center">
              <Icon name="handshake" fill={1} className="text-white text-base" />
            </div>
            <h1 className="text-headline-md font-display font-bold text-[#006948]">
              UnaMano<span className="text-[#9d4300]">.it</span>
            </h1>
          </div>

          {/* Nav desktop */}
          <nav className="hidden md:flex gap-4">
            {[
              { id: 'chat',    icon: 'chat_bubble',  label: 'Chat AI'      },
              { id: 'matches', icon: 'group_work',   label: 'Abbinamenti'  },
              { id: 'profile', icon: 'person',       label: 'Profilo'      },
            ].map(({ id, icon, label }) => (
              <button
                key={id}
                onClick={() => { setActiveTab(id); if (id === 'matches') setNewMatchBadge(0); }}
                className={`flex flex-col items-center justify-center px-6 py-1 rounded-2xl transition-colors relative ${
                  activeTab === id
                    ? 'bg-[#00855d] text-white'
                    : 'text-[#3d4a42] hover:bg-[#eff5ef]'
                }`}
              >
                <Icon name={icon} fill={activeTab === id ? 1 : 0} className="text-xl" />
                <span className="text-label-sm font-label-sm">{label}</span>
                {id === 'matches' && newMatchBadge > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#ba1a1a] text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                    {newMatchBadge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Badge etico desktop */}
          <div className="hidden md:flex items-center gap-1.5 bg-[#eff5ef] border border-[#bccac0] text-[#006948] text-label-sm font-label-sm px-3 py-1.5 rounded-full">
            <Icon name="info" className="text-base text-[#006948]" />
            Tetto etico: 6–10€/ora
          </div>

          {/* Mobile: pulsante matches */}
          <button
            onClick={() => { setActiveTab('matches'); setNewMatchBadge(0); }}
            className="md:hidden relative p-2 text-[#006948]"
            aria-label="Abbinamenti"
          >
            <Icon name="group_work" fill={activeTab === 'matches' ? 1 : 0} className="text-2xl" />
            {newMatchBadge > 0 && (
              <span className="absolute top-0 right-0 bg-[#ba1a1a] text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full border border-[#f5fbf5]">
                {newMatchBadge}
              </span>
            )}
          </button>
        </header>

        {/* ── TETTO ETICO BANNER ── */}
        <div className="bg-[#eff5ef] border-b border-[#bccac0]/30 py-2 text-center w-full">
          <div className="flex items-center justify-center gap-1.5 text-[#9d4300]">
            <Icon name="info" className="text-sm" />
            <span className="text-label-md font-label-md">Tetto etico: 6-10€/ora · Nessun annuncio pubblico · Privacy totale</span>
          </div>
        </div>

        {/* ── MAIN CONTENT ── */}
        <main className="flex-1 overflow-hidden flex flex-col max-w-3xl mx-auto w-full">

          {/* ═══ TAB: CHAT ═══ */}
          {activeTab === 'chat' && (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Messaggi */}
              <div className="flex-1 overflow-y-auto px-5 md:px-10 py-6 flex flex-col gap-6 hide-scrollbar">
                {messages.map(msg => (
                  <MessageBubble key={msg.id} msg={msg} />
                ))}
                {isProcessing && <TypingIndicator />}
                <div ref={chatEndRef} />
              </div>

              {/* Area input fissa in basso */}
              <div className="bg-[#f5fbf5]/90 backdrop-blur-md border-t border-[#bccac0]/30 pt-3 pb-24 md:pb-6 px-5 md:px-10 flex flex-col gap-3">

                {/* Chips per categoria */}
                <div className="flex flex-col gap-1.5">
                  {QUICK_CATEGORIES.map(({ label, chips }) => (
                    <div key={label} className="flex items-center gap-2 overflow-x-auto hide-scrollbar">
                      <span className="text-[10px] font-semibold text-[#6d7a72] whitespace-nowrap shrink-0 uppercase tracking-wide">
                        {label}
                      </span>
                      <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-0.5">
                        {chips.map(({ icon, label: chipLabel, text }) => (
                          <button
                            key={chipLabel}
                            onClick={() => sendMessage(text)}
                            disabled={isProcessing}
                            className="shrink-0 flex items-center gap-1 bg-[#e9efe9] hover:bg-[#dee4de] text-[#171d19] border border-[#bccac0]/50 px-3 py-1.5 rounded-full text-label-sm font-label-sm whitespace-nowrap transition-colors disabled:opacity-50"
                          >
                            <Icon name={icon} className="text-sm text-[#006948]" />
                            {chipLabel}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Input field */}
                <div className="relative flex items-center">
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); sendMessage(input); } }}
                    placeholder="Scrivi qui cosa ti serve o che tempo puoi offrire..."
                    className="w-full bg-[#f5fbf5] border border-[#bccac0] rounded-full pl-6 pr-14 py-3 text-body-md font-body-md focus:outline-none focus:border-[#006948] focus:ring-1 focus:ring-[#006948] shadow-sm transition-all text-[#171d19] placeholder-[#6d7a72]"
                  />
                  <button
                    onClick={() => sendMessage(input)}
                    disabled={!input.trim() || isProcessing}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#006948] hover:bg-[#005137] disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-full flex items-center justify-center shadow-sm transition-colors"
                    aria-label="Invia"
                  >
                    <Icon name="send" fill={1} className="text-lg" />
                  </button>
                </div>
                <p className="text-[11px] text-center text-[#6d7a72]">
                  🔒 I tuoi dati non vengono mai mostrati pubblicamente
                </p>
              </div>
            </div>
          )}

          {/* ═══ TAB: ABBINAMENTI ═══ */}
          {activeTab === 'matches' && (
            <div className="flex-1 overflow-y-auto px-5 md:px-10 py-6 flex flex-col gap-4 hide-scrollbar">
              <div className="flex items-center gap-2 mb-2">
                <Icon name="group_work" fill={1} className="text-[#006948] text-2xl" />
                <h2 className="text-headline-md font-headline-md text-[#171d19]">
                  I tuoi abbinamenti
                </h2>
                {activeMatches.length > 0 && (
                  <span className="bg-[#006948] text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                    {activeMatches.length}
                  </span>
                )}
              </div>

              {isProcessing && (
                <div className="flex items-center gap-2 text-label-md font-label-md text-[#006948] bg-[#eff5ef] border border-[#bccac0] rounded-xl p-4">
                  <Icon name="autorenew" className="text-base animate-spin" />
                  Ricerca in corso nel tuo quartiere…
                </div>
              )}

              {activeMatches.length === 0 && !isProcessing ? (
                <div className="flex flex-col items-center justify-center text-center py-16 gap-3">
                  <Icon name="group_work" className="text-5xl text-[#bccac0]" />
                  <p className="text-body-lg font-body-lg text-[#3d4a42]">Nessun abbinamento attivo</p>
                  <p className="text-body-sm text-[#6d7a72] max-w-xs">
                    Scrivi all'assistente per avviare la ricerca nel tuo quartiere.
                  </p>
                  <button
                    onClick={() => setActiveTab('chat')}
                    className="mt-2 flex items-center gap-1 text-[#006948] font-label-md text-label-md hover:underline"
                  >
                    Vai alla Chat AI <Icon name="chevron_right" className="text-base" />
                  </button>
                </div>
              ) : (
                activeMatches.map(match => (
                  <MatchCard key={match.id} match={match} onContact={m => setContactModal(m)} />
                ))
              )}
            </div>
          )}

          {/* ═══ TAB: PROFILO ═══ */}
          {activeTab === 'profile' && (
            <div className="flex-1 overflow-y-auto px-5 md:px-10 py-6 flex flex-col gap-4 hide-scrollbar">
              <div className="flex items-center gap-2 mb-2">
                <Icon name="person" fill={1} className="text-[#006948] text-2xl" />
                <h2 className="text-headline-md font-headline-md text-[#171d19]">Il tuo profilo</h2>
              </div>
              <div className="bg-[#e9efe9] border border-[#bccac0]/40 rounded-2xl p-6 flex flex-col items-center gap-3">
                <div className="w-20 h-20 rounded-full bg-[#00855d] flex items-center justify-center">
                  <Icon name="person" fill={1} className="text-4xl text-white" />
                </div>
                <p className="text-body-lg font-body-lg text-[#171d19] font-semibold">Ospite</p>
                <p className="text-body-sm text-[#6d7a72]">Bologna · Non ancora verificato</p>
              </div>
              <div className="bg-[#eff5ef] border border-[#bccac0]/40 rounded-xl p-4 flex items-start gap-3">
                <Icon name="verified_user" fill={1} className="text-[#006948] text-xl mt-0.5 shrink-0" />
                <div>
                  <p className="font-label-md text-label-md text-[#171d19] mb-1">Verifica la tua identità</p>
                  <p className="text-body-sm text-[#6d7a72]">
                    La verifica aumenta la fiducia nel quartiere e sblocca più abbinamenti.
                  </p>
                </div>
              </div>
              <button className="w-full bg-[#006948] hover:bg-[#005137] text-white font-label-md text-label-md py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
                <Icon name="badge" fill={1} className="text-base" /> Inizia Verifica Identità
              </button>
            </div>
          )}
        </main>

        {/* ── BOTTOM NAV BAR (mobile) ── */}
        <nav className="md:hidden bg-[#f5fbf5] border-t border-[#bccac0] shadow-lg fixed bottom-0 left-0 w-full z-50 flex justify-around items-center h-20 px-4 rounded-t-xl">
          {[
            { id: 'chat',    icon: 'chat_bubble',  label: 'Chat AI'     },
            { id: 'matches', icon: 'group_work',   label: 'Abbinamenti' },
            { id: 'profile', icon: 'person',       label: 'Profilo'     },
          ].map(({ id, icon, label }) => (
            <button
              key={id}
              onClick={() => { setActiveTab(id); if (id === 'matches') setNewMatchBadge(0); }}
              className={`flex flex-col items-center justify-center px-6 py-1 rounded-2xl transition-colors relative ${
                activeTab === id
                  ? 'bg-[#00855d] text-white'
                  : 'text-[#3d4a42]'
              }`}
            >
              <Icon name={icon} fill={activeTab === id ? 1 : 0} className="text-xl" />
              <span className="text-[11px] font-semibold mt-0.5">{label}</span>
              {id === 'matches' && newMatchBadge > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#ba1a1a] text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full border border-[#f5fbf5]">
                  {newMatchBadge}
                </span>
              )}
            </button>
          ))}
        </nav>

      </div>
    </>
  );
}
