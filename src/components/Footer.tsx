import React from 'react';

interface FooterProps {
  onOpenHowItWorks: () => void;
  onOpenSafety: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenHowItWorks, onOpenSafety }) => {
  return (
    <footer className="bg-[#eff5ef]/80 backdrop-blur-sm border-t border-[#bccac0] relative z-10">
      <div className="w-full py-8 px-5 md:px-10 max-w-[1200px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="font-display text-xl font-bold text-[#006948] flex items-center gap-2">
          <svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="flex-shrink-0 opacity-80">
            <rect width="32" height="32" rx="8" fill="#006948"/>
            <path d="M10.5 17C10.5 13.962 12.962 11.5 16 11.5C19.038 11.5 21.5 13.962 21.5 17" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
            <path d="M12.5 20L14.25 18.25L16 20L17.75 18.25L19.5 20" stroke="#85f8c4" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span>UnaMano.it</span>
        </div>
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          <button onClick={onOpenHowItWorks} className="text-[#3d4a42] hover:text-[#9d4300] hover:underline text-xs font-display transition-colors opacity-80 hover:opacity-100 cursor-pointer">Contatti & Assistenza</button>
          <button onClick={onOpenSafety} className="text-[#3d4a42] hover:text-[#9d4300] hover:underline text-xs font-display transition-colors opacity-80 hover:opacity-100 cursor-pointer">Termini Legali</button>
          <button onClick={onOpenSafety} className="text-[#3d4a42] hover:text-[#9d4300] hover:underline text-xs font-display transition-colors opacity-80 hover:opacity-100 cursor-pointer">Privacy Policy</button>
          <button onClick={onOpenHowItWorks} className="text-[#3d4a42] hover:text-[#9d4300] hover:underline text-xs font-display transition-colors opacity-80 hover:opacity-100 cursor-pointer">Trasparenza Etica</button>
        </nav>
        <div className="text-[#3d4a42] font-sans text-xs opacity-80 text-center md:text-right">
          © {new Date().getFullYear()} UnaMano.it - Bologna. Tutti i diritti riservati.
        </div>
      </div>
    </footer>
  );
};
