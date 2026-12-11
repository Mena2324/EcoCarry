import React from 'react';
import { useGreenBag } from '../context/GreenBagContext';
import { useTheme } from '../context/ThemeContext';
import { Leaf, QrCode, Sparkles, Smartphone, Monitor, LogOut, Database, Shield, Sun, Moon } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  isMobileFrame: boolean;
  setIsMobileFrame: (val: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({ isMobileFrame, setIsMobileFrame }) => {
  const {
    user,
    setIsStudentPassOpen,
    logout,
    setIsDevConsoleOpen,
    isCurrentUserAdmin,
    setIsPrivacyNoticeOpen,
  } = useGreenBag();
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 bg-[#F6F1E7]/95 dark:bg-[#16201B]/95 backdrop-blur-md border-b border-[#DDD4C1] dark:border-[#2E4238] pt-safe transition-colors">
      <div className="max-w-2xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2">
        {/* Brand Monogram & Title (Rainforest #1F5C3F + Light sage #C3D8C9 — NEVER Pandan inside logo) */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#1F5C3F] flex items-center justify-center text-[#F6F1E7] shadow-tactile-sm shrink-0">
            <Leaf className="w-4 h-4 sm:w-5 sm:h-5 text-[#C3D8C9]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-[#16201B] dark:text-[#F6F1E7] truncate">
                EcoCarry
              </span>
              <span className="text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#C3D8C9]/55 dark:bg-[#2E7050]/40 text-[#1F5C3F] dark:text-[#A9C7B3] tracking-wider uppercase shrink-0">
                Eco
              </span>
            </div>
            <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] font-medium truncate">
              {user.faculty}
            </p>
          </div>
        </div>

        {/* User Badge, Digital Pass Button & Frame Toggle */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Frame view toggle for desktop testing */}
          <button
            onClick={() => setIsMobileFrame(!isMobileFrame)}
            className="hidden sm:flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-full border border-[#DDD4C1] dark:border-[#2E4238] text-[#2E4036] dark:text-[#C3D8C9] hover:bg-[#C3D8C9]/45 dark:hover:bg-[#22342B] transition-colors"
            title="Toggle between mobile viewport frame and wide layout"
          >
            {isMobileFrame ? (
              <Monitor className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#A9C7B3]" />
            ) : (
              <Smartphone className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#A9C7B3]" />
            )}
            <span className="font-semibold text-[11px]">{isMobileFrame ? 'Full View' : 'Phone Frame'}</span>
          </button>

          {/* Install App Button (hidden when already installed as PWA) */}
          <PWAInstallButton variant="compact" />

          {/* Light / Dark Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-1.5 sm:p-2 rounded-full text-[#2E4036] dark:text-[#F2C14E] hover:text-[#1F5C3F] dark:hover:text-[#F6F1E7] hover:bg-[#C3D8C9]/45 dark:hover:bg-[#22342B] transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Privacy Policy */}
          <button
            onClick={() => setIsPrivacyNoticeOpen(true)}
            title="Campus Privacy Notice & Data Policy"
            aria-label="Campus Privacy Notice"
            className="p-1.5 sm:p-2 rounded-full text-[#2E4036] dark:text-[#C3D8C9] hover:text-[#1F5C3F] dark:hover:text-[#A9C7B3] hover:bg-[#C3D8C9]/45 dark:hover:bg-[#22342B] transition-colors"
          >
            <Shield className="w-4 h-4" />
          </button>

          {/* Logout / Switch User */}
          <button
            onClick={logout}
            title="Sign out / Switch Account"
            aria-label="Sign out"
            className="p-1.5 sm:p-2 rounded-full text-[#2E4036] dark:text-[#C3D8C9] hover:text-[#ba1a1a] dark:hover:text-[#FFB4AB] hover:bg-[#ffdad6] dark:hover:bg-[#3A1617] transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>

          {/* Developer Console Button (ONLY visible to developer account: menazaki012@gmail.com) */}
          {isCurrentUserAdmin && (
            <button
              onClick={() => setIsDevConsoleOpen(true)}
              title="Open Developer & Admin Console"
              aria-label="Open Developer Console"
              className="flex items-center gap-1 bg-[#C3D8C9]/55 dark:bg-[#174A32]/65 border border-[#A9C7B3] dark:border-[#2E7050] hover:border-[#1F5C3F] dark:hover:border-[#A9C7B3] text-[#1F5C3F] dark:text-[#C3D8C9] px-2 sm:px-2.5 py-1.5 rounded-full transition-all shadow-tactile-sm"
            >
              <Database className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#A9C7B3]" />
              <span className="font-bold text-[11px] hidden sm:inline">Dev Console</span>
            </button>
          )}

          {/* Student Pass Button */}
          <button
            onClick={() => setIsStudentPassOpen(true)}
            className="flex items-center gap-1 sm:gap-1.5 bg-[#EFE7D6] dark:bg-[#233028] border border-[#DDD4C1] dark:border-[#F2C14E]/40 hover:border-[#1F5C3F] dark:hover:border-[#A9C7B3] text-[#16201B] dark:text-[#F6F1E7] px-2 sm:px-3 py-1.5 rounded-full transition-all shadow-tactile-sm hover:scale-[1.02] active:scale-[0.98]"
          >
            <QrCode className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1F5C3F] dark:text-[#A9C7B3] shrink-0" />
            <div className="text-left min-w-0">
              <span className="block text-[10px] sm:text-[11px] font-bold leading-none text-[#1F5C3F] dark:text-[#8DBF4C] max-w-[68px] sm:max-w-none truncate">
                {user.tier}
              </span>
              <span className="text-[9px] sm:text-[10px] font-medium text-[#2E4036] dark:text-[#C3D8C9] leading-none tabular-nums">
                {user.points} pts
              </span>
            </div>
            <Sparkles className="w-3 h-3 text-[#8F6500] dark:text-[#F2C14E] hidden xs:inline shrink-0" />
          </button>
        </div>
      </div>
    </header>
  );
};
