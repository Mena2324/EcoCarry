import React, { useState } from 'react';
import { useGreenBag } from '../context/GreenBagContext';
import {
  X,
  MapPin,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  Clock,
  Tag,
  AlertTriangle,
} from 'lucide-react';

export const BagDetailsModal: React.FC = () => {
  const {
    selectedBagDetails,
    setSelectedBagDetails,
    setIsScannerOpen,
    setScannerMode,
    setPreselectedBagIdForReturn,
    reportBagAsMissing,
  } = useGreenBag();

  const [isConfirmingMissing, setIsConfirmingMissing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!selectedBagDetails) return null;

  const bag = selectedBagDetails;

  const handleReturnFromDetails = () => {
    setPreselectedBagIdForReturn(bag.id);
    setScannerMode('return');
    setSelectedBagDetails(null);
    setIsScannerOpen(true);
  };

  const handleReportMissing = async () => {
    setIsSubmitting(true);
    const success = await reportBagAsMissing(bag.id, 'Reported lost/missing by student');
    setIsSubmitting(false);
    if (success) {
      setSelectedBagDetails(null);
      setIsConfirmingMissing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#16201B]/65 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-[24px] bg-[#F6F1E7] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-6 shadow-tactile-fab relative">
        <button
          onClick={() => {
            setSelectedBagDetails(null);
            setIsConfirmingMissing(false);
          }}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-[#C3D8C9]/55 dark:hover:bg-[#174A32] text-[#2E4036] dark:text-[#C3D8C9] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Bag Header */}
        <div className="text-center pb-4 border-b border-[#DDD4C1] dark:border-[#2E4238]">
          <div className="w-14 h-14 rounded-2xl bg-[#C3D8C9]/55 dark:bg-[#174A32] border border-[#DDD4C1] dark:border-[#2E7050] flex items-center justify-center mx-auto mb-2 text-[#1F5C3F] dark:text-[#A9C7B3] shadow-sm">
            <Tag className="w-7 h-7" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E7050] dark:text-[#8DBF4C] bg-[#C3D8C9]/60 dark:bg-[#174A32] px-2.5 py-0.5 rounded-full">
            Active Loan
          </span>
          <h2 className="text-xl font-extrabold text-[#16201B] dark:text-[#F6F1E7] mt-1.5">{bag.bagNumber}</h2>
          <div className="flex items-center justify-center gap-1.5 mt-1 flex-wrap">
            <p className="text-xs font-semibold text-[#2E4036] dark:text-[#C3D8C9]">{bag.type}</p>
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                bag.type === 'EcoCarry Collector’s Edition'
                  ? 'bg-[#F2C14E]/22 dark:bg-[#2F2815] text-[#8F6500] dark:text-[#F2C14E] border-[#F2C14E]/60'
                  : 'bg-[#C3D8C9]/55 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] border-[#A9C7B3]/60 dark:border-[#2E7050]'
              }`}
            >
              {bag.type === 'EcoCarry Collector’s Edition' ? 'Special Bag' : 'Reliable'}
            </span>
          </div>
        </div>

        {/* Confirmation Screen for Reporting Missing */}
        {isConfirmingMissing ? (
          <div className="py-4 space-y-3">
            <div className="p-3.5 rounded-xl bg-[#F2C14E]/22 dark:bg-[#2F2815] border border-[#F2C14E] text-[#16201B] dark:text-[#F6F1E7]">
              <div className="flex items-center gap-2 text-[#8F6500] dark:text-[#F2C14E] font-bold text-xs mb-1">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Report Bag as Missing</span>
              </div>
              <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] leading-relaxed">
                If this bag was misplaced or lost, confirming will unlink it from your account and mark
                bag <strong>#{bag.bagNumber}</strong> as missing in university inventory. It cannot be used
                or borrowed again until recovered.
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <button
                onClick={handleReportMissing}
                disabled={isSubmitting}
                className="w-full py-3 rounded-full bg-[#F2C14E] hover:bg-[#e0b03b] text-[#16201B] text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
              >
                {isSubmitting ? 'Reporting...' : 'Confirm: Mark as Missing'}
              </button>
              <button
                onClick={() => setIsConfirmingMissing(false)}
                className="w-full py-2.5 rounded-full bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-[#2E4036] dark:text-[#C3D8C9] text-xs font-semibold hover:bg-[#EFE7D6] dark:hover:bg-[#174A32]"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Detailed Stats */}
            <div className="py-4 space-y-2.5 text-xs text-[#2E4036] dark:text-[#C3D8C9]">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#C3D8C9]/45 dark:bg-[#174A32] border border-[#DDD4C1]/80 dark:border-[#2E7050]">
                <span className="flex items-center gap-1.5 font-medium">
                  <Sparkles className="w-3.5 h-3.5 text-[#2E7050] dark:text-[#8DBF4C]" /> Return Policy
                </span>
                <span className="font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3]">Keep as long as needed</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/80 dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238]">
                <span className="flex items-center gap-1.5 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#A9C7B3]" /> Origin Station
                </span>
                <span className="font-bold text-[#16201B] dark:text-[#F6F1E7] text-right truncate max-w-[160px]">
                  {bag.borrowedStationName}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/80 dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238]">
                <span className="flex items-center gap-1.5 font-medium">
                  <Clock className="w-3.5 h-3.5 text-[#55665D] dark:text-[#A9C7B3]" /> Borrowed On
                </span>
                <span className="font-bold text-[#16201B] dark:text-[#F6F1E7]">{bag.borrowedAt}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/80 dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238]">
                <span className="flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2E7050] dark:text-[#8DBF4C]" /> UV-C Sanitization
                </span>
                <span className="font-bold text-[#1F5C3F] dark:text-[#A9C7B3]">{bag.washCount} cycles certified</span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#EFE7D6] dark:bg-[#233028] border border-[#DDD4C1] dark:border-[#F2C14E]/35">
                <span className="flex items-center gap-1.5 font-medium text-[#1F5C3F] dark:text-[#A9C7B3]">
                  <Sparkles className="w-3.5 h-3.5 text-[#8F6500] dark:text-[#F2C14E]" /> Single-Use Offset
                </span>
                <span className="font-extrabold text-[#1F5C3F] dark:text-[#8DBF4C]">+{bag.co2SavedGrams}g CO₂ avoided</span>
              </div>
            </div>

            {/* Buttons */}
            <div className="pt-2 space-y-2">
              <button
                onClick={handleReturnFromDetails}
                className="w-full py-3.5 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold flex items-center justify-center gap-1.5 shadow-tactile-sm transition-all"
              >
                <RotateCcw className="w-4 h-4" /> Return Bag to Campus Kiosk
              </button>

              <button
                onClick={() => setIsConfirmingMissing(true)}
                className="w-full py-2.5 rounded-full bg-white/80 dark:bg-[#22342B] hover:bg-[#F2C14E]/22 dark:hover:bg-[#2F2815] text-[#8F6500] dark:text-[#F2C14E] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-bold transition-all flex items-center justify-center gap-1"
              >
                <AlertTriangle className="w-3.5 h-3.5" /> Report as Missing
              </button>

              <button
                onClick={() => setSelectedBagDetails(null)}
                className="w-full py-2 rounded-full text-[#55665D] dark:text-[#A9C7B3] hover:text-[#16201B] dark:hover:text-[#F6F1E7] text-xs font-semibold transition-all"
              >
                Keep Carrying
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
