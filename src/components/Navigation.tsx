import React from 'react';
import { useGreenBag } from '../context/GreenBagContext';
import { Home, MapPin, Scan, Ticket, Users } from 'lucide-react';

export const Navigation: React.FC = () => {
  const { activeTab, setActiveTab, setIsScannerOpen, setScannerMode, setPreselectedBagIdForReturn } = useGreenBag();

  const handleOpenScanner = () => {
    setPreselectedBagIdForReturn(null);
    setScannerMode('borrow');
    setIsScannerOpen(true);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#F6F1E7]/95 dark:bg-[#16201B]/95 backdrop-blur-md border-t border-[#DDD4C1] dark:border-[#2E4238] pb-safe pt-1 transition-colors">
      <div className="max-w-md mx-auto px-2 sm:px-4 relative flex items-center justify-between h-18">
        {/* Left Side: Home & Stores */}
        <div className="flex items-center justify-around flex-1 pr-8 sm:pr-10">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center justify-center py-1 px-2 sm:px-3 min-w-[48px] rounded-xl transition-all ${
              activeTab === 'home'
                ? 'text-[#1F5C3F] dark:text-[#A9C7B3] font-bold scale-105'
                : 'text-[#55665D] dark:text-[#A9C7B3]/70 hover:text-[#16201B] dark:hover:text-[#F6F1E7] font-medium'
            }`}
          >
            <div className={`p-1.5 rounded-full ${activeTab === 'home' ? 'bg-[#C3D8C9]/65 dark:bg-[#174A32]' : ''}`}>
              <Home className="w-5 h-5" />
            </div>
            <span className="text-[11px] mt-0.5 tracking-tight">Home</span>
          </button>

          <button
            onClick={() => setActiveTab('stores')}
            className={`flex flex-col items-center justify-center py-1 px-2 sm:px-3 min-w-[48px] rounded-xl transition-all ${
              activeTab === 'stores'
                ? 'text-[#1F5C3F] dark:text-[#A9C7B3] font-bold scale-105'
                : 'text-[#55665D] dark:text-[#A9C7B3]/70 hover:text-[#16201B] dark:hover:text-[#F6F1E7] font-medium'
            }`}
          >
            <div className={`p-1.5 rounded-full ${activeTab === 'stores' ? 'bg-[#C3D8C9]/65 dark:bg-[#174A32]' : ''}`}>
              <MapPin className="w-5 h-5" />
            </div>
            <span className="text-[11px] mt-0.5 tracking-tight">Stores</span>
          </button>
        </div>

        {/* Center Floating Action Button (Elevated 64px button) */}
        <div className="absolute left-1/2 -top-6 -translate-x-1/2 flex flex-col items-center">
          <button
            onClick={handleOpenScanner}
            aria-label="Scan bag or return bin"
            className="w-16 h-16 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] flex items-center justify-center shadow-tactile-fab transition-transform transform active:scale-95 hover:scale-105 ring-4 ring-[#F6F1E7] dark:ring-[#16201B] group"
          >
            <div className="relative">
              <Scan className="w-7 h-7 text-[#F6F1E7] stroke-[2.2]" />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-[#8DBF4C] rounded-full border-2 border-[#1F5C3F] dark:border-[#2E7050]" />
            </div>
          </button>
          <span className="text-[10px] font-bold tracking-wider text-[#1F5C3F] dark:text-[#A9C7B3] mt-1 uppercase">
            Scan QR
          </span>
        </div>

        {/* Right Side: Stamps & Pulse */}
        <div className="flex items-center justify-around flex-1 pl-8 sm:pl-10">
          <button
            onClick={() => setActiveTab('rewards')}
            className={`flex flex-col items-center justify-center py-1 px-2 sm:px-3 min-w-[48px] rounded-xl transition-all ${
              activeTab === 'rewards'
                ? 'text-[#1F5C3F] dark:text-[#A9C7B3] font-bold scale-105'
                : 'text-[#55665D] dark:text-[#A9C7B3]/70 hover:text-[#16201B] dark:hover:text-[#F6F1E7] font-medium'
            }`}
          >
            <div className={`p-1.5 rounded-full ${activeTab === 'rewards' ? 'bg-[#C3D8C9]/65 dark:bg-[#174A32]' : ''}`}>
              <Ticket className="w-5 h-5" />
            </div>
            <span className="text-[11px] mt-0.5 tracking-tight">Stamps</span>
          </button>

          <button
            onClick={() => setActiveTab('community')}
            className={`flex flex-col items-center justify-center py-1 px-2 sm:px-3 min-w-[48px] rounded-xl transition-all ${
              activeTab === 'community'
                ? 'text-[#1F5C3F] dark:text-[#A9C7B3] font-bold scale-105'
                : 'text-[#55665D] dark:text-[#A9C7B3]/70 hover:text-[#16201B] dark:hover:text-[#F6F1E7] font-medium'
            }`}
          >
            <div className={`p-1.5 rounded-full ${activeTab === 'community' ? 'bg-[#C3D8C9]/65 dark:bg-[#174A32]' : ''}`}>
              <Users className="w-5 h-5" />
            </div>
            <span className="text-[11px] mt-0.5 tracking-tight">Pulse</span>
          </button>
        </div>
      </div>
    </nav>
  );
};
