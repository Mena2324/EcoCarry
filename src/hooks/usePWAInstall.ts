import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isIPad, setIsIPad] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isInAppBrowser, setIsInAppBrowser] = useState(false);
  const [isIOSNonSafari, setIsIOSNonSafari] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent || '';
    const lowerUa = ua.toLowerCase();
    const isTouchMac =
      window.navigator.platform === 'MacIntel' && (window.navigator.maxTouchPoints || 0) > 1;
    const iosDetected = /iphone|ipad|ipod/.test(lowerUa) || isTouchMac;
    const ipadDetected = /ipad/.test(lowerUa) || isTouchMac;

    const inAppDetected =
      /fban|fbav|fb_iab|instagram|whatsapp|line|snapchat|micromessenger|twitter|linkedin|gsa\/|telegram|tiktok|bytedance/i.test(
        lowerUa
      );
    const iosNonSafariDetected =
      iosDetected && /crios|fxios|edgios|opios|yabrowser|duckduckgo/i.test(lowerUa);

    setIsIOS(iosDetected);
    setIsIPad(ipadDetected);
    setIsAndroid(/android/.test(lowerUa));
    setIsInAppBrowser(inAppDetected);
    setIsIOSNonSafari(iosNonSafariDetected);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    isIPad,
    isAndroid,
    isInAppBrowser,
    isIOSNonSafari,
    install,
  };
}
