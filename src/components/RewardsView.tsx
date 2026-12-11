import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import { useGreenBag } from '../context/GreenBagContext';
import {
  Sparkles,
  Check,
  Award,
  X,
  CheckCircle2,
  Clock,
  Tag,
  PartyPopper,
  RotateCcw,
} from 'lucide-react';
import { RewardVoucher } from '../types/greenbag';

export const RewardsView: React.FC = () => {
  const {
    stampSlots,
    loyaltyTotalUses,
    loyaltyCompletedCards,
    triggerLoyaltyCelebration,
    startNextLoyaltyCard,
    user,
    userVouchers,
  } = useGreenBag();
  const [selectedVoucherForModal, setSelectedVoucherForModal] = useState<RewardVoucher | null>(null);
  const [isCelebratingCard, setIsCelebratingCard] = useState(false);

  const visibleStamps = stampSlots.slice(0, 5);
  const stampedCount = visibleStamps.filter((s) => s.isStamped).length;
  const isCardComplete = stampedCount >= 5;
  const currentCardNumber = isCardComplete
    ? Math.max(1, loyaltyCompletedCards)
    : loyaltyCompletedCards + 1;
  const linkedBagsSaved = Math.max(user.bagsSavedTotal, loyaltyTotalUses);
  const linkedCo2Kg = Number(Math.max(user.co2SavedKg, linkedBagsSaved * 0.05).toFixed(2));
  const scansTowardNextStamp = isCardComplete ? 5 : linkedBagsSaved % 5;
  const scansLeftForNextStamp = isCardComplete ? 0 : 5 - scansTowardNextStamp;
  const scansInCurrentCard = isCardComplete ? 25 : linkedBagsSaved % 25;

  // Trigger subtle in-card confetti shimmer when opening a completed 5-stamp card
  useEffect(() => {
    if (!isCardComplete) {
      setIsCelebratingCard(false);
      return;
    }
    setIsCelebratingCard(true);
    try {
      confetti({
        particleCount: 38,
        spread: 65,
        origin: { y: 0.42 },
        colors: ['#1F5C3F', '#8DBF4C', '#F2C14E', '#D7263D', '#EFE7D6'],
      });
    } catch {
      // ignore
    }
  }, [isCardComplete]);

  return (
    <div className="space-y-6 pb-[calc(7.5rem+env(safe-area-inset-bottom,0px))] pt-2">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-xs font-bold text-[#2E4036] dark:text-[#C3D8C9] uppercase tracking-wider">
            Green Loyalty
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#16201B] dark:text-[#F6F1E7] tracking-tight truncate">
            Loyalty Stamp Card
          </h1>
        </div>
        <div className="flex items-center gap-1.5 bg-[#EFE7D6] dark:bg-[#233028] border border-[#DDD4C1] dark:border-[#8DBF4C]/40 px-3 py-1.5 rounded-full text-xs font-bold text-[#1F5C3F] dark:text-[#8DBF4C] shadow-tactile-sm shrink-0">
          <Award className="w-4 h-4 text-[#8F6500] dark:text-[#F2C14E]" />
          <span className="tabular-nums">{user.points} Eco Pts</span>
        </div>
      </div>

      {/* Featured 5-Stamp Card with Bunga Raya Red (#D7263D) Stamps & Bag Fabric (#EFE7D6) Surface */}
      <div
        className={`relative rounded-[22px] bg-[#EFE7D6] dark:bg-[#233028] p-5 shadow-tactile-md overflow-hidden transition-all duration-300 ${
          isCardComplete
            ? 'border-2 border-[#D7263D] shadow-kraft-glow'
            : 'border border-[#DDD4C1] dark:border-[#F2C14E]/35'
        }`}
      >
        <div className="absolute top-0 right-10 w-6 h-3 bg-[#F6F1E7] dark:bg-[#16201B] rounded-b-full border-b border-x border-[#DDD4C1] dark:border-[#2E4238]" />

        {/* Celebratory Shimmer & Floating Particles When 5/5 Completed */}
        {isCardComplete && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/45 dark:via-[#8DBF4C]/20 to-transparent animate-loyalty-shimmer" />
            <Sparkles
              className="w-4 h-4 text-[#F2C14E] absolute bottom-10 left-6 animate-loyalty-spark"
              style={{ animationDelay: '0s' }}
            />
            <Sparkles
              className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#8DBF4C] absolute bottom-12 right-8 animate-loyalty-spark"
              style={{ animationDelay: '0.9s' }}
            />
          </div>
        )}

        <div className="relative flex items-start justify-between mb-3">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-[#1F5C3F] dark:text-[#A9C7B3]">
              <span>APU Loyalty Card #{currentCardNumber}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-[#D7263D] dark:text-[#FF7D8E]">{stampedCount} of 5 Stamps</span>
              {linkedBagsSaved > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums text-[#2E4036] dark:text-[#C3D8C9]">
                    {linkedBagsSaved} Cashier Scans
                  </span>
                </>
              )}
            </div>
            <h2 className="text-lg font-extrabold text-[#16201B] dark:text-[#F6F1E7] mt-1 tracking-tight">
              {isCardComplete
                ? '5-Stamp Milestone Unlocked!'
                : 'Cashier Scan Loyalty Passport'}
            </h2>
            <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9]">
              {isCardComplete
                ? 'All 5 stamps opened (25 cashier scans)! Start your next 5-stamp card anytime.'
                : 'Every 5 cashier scans opens 1 Stamp (+1 Bag Saved & +50 Eco Pts each scan).'}
            </p>
          </div>
          <div className="relative w-10 h-10 shrink-0 rounded-full bg-[#F6F1E7] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] flex items-center justify-center text-[#8F6500] dark:text-[#F2C14E] shadow-tactile-sm">
            {isCardComplete && (
              <span className="absolute inset-0 rounded-full border-2 border-[#D7263D] animate-loyalty-ring" />
            )}
            {isCardComplete ? (
              <PartyPopper className="w-5 h-5 text-[#D7263D] dark:text-[#FF7D8E]" />
            ) : (
              <Sparkles className="w-5 h-5 fill-current" />
            )}
          </div>
        </div>

        {/* 5 Stamp Slots Grid — Bunga Raya Red (#D7263D) Stamp Seals */}
        <div className="relative grid grid-cols-5 gap-1.5 sm:gap-2.5 my-4">
          {visibleStamps.map((slot, idx) => {
            const isNextSlot = !slot.isStamped && slot.index === stampedCount + 1;
            return (
              <div
                key={`${slot.index}-${slot.isStamped ? 'stamped' : 'empty'}`}
                style={
                  slot.isStamped && isCelebratingCard
                    ? { animationDelay: `${idx * 85}ms` }
                    : undefined
                }
                className={`aspect-square rounded-2xl flex flex-col items-center justify-center p-1 relative transition-all ${
                  slot.isStamped
                    ? `bg-[#F6F1E7] dark:bg-[#1D2B24] border-2 border-[#D7263D] shadow-sm scale-[1.03] sm:scale-105 ${
                        slot.index === stampedCount || isCardComplete
                          ? 'animate-loyalty-stamp-pop'
                          : ''
                      }`
                    : isNextSlot
                    ? 'bg-[#F6F1E7]/90 dark:bg-[#1D2B24]/90 border-2 border-dashed border-[#1F5C3F]/65 dark:border-[#A9C7B3]/65'
                    : 'bg-[#F6F1E7]/65 dark:bg-[#1D2B24]/60 border-2 border-dashed border-[#DDD4C1] dark:border-[#2E4238]'
                }`}
              >
                {slot.isStamped ? (
                  <>
                    <div className="w-8 h-8 rounded-full bg-[#D7263D] text-white flex items-center justify-center shadow-inner">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                    <span className="text-[9px] font-extrabold text-[#D7263D] dark:text-[#FF7D8E] mt-0.5 tabular-nums">
                      #{slot.index}
                    </span>
                  </>
                ) : isNextSlot ? (
                  <>
                    <span className="text-xs font-extrabold text-[#1F5C3F] dark:text-[#8DBF4C] tabular-nums">
                      {scansTowardNextStamp}/5
                    </span>
                    <span className="text-[9px] font-bold text-[#55665D] dark:text-[#A9C7B3]">
                      scans
                    </span>
                  </>
                ) : (
                  <span className="text-xs font-extrabold text-[#55665D] dark:text-[#A9C7B3] tabular-nums">
                    {slot.index * 5}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Progress, Sustainability Impact Link & Milestone Celebration Controls */}
        <div className="relative pt-2.5 border-t border-[#DDD4C1] dark:border-[#2E4238] space-y-2.5">
          <div className="rounded-xl bg-[#F6F1E7]/85 dark:bg-[#1D2B24]/90 border border-[#DDD4C1] dark:border-[#2E4238] px-3 py-2 flex items-center justify-between flex-wrap gap-1.5 text-[11px]">
            <span className="font-bold text-[#16201B] dark:text-[#F6F1E7]">
              Personal Impact Linked
            </span>
            <span className="font-extrabold text-[#1F5C3F] dark:text-[#8DBF4C] tabular-nums">
              {linkedBagsSaved} {linkedBagsSaved === 1 ? 'Bag' : 'Bags'} Saved · {linkedCo2Kg} kg CO₂
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#2E4036] dark:text-[#C3D8C9] font-semibold">
              {isCardComplete
                ? `Card #${currentCardNumber} completed — ${currentCardNumber * 25} cashier scans!`
                : `${scansLeftForNextStamp} more cashier scan${
                    scansLeftForNextStamp === 1 ? '' : 's'
                  } to open Stamp #${stampedCount + 1}`}
            </span>
            <span className="text-[11px] font-bold text-[#1F5C3F] dark:text-[#A9C7B3] tabular-nums">
              {scansInCurrentCard}/25 scans
            </span>
          </div>

          {(isCardComplete || loyaltyCompletedCards > 0) && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  triggerLoyaltyCelebration(
                    Math.max(25, loyaltyCompletedCards * 25 || 25),
                    Math.max(1, loyaltyCompletedCards || 1)
                  )
                }
                className="flex-1 min-h-[44px] py-2 px-4 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold flex items-center justify-center gap-1.5 shadow-tactile-sm active:scale-[0.98] transition-all"
              >
                <PartyPopper className="w-4 h-4 text-[#F2C14E]" />
                <span>Play Milestone Celebration</span>
              </button>

              {isCardComplete && (
                <button
                  type="button"
                  onClick={startNextLoyaltyCard}
                  className="min-h-[44px] py-2 px-4 rounded-full bg-[#F6F1E7] dark:bg-[#1D2B24] hover:bg-white dark:hover:bg-[#22342B] border border-[#D7263D] text-[#16201B] dark:text-[#F6F1E7] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#D7263D] dark:text-[#FF7D8E]" />
                  <span>Start Next 5-Stamp Card</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* User's Issued Single-Use Vouchers (Pandan #8DBF4C reward highlights) */}
      {userVouchers.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#16201B] dark:text-[#F6F1E7] tracking-tight">
                My Single-Use Vouchers
              </h2>
              <span className="w-5 h-5 rounded-full bg-[#1F5C3F] text-[#F6F1E7] text-[11px] font-bold flex items-center justify-center">
                {userVouchers.length}
              </span>
            </div>
            <span className="text-xs text-[#55665D] dark:text-[#A9C7B3] font-medium">Server verified</span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {userVouchers.map((voucher) => (
              <div
                key={voucher.id}
                onClick={() => setSelectedVoucherForModal(voucher)}
                className="p-3.5 rounded-2xl bg-white/85 dark:bg-[#1D2B24] border border-[#8DBF4C]/55 dark:border-[#8DBF4C]/35 hover:border-[#1F5C3F] dark:hover:border-[#8DBF4C] shadow-tactile-sm cursor-pointer transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#8DBF4C]/22 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#8DBF4C] flex items-center justify-center">
                    <Tag className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7] block group-hover:text-[#1F5C3F] dark:group-hover:text-[#8DBF4C]">
                      {voucher.rewardName}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-[#1F5C3F] dark:text-[#8DBF4C]">
                      {voucher.code}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#C3D8C9]/65 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] uppercase">
                    Single-Use Code
                  </span>
                  <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block mt-0.5">
                    Exp: {new Date(voucher.expiresAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Voucher Modal Sheet */}
      {selectedVoucherForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#16201B]/65 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-[24px] bg-[#F6F1E7] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-6 shadow-tactile-fab relative">
            <button
              onClick={() => setSelectedVoucherForModal(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-[#C3D8C9]/55 dark:hover:bg-[#174A32] text-[#2E4036] dark:text-[#C3D8C9]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#1F5C3F] dark:text-[#8DBF4C] bg-[#8DBF4C]/25 dark:bg-[#174A32] px-2.5 py-1 rounded-full">
                Single-Use Campus Voucher
              </span>
              <h3 className="text-lg font-extrabold text-[#16201B] dark:text-[#F6F1E7] mt-2">
                {selectedVoucherForModal.rewardName}
              </h3>
              <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-0.5">
                Issued to: {selectedVoucherForModal.studentName}
              </p>

              {/* QR Voucher Code Box — keep QR surface high-contrast Canvas Cream for cashier scanner reliability */}
              <div className="my-5 p-4 rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] flex flex-col items-center justify-center shadow-inner">
                <div className="p-3 bg-[#F6F1E7] rounded-xl border border-[#DDD4C1] flex flex-col items-center justify-center">
                  <QRCodeSVG
                    value={`ECOCARRY:VOUCHER:${selectedVoucherForModal.code}`}
                    size={136}
                    bgColor="#F6F1E7"
                    fgColor="#1F5C3F"
                    level="M"
                  />
                </div>
                <span className="text-xs font-mono font-bold text-[#1F5C3F] dark:text-[#8DBF4C] tracking-widest mt-3 bg-[#C3D8C9]/55 dark:bg-[#174A32] px-3 py-1 rounded-full">
                  {selectedVoucherForModal.code}
                </span>
                <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] mt-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Valid until {new Date(selectedVoucherForModal.expiresAt).toLocaleDateString()}
                </span>
              </div>

              <div className="text-left bg-[#C3D8C9]/45 dark:bg-[#174A32] p-3 rounded-xl border border-[#DDD4C1] dark:border-[#2E7050] text-xs space-y-1 mb-4">
                <div className="flex items-center gap-1.5 font-bold text-[#1F5C3F] dark:text-[#A9C7B3]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7050] dark:text-[#8DBF4C]" />
                  <span>Verified Single-Use Token</span>
                </div>
                <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9]">
                  Present this unique voucher code to cashier before payment. Once redeemed, it will be marked complete.
                </p>
              </div>

              <button
                onClick={() => setSelectedVoucherForModal(null)}
                className="w-full py-3.5 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold transition-all shadow-tactile-sm"
              >
                Done / Back to Stamps
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
