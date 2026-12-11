import React, { useState } from 'react';
import {
  Download,
  Smartphone,
  Share,
  MoreVertical,
  X,
  Copy,
  Check,
  AlertTriangle,
  PlusSquare,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'banner';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isIPad,
    isAndroid,
    isInAppBrowser,
    isIOSNonSafari,
    install,
  } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const handleCopySafariLink = async () => {
    const cleanUrl =
      typeof window !== 'undefined' ? window.location.origin : 'https://ecocarry.vercel.app';
    try {
      await navigator.clipboard.writeText(cleanUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setCopiedLink(false);
    }
  };

  const needsSafariSwitch = isIOS && (isInAppBrowser || isIOSNonSafari);

  return (
    <>
      {variant === 'banner' ? (
        <button
          type="button"
          onClick={handleClick}
          className="w-full rounded-[18px] bg-[#C3D8C9]/55 dark:bg-[#174A32] border border-[#A9C7B3]/70 dark:border-[#2E7050] hover:border-[#1F5C3F] dark:hover:border-[#A9C7B3] px-3.5 sm:px-4 py-3 text-left flex items-center justify-between gap-2.5 sm:gap-3 transition-all shadow-tactile-sm active:scale-[0.99]"
        >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#1F5C3F] text-[#F6F1E7] flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4 text-[#C3D8C9]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7] leading-tight truncate">
                {isInstallable ? 'Install EcoCarry App' : 'Download EcoCarry to Home Screen'}
              </p>
              <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] leading-snug mt-0.5 line-clamp-2">
                {isIOS
                  ? 'Add to iPhone / iPad via Safari — no App Store needed'
                  : 'Install directly on Android or desktop — no Google Play needed'}
              </p>
            </div>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#1F5C3F] dark:bg-[#2E7050] text-[#F6F1E7] px-3 py-1.5 text-[11px] font-bold">
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          title="Install EcoCarry App on your device"
          className="flex items-center gap-1 bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] px-2 sm:px-2.5 py-1.5 rounded-full transition-all shadow-tactile-sm active:scale-95 shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-[#C3D8C9]" />
          <span className="font-bold text-[11px]">Install</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-[#16201B]/65 backdrop-blur-xs p-3 sm:p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm max-h-[88dvh] overflow-y-auto rounded-[24px] bg-[#F6F1E7] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-5 shadow-2xl text-[#16201B] dark:text-[#F6F1E7]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#DDD4C1] dark:border-[#2E4238]">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-[#1F5C3F] text-[#F6F1E7] flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4 text-[#C3D8C9]" />
                </div>
                <h3 className="text-sm font-extrabold truncate">
                  {isIOS ? 'Install on iPhone / iPad' : 'Install EcoCarry on Phone'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-w-[36px] min-h-[36px] rounded-full text-[#55665D] dark:text-[#A9C7B3] hover:text-[#16201B] dark:hover:text-[#F6F1E7] hover:bg-[#C3D8C9]/55 dark:hover:bg-[#22342B] flex items-center justify-center shrink-0"
                aria-label="Close install instructions"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-4 space-y-3">
                {needsSafariSwitch && (
                  <div className="p-3 rounded-2xl bg-[#F2C14E]/22 dark:bg-[#2F2815] border border-[#F2C14E] text-[#16201B] dark:text-[#F2C14E] space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#8F6500] dark:text-[#F2C14E]">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Switch to Safari First</span>
                    </div>
                    <p className="text-[11px] leading-relaxed">
                      You opened this link inside an in-app browser or non-Safari browser, which hides{' '}
                      <strong>Add to Home Screen</strong> in Step 3. Copy the link below and open it directly in{' '}
                      <strong>Safari</strong> (or tap the Safari compass icon).
                    </p>
                  </div>
                )}

                <ol className="space-y-3 text-xs text-[#2E4036] dark:text-[#C3D8C9] leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#C3D8C9] dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      Open this page in a <strong className="text-[#16201B] dark:text-[#F6F1E7]">normal Safari tab</strong> (not inside WhatsApp/Instagram, and{' '}
                      <strong className="text-[#16201B] dark:text-[#F6F1E7]">turn off Private Browsing</strong> — Private tabs hide Home Screen install).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#C3D8C9] dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span className="flex items-center flex-wrap gap-1">
                      Tap the <strong className="text-[#16201B] dark:text-[#F6F1E7]">Share</strong> button <Share className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#A9C7B3] inline" />{' '}
                      {isIPad ? 'at the top-right of Safari' : 'at the bottom of Safari'} (do not pick WhatsApp/Messages from the top row).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#C3D8C9] dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <span>
                      <strong className="text-[#16201B] dark:text-[#F6F1E7]">Scroll down</strong> below the app icons and tap{' '}
                      <strong className="inline-flex items-center gap-1 text-[#16201B] dark:text-[#F6F1E7]">
                        <PlusSquare className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#A9C7B3] inline" /> Add to Home Screen
                      </strong>
                      , then tap <strong className="text-[#16201B] dark:text-[#F6F1E7]">Add</strong>.{' '}
                      <span className="text-[#55665D] dark:text-[#A9C7B3] block mt-0.5 text-[11px]">
                        Don&apos;t see it? Scroll to the bottom of the Share menu and tap{' '}
                        <strong>More</strong> or <strong>Edit Actions</strong> to turn it on.
                      </span>
                    </span>
                  </li>
                </ol>

                <button
                  type="button"
                  onClick={handleCopySafariLink}
                  className="w-full py-2.5 px-3 rounded-full bg-[#C3D8C9]/65 dark:bg-[#174A32] hover:bg-[#A9C7B3]/70 dark:hover:bg-[#2E7050]/60 border border-[#A9C7B3] dark:border-[#2E7050] text-[#1F5C3F] dark:text-[#C3D8C9] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Link Copied! Paste in Safari</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Web Link for Safari</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <ol className="mt-4 space-y-2.5 text-xs text-[#2E4036] dark:text-[#C3D8C9] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#C3D8C9] dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Open this link in <strong className="text-[#16201B] dark:text-[#F6F1E7]">{isAndroid ? 'Google Chrome or Edge' : 'Chrome or Edge'}</strong> (if you opened it inside WhatsApp, tap <strong>⋮ → Open in Chrome</strong> first).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#C3D8C9] dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span className="flex items-center flex-wrap gap-1">
                    Tap the browser menu <MoreVertical className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#A9C7B3] inline" /> in the top-right corner.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#C3D8C9] dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>
                    Tap <strong className="text-[#16201B] dark:text-[#F6F1E7]">Install app</strong> (or <strong className="text-[#16201B] dark:text-[#F6F1E7]">Add to Home screen</strong>) to download EcoCarry to your phone.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-4 w-full py-2.5 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
