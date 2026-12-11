import React from 'react';
import { useGreenBag } from '../context/GreenBagContext';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toastMessage } = useGreenBag();

  if (!toastMessage) return null;

  return (
    <div className="fixed top-18 left-1/2 -translate-x-1/2 z-[80] max-w-sm w-[90%] pointer-events-none transition-all duration-300">
      <div
        className={`p-3.5 rounded-2xl shadow-tactile-fab border flex items-center gap-2.5 backdrop-blur-md ${
          toastMessage.type === 'warning'
            ? 'bg-[#F2C14E]/95 dark:bg-[#2F2815]/95 border-[#F2C14E] text-[#16201B] dark:text-[#F2C14E]'
            : toastMessage.type === 'info'
            ? 'bg-[#EFE7D6]/95 dark:bg-[#233028]/95 border-[#DDD4C1] dark:border-[#2E4238] text-[#16201B] dark:text-[#F6F1E7]'
            : 'bg-[#1F5C3F]/95 dark:bg-[#174A32]/95 border-[#A9C7B3] text-[#F6F1E7]'
        }`}
      >
        {toastMessage.type === 'warning' ? (
          <AlertTriangle className="w-5 h-5 text-[#16201B] dark:text-[#F2C14E] shrink-0" />
        ) : toastMessage.type === 'info' ? (
          <Info className="w-5 h-5 text-[#1F5C3F] dark:text-[#A9C7B3] shrink-0" />
        ) : (
          <CheckCircle2 className="w-5 h-5 text-[#8DBF4C] shrink-0" />
        )}
        <p className="text-xs font-bold leading-tight">{toastMessage.text}</p>
      </div>
    </div>
  );
};
