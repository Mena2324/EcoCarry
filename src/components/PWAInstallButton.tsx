import React, { useState } from 'react';
import { Download, Smartphone, Share, MoreVertical, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'banner';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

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

  return (
    <>
      {variant === 'banner' ? (
        <button
          type="button"
          onClick={handleClick}
          className="w-full rounded-[18px] bg-[#def3e3] border border-[#4A943E]/35 hover:border-[#186049] px-4 py-3 text-left flex items-center justify-between gap-3 transition-all shadow-tactile-sm active:scale-[0.99]"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#186049] text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4 text-[#93d8bb]" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-[#14261C] leading-tight">
                {isInstallable ? 'Install EcoCarry App' : 'Download EcoCarry to Home Screen'}
              </p>
              <p className="text-[11px] text-[#2D3E35] leading-snug mt-0.5">
                {isIOS
                  ? 'Add to iPhone / iPad via Safari — no App Store needed'
                  : 'Install directly on Android or desktop — no Google Play needed'}
              </p>
            </div>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-[#186049] text-white px-3 py-1.5 text-[11px] font-bold">
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          title="Install EcoCarry App on your device"
          className="flex items-center gap-1.5 bg-[#186049] hover:bg-[#004734] text-white px-2.5 py-1.5 rounded-full transition-all shadow-tactile-sm active:scale-95"
        >
          <Download className="w-3.5 h-3.5 text-[#93d8bb]" />
          <span className="font-bold text-[11px]">Install</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-[24px] bg-[#FAF9F5] border border-[#E2DEC2] p-5 shadow-2xl text-[#14261C]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E2DEC2]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#186049] text-white flex items-center justify-center">
                  <Smartphone className="w-4 h-4 text-[#93d8bb]" />
                </div>
                <h3 className="text-sm font-extrabold">
                  {isIOS ? 'Install on iPhone / iPad' : 'Install EcoCarry on Phone'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-full text-[#707974] hover:text-[#14261C] hover:bg-[#def3e3]"
                aria-label="Close install instructions"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-xs text-[#2D3E35] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#def3e3] text-[#186049] font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Make sure this page is open in <strong>Safari</strong> (not WhatsApp or Instagram in-app browser).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#def3e3] text-[#186049] font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span className="flex items-center flex-wrap gap-1">
                    Tap the <strong>Share</strong> icon <Share className="w-3.5 h-3.5 text-[#186049] inline" /> at the bottom of Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#def3e3] text-[#186049] font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-xs text-[#2D3E35] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#def3e3] text-[#186049] font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Open this link in <strong>{isAndroid ? 'Google Chrome or Edge' : 'Chrome or Edge'}</strong> (if you opened it inside WhatsApp, tap <strong>⋮ → Open in Chrome</strong> first).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#def3e3] text-[#186049] font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span className="flex items-center flex-wrap gap-1">
                    Tap the browser menu <MoreVertical className="w-3.5 h-3.5 text-[#186049] inline" /> in the top-right corner.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#def3e3] text-[#186049] font-extrabold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>
                    Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>) to download EcoCarry to your phone.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full py-2.5 rounded-full bg-[#186049] hover:bg-[#004734] text-white text-xs font-bold transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
