import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { GreenBagProvider, useGreenBag } from './context/GreenBagContext';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { HomeView } from './components/HomeView';
import { StoresView } from './components/StoresView';
import { RewardsView } from './components/RewardsView';
import { CommunityView } from './components/CommunityView';
import { ScannerModal } from './components/ScannerModal';
import { StudentPassModal } from './components/StudentPassModal';
import { CashierDiscountModal } from './components/CashierDiscountModal';
import { BagDetailsModal } from './components/BagDetailsModal';
import { Toast } from './components/Toast';
import { LoginView } from './components/LoginView';
import { DeveloperConsoleModal } from './components/DeveloperConsoleModal';
import { WeeklyEcoStoryModal } from './components/WeeklyEcoStoryModal';
import { BagUsageProofModal } from './components/BagUsageProofModal';
import { PrivacyNoticeModal } from './components/PrivacyNoticeModal';
import { AccountDeletionModal } from './components/AccountDeletionModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { LoyaltyCelebrationModal } from './components/LoyaltyCelebrationModal';

const MainContent: React.FC = () => {
  const { activeTab, isAuthenticated } = useGreenBag();
  const [isMobileFrame, setIsMobileFrame] = useState(false);

  return (
    <div
      className={`min-h-dvh w-full overflow-x-clip bg-[#F6F1E7] dark:bg-[#16201B] text-[#16201B] dark:text-[#F6F1E7] flex flex-col items-center transition-colors ${
        isMobileFrame ? 'py-4 sm:py-8 bg-[#C3D8C9]/45 dark:bg-[#101814]' : ''
      }`}
    >
      <div
        className={`w-full bg-[#F6F1E7] dark:bg-[#16201B] relative transition-all duration-300 ${
          isMobileFrame
            ? 'max-w-[430px] min-h-[880px] rounded-[44px] shadow-[0_24px_60px_-12px_rgba(22,32,27,0.22)] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.65)] border-[8px] border-[#16201B] dark:border-[#283B31] overflow-hidden'
            : 'max-w-2xl min-h-dvh'
        }`}
      >
        {/* Top Speaker / Dynamic Island notch when in mobile frame mode */}
        {isMobileFrame && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-4 bg-[#16201B] dark:bg-[#0D1410] rounded-full z-50 pointer-events-none flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-black/60 mr-2" />
            <div className="w-1.5 h-1.5 rounded-full bg-[#1F5C3F]" />
          </div>
        )}

        {/* Global Toast & Offline Status */}
        <Toast />
        <OfflineIndicator />

        {!isAuthenticated ? (
          <div className="p-3.5 sm:p-6">
            <LoginView />
          </div>
        ) : (
          <>
            {/* Header Bar */}
            <Header isMobileFrame={isMobileFrame} setIsMobileFrame={setIsMobileFrame} />

            {/* Dynamic Tab Views */}
            <main className="px-3.5 sm:px-4 pt-2">
              {activeTab === 'home' && <HomeView />}
              {activeTab === 'stores' && <StoresView />}
              {activeTab === 'rewards' && <RewardsView />}
              {activeTab === 'community' && <CommunityView />}
            </main>

            {/* Bottom Thumb-Zone Navigation */}
            <Navigation />

            {/* Interactive Modals */}
            <ScannerModal />
            <StudentPassModal />
            <CashierDiscountModal />
            <BagDetailsModal />
            <WeeklyEcoStoryModal />
            <BagUsageProofModal />
            <LoyaltyCelebrationModal />
          </>
        )}

        {/* Developer & Admin Console Modal */}
        <DeveloperConsoleModal />

        {/* Privacy Notice Modal */}
        <PrivacyNoticeModal />

        {/* Account Deletion Modal */}
        <AccountDeletionModal />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <GreenBagProvider>
        <MainContent />
      </GreenBagProvider>
    </ThemeProvider>
  );
}
