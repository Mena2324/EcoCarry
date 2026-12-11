import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-[#F2C14E] px-3.5 py-1.5 text-xs font-bold text-[#16201B] shadow-lg border border-[#16201B]/10">
      <WifiOff className="w-3.5 h-3.5" />
      <span>Offline Mode — Cached app shell active</span>
    </div>
  );
};
