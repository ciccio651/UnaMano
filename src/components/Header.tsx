import React, { useState, useEffect } from 'react';

interface HeaderProps {
  onOpenHowItWorks: () => void;
  onOpenNeighborhoods: () => void;
  onOpenSafety: () => void;
  onOpenAuth: () => void;
  isLoggedIn?: boolean;
  userAddress?: string;
  isGpsActive?: boolean;
  onDetectGpsLocation?: () => void;
  onOpenLocationSelector?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenHowItWorks, onOpenNeighborhoods, onOpenSafety, onOpenAuth,
  isLoggedIn = false,
  userAddress = "Via Fioravanti, Bolognina, Bologna",
  isGpsActive = false,
  onDetectGpsLocation,
  onOpenLocationSelector
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-50 w-full transition-all duration-300 ${
      scrolled ? 'bg-[#f5fbf5]/90 backdrop-blur-md shadow-sm border-b border-[#bccac0]/30' : 'bg-[#f5fbf5]/80 backdrop-blur-md'
    }`}>
      {/* Location bar */}
      <div className="bg-[#006948] text-white text-xs py-1.5 px-5 md:px-10 border-b border-[#00855d]">
        <div className="max-w-[1200px] w-full mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 truncate">
            <span className="material-symbols-outlined text-sm text-[#85f8c4]">my_location</span>
            <span className="opacity-90">La tua posizione:</span>
            <button onClick={onOpenLocationSelector}
              className="font-semibold underline hover:text-[#85f8c4] transition-colors truncate max-w-[280px] sm:max-w-md text-left cursor-pointer"
              title="Clicca per modificare">
              {userAddress}
            </button>
            {isGpsActive && (
              <span className="bg-[#85f8c4] text-[#002114] text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase ml-1 flex-shrink-0">GPS</span>
            )}
          </div>
          <button onClick={onDetectGpsLocation}
            className="flex items-center gap-1 bg-white/15 hover:bg-white/25 text-white font-medium px-2.5 py-0.5 rounded-full transition-all text-[11px] cursor-pointer flex-shrink-0">
            <span className="material-symbols-outlined text-xs">location_searching</span>
            <span className="hidden sm:inline">Rileva</span> GPS
          </button>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-5 md:px-10 h-16 flex justify-between items-center">
        <a href="#" className="font-display text-2xl font-semibold text-[#006948] tracking-tight flex items-center gap-2.5 hover:opacity-90 transition-opacity">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="flex-shrink-0">
            <rect width="32" height="32" rx="8" fill="#006948"/>
            <path d="M16 8C11.582 8 8 11.582 8 16C8 20.418 11.582 24 16 24C20.418 24 24 20.418 24 16C24 11.582 20.418 8 16 8Z" fill="white" fillOpacity="0.15"/>
            <path d="M10.5 17C10.5 13.962 12.962 11.5 16 11.5C19.038 11.5 21.5 13.962 21.5 17" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
            <path d="M12.5 20L14.25 18.25L16 20L17.75 18.25L19.5 20" stroke="#85f8c4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span>UnaMano.it</span>
        </a>

        <nav className="hidden md:flex items-center gap-8">
          <button onClick={onOpenHowItWorks} className="text-[#006948] font-bold border-b-2 border-[#006948] pb-1 text-sm font-display hover:text-[#00855d] transition-colors cursor-pointer">
            Come funziona
          </button>
          <button onClick={onOpenNeighborhoods} className="text-[#3d4a42] hover:text-[#006948] text-sm font-display font-medium transition-colors cursor-pointer">
            Quartieri attivi
          </button>
          <button onClick={onOpenSafety} className="text-[#3d4a42] hover:text-[#006948] text-sm font-display font-medium transition-colors cursor-pointer">
            Sicurezza
          </button>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <button onClick={onOpenAuth}
            className="bg-[#006948] hover:bg-[#00855d] text-white font-display text-sm font-semibold py-2.5 px-6 rounded-full transition-all shadow-xs hover:shadow-md active:scale-95 cursor-pointer flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">{isLoggedIn ? 'account_circle' : 'login'}</span>
            {isLoggedIn ? 'Il mio Profilo' : 'Accedi'}
          </button>
        </div>

        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-[#171d19] hover:text-[#006948] transition-colors" aria-label="Toggle menu">
          <span className="material-symbols-outlined text-2xl">{mobileMenuOpen ? 'close' : 'menu'}</span>
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-[#f5fbf5] border-b border-[#bccac0]/30 px-6 py-4 flex flex-col gap-4 shadow-lg">
          <button onClick={() => { onOpenHowItWorks(); setMobileMenuOpen(false); }} className="text-left font-display text-base font-semibold text-[#006948] py-2 border-b border-[#dee4de]">Come funziona</button>
          <button onClick={() => { onOpenNeighborhoods(); setMobileMenuOpen(false); }} className="text-left font-display text-base font-medium text-[#3d4a42] py-2 border-b border-[#dee4de]">Quartieri attivi</button>
          <button onClick={() => { onOpenSafety(); setMobileMenuOpen(false); }} className="text-left font-display text-base font-medium text-[#3d4a42] py-2 border-b border-[#dee4de]">Sicurezza</button>
          <button onClick={() => { onOpenAuth(); setMobileMenuOpen(false); }} className="bg-[#006948] text-white font-display text-sm font-semibold py-3 px-6 rounded-full text-center mt-2">
            {isLoggedIn ? 'Il mio Profilo' : 'Accedi'}
          </button>
        </div>
      )}
    </header>
  );
};
