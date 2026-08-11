import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PrivacyBentoGrid } from './components/PrivacyBentoGrid';
import { EthicsRatesSection } from './components/EthicsRatesSection';
import { NeighborhoodsGrid } from './components/NeighborhoodsGrid';
import { CtaSection } from './components/CtaSection';
import { Footer } from './components/Footer';
import { BackgroundShader } from './components/BackgroundShader';
import { RequestHelpModal } from './components/RequestHelpModal';
import { OfferHelpModal } from './components/OfferHelpModal';
import { PrivateChatModal } from './components/PrivateChatModal';
import { NeighborhoodExplorerModal } from './components/NeighborhoodExplorerModal';
import { HowItWorksModal } from './components/HowItWorksModal';
import { SafetyModal } from './components/SafetyModal';
import { AuthModal } from './components/AuthModal';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './pages/AdminDashboard';
import { BOLOGNA_NEIGHBORHOODS } from './data/bolognaData';
import { MatchResult, NeighborMatch, NeighborhoodInfo } from './types';

export default function App() {
  // ── Admin route: se l'URL contiene /admin, mostra pannello admin ──
  const [isAdminRoute] = useState(() =>
    window.location.pathname === '/admin' ||
    window.location.pathname.startsWith('/admin/')
  );
  const [adminToken, setAdminToken] = useState<string | null>(() =>
    sessionStorage.getItem('unamano_admin_token')
  );

  const handleAdminLogin = (token: string) => {
    sessionStorage.setItem('unamano_admin_token', token);
    setAdminToken(token);
  };

  const handleAdminLogout = () => {
    sessionStorage.removeItem('unamano_admin_token');
    setAdminToken(null);
    window.location.href = '/';
  };

  // Intercetta navigazione a /admin anche da link diretto
  useEffect(() => {
    if (isAdminRoute) {
      document.title = 'UnaMano.it — Admin';
    }
  }, [isAdminRoute]);

  // ── Rendering admin ──────────────────────────────────────────
  if (isAdminRoute) {
    if (!adminToken) return <AdminLogin onSuccess={handleAdminLogin} />;
    return <AdminDashboard token={adminToken} onLogout={handleAdminLogout} />;
  }

  // ── Rendering app pubblica ────────────────────────────────────
  const [requestHelpOpen, setRequestHelpOpen] = useState(false);
  const [offerHelpOpen, setOfferHelpOpen] = useState(false);
  const [privateChatOpen, setPrivateChatOpen] = useState(false);
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>("Bolognina");
  const [activeMatchResult, setActiveMatchResult] = useState<MatchResult | null>(null);
  const [activeSelectedNeighbor, setActiveSelectedNeighbor] = useState<NeighborMatch | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [userAddress, setUserAddress] = useState<string>("Via Fioravanti, Bolognina, Bologna");
  const [isGpsActive, setIsGpsActive] = useState<boolean>(false);
  const [tempAddressInput, setTempAddressInput] = useState<string>("");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleDetectGpsLocation = () => {
    if ("geolocation" in navigator) {
      showToast("Rilevamento posizione GPS in corso...");
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserAddress(`GPS: Posizione Rilevata (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}) - Bologna`);
          setIsGpsActive(true);
          showToast("Posizione GPS rilevata con successo!");
        },
        () => {
          setUserAddress("Via Rizzoli, Centro Storico, Bologna");
          setIsGpsActive(false);
          showToast("Impossibile accedere al GPS. Impostata Via Rizzoli, Bologna");
        }
      );
    } else {
      setUserAddress("Via Rizzoli, Centro Storico, Bologna");
      showToast("GPS non supportato. Impostata posizione predefinita.");
    }
  };

  const handleOpenLocationSelector = () => {
    setTempAddressInput(userAddress);
    setLocationModalOpen(true);
  };

  const handleSaveLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempAddressInput.trim()) {
      setUserAddress(tempAddressInput.trim());
      setIsGpsActive(false);
      setLocationModalOpen(false);
      showToast(`Posizione aggiornata: ${tempAddressInput.trim()}`);
    }
  };

  const handleOpenRequestHelp = (preselectedNName?: string) => {
    if (preselectedNName) setSelectedNeighborhood(preselectedNName);
    setRequestHelpOpen(true);
  };

  const handleStartChatFromMatch = (matchRes: MatchResult, neighbor: NeighborMatch) => {
    setActiveMatchResult(matchRes);
    setActiveSelectedNeighbor(neighbor);
    setRequestHelpOpen(false);
    setPrivateChatOpen(true);
  };

  const handleOpenChatDemoDirectly = () => {
    setActiveMatchResult({
      summary: "Richiesta dimostrativa di vicinato a Bologna",
      neighborhood: "Bolognina",
      requestLocation: { address: "Via Indipendenza 42, Centro, Bologna", neighborhood: "Centro", approxArea: "Zona Piazza Maggiore" },
      userLocation: { address: userAddress, neighborhood: "Bolognina" },
      distanceInfo: { distanceKm: "0.5 km", walkTimeMinutes: "6 min a piedi", proximityBadge: "Stesso quartiere" },
      category: "Piccola Manutenzione & Spesa",
      urgency: "Normale",
      estimatedHours: "1-2 ore",
      suggestedRate: "7€/ora",
      privacyScore: "100% Privato",
      matches: [],
      aiGreeting: "Ciao! Sono Marco V. di Bolognina. Ho visto la tua richiesta per Via Indipendenza ed ho la disponibilità per aiutarti. Di quali orari avresti bisogno?"
    });
    setActiveSelectedNeighbor({
      id: "demo-1", name: "Marco V.", neighborhood: "Bolognina", rating: 4.9, completedTasks: 32,
      bio: "Residente da 8 anni in Bolognina, felice di dare una mano nei weekend e la sera.",
      badge: "Vicino Verificato", locationArea: "Via Matteotti (Bolognina)",
      distanceFromRequest: "400m dal luogo della richiesta", walkTime: "5 min a piedi"
    });
    setPrivateChatOpen(true);
  };

  const handleSelectNeighborhoodCard = (neighborhood: NeighborhoodInfo) => {
    handleOpenRequestHelp(neighborhood.name);
  };

  const handleOfferHelpSuccess = (helperName: string, neighborhoodName: string) => {
    showToast(`Complimenti ${helperName}! Profilo da Vicino Verificato attivo in ${neighborhoodName}.`);
  };

  const handleLoginSuccess = (email: string) => {
    setUserEmail(email);
    showToast(`Accesso effettuato come ${email}`);
  };

  return (
    <div className="min-h-screen bg-[#f5fbf5] text-[#171d19] font-sans relative selection:bg-[#00855d] selection:text-white flex flex-col justify-between">
      <BackgroundShader />

      <Header
        onOpenHowItWorks={() => setHowItWorksOpen(true)}
        onOpenNeighborhoods={() => setExplorerOpen(true)}
        onOpenSafety={() => setSafetyOpen(true)}
        onOpenAuth={() => setAuthOpen(true)}
        isLoggedIn={!!userEmail}
        userAddress={userAddress}
        isGpsActive={isGpsActive}
        onDetectGpsLocation={handleDetectGpsLocation}
        onOpenLocationSelector={handleOpenLocationSelector}
      />

      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[60] bg-[#006948] text-white font-display text-xs font-semibold py-3 px-6 rounded-full shadow-lg border border-[#85f8c4]/40 flex items-center gap-2">
          <span className="material-symbols-outlined text-base">check_circle</span>
          {toastMessage}
        </div>
      )}

      <main className="flex-1">
        <HeroSection onRequestHelp={() => handleOpenRequestHelp()} onOfferHelp={() => setOfferHelpOpen(true)} onOpenPrivateChatDemo={handleOpenChatDemoDirectly} />
        <PrivacyBentoGrid />
        <EthicsRatesSection />
        <NeighborhoodsGrid neighborhoods={BOLOGNA_NEIGHBORHOODS} onSelectNeighborhood={handleSelectNeighborhoodCard} onExploreAll={() => setExplorerOpen(true)} />
        <CtaSection onJoinCommunity={() => setOfferHelpOpen(true)} />
      </main>

      <Footer onOpenHowItWorks={() => setHowItWorksOpen(true)} onOpenSafety={() => setSafetyOpen(true)} />

      {/* Location Modal */}
      {locationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#f5fbf5] border border-[#bccac0]/50 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <button onClick={() => setLocationModalOpen(false)} className="absolute top-4 right-4 p-2 text-[#3d4a42] hover:bg-[#e4eae4] rounded-full transition-colors">
              <span className="material-symbols-outlined text-xl">close</span>
            </button>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-full bg-[#006948]/10 text-[#006948] flex items-center justify-center">
                <span className="material-symbols-outlined text-xl">my_location</span>
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#171d19]">Imposta la Tua Posizione</h3>
                <p className="text-xs text-[#3d4a42]">Per calcolare la distanza dalle richieste a Bologna</p>
              </div>
            </div>
            <form onSubmit={handleSaveLocation} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#171d19] mb-1 uppercase tracking-wider">Indirizzo o Via di Riferimento</label>
                <input type="text" value={tempAddressInput} onChange={(e) => setTempAddressInput(e.target.value)}
                  placeholder="Es. Via Fioravanti 8, Bolognina, Bologna" required
                  className="w-full bg-white border border-[#bccac0] rounded-xl px-3.5 py-2.5 text-sm text-[#171d19] focus:outline-none focus:border-[#006948]" />
              </div>
              <div className="flex items-center justify-between gap-2 pt-2">
                <button type="button" onClick={handleDetectGpsLocation}
                  className="bg-[#eff5ef] hover:bg-[#e4eae4] text-[#006948] text-xs font-semibold py-2.5 px-4 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer">
                  <span className="material-symbols-outlined text-base">location_searching</span>
                  Usa GPS
                </button>
                <button type="submit" className="bg-[#006948] hover:bg-[#00855d] text-white text-xs font-semibold py-2.5 px-5 rounded-full cursor-pointer">
                  Salva Posizione
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <RequestHelpModal isOpen={requestHelpOpen} onClose={() => setRequestHelpOpen(false)} onStartChat={handleStartChatFromMatch} preselectedNeighborhood={selectedNeighborhood} defaultUserAddress={userAddress} />
      <OfferHelpModal isOpen={offerHelpOpen} onClose={() => setOfferHelpOpen(false)} onSuccess={handleOfferHelpSuccess} />
      <PrivateChatModal isOpen={privateChatOpen} onClose={() => setPrivateChatOpen(false)} matchResult={activeMatchResult} selectedNeighbor={activeSelectedNeighbor} />
      <NeighborhoodExplorerModal isOpen={explorerOpen} onClose={() => setExplorerOpen(false)} onSelectNeighborhoodToRequest={(nName) => handleOpenRequestHelp(nName)} />
      <HowItWorksModal isOpen={howItWorksOpen} onClose={() => setHowItWorksOpen(false)} onRequestHelp={() => handleOpenRequestHelp()} />
      <SafetyModal isOpen={safetyOpen} onClose={() => setSafetyOpen(false)} />
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} onLoginSuccess={handleLoginSuccess} />
    </div>
  );
}
