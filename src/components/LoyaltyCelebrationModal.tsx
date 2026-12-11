import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { useGreenBag } from '../context/GreenBagContext';
import { Award, Check, Leaf, RotateCcw, Sparkles, Trophy, X } from 'lucide-react';

export const LoyaltyCelebrationModal: React.FC = () => {
  const {
    loyaltyCelebration,
    closeLoyaltyCelebration,
    startNextLoyaltyCard,
    setActiveTab,
    stampSlots,
  } = useGreenBag();

  const [revealedCount, setRevealedCount] = useState(0);
  const [isResettingCard, setIsResettingCard] = useState(false);

  const isOpen = Boolean(loyaltyCelebration?.isOpen);
  const usesCount = loyaltyCelebration?.usesCount ?? 5;
  const cardNumber = loyaltyCelebration?.cardNumber ?? 1;
  const isFullCardCurrentlyDisplayed = stampSlots.slice(0, 5).every((s) => s.isStamped);

  useEffect(() => {
    if (!isOpen) {
      setRevealedCount(0);
      return;
    }

    // Sequential stamp pop-in wave (#1 -> #5)
    setRevealedCount(0);
    const timers: number[] = [];
    for (let i = 1; i <= 5; i += 1) {
      timers.push(
        window.setTimeout(() => {
          setRevealedCount(i);
        }, i * 140)
      );
    }

    // Dual-cannon + finale confetti choreography
    const fireConfetti = () => {
      try {
        confetti({
          particleCount: 45,
          angle: 60,
          spread: 58,
          origin: { x: 0.12, y: 0.65 },
          colors: ['#1F5C3F', '#8DBF4C', '#F2C14E', '#D7263D', '#EFE7D6'],
        });
        confetti({
          particleCount: 45,
          angle: 120,
          spread: 58,
          origin: { x: 0.88, y: 0.65 },
          colors: ['#1F5C3F', '#8DBF4C', '#F2C14E', '#D7263D', '#EFE7D6'],
        });
      } catch {
        // Ignore in headless/non-canvas environments
      }
    };

    fireConfetti();
    const finaleTimer = window.setTimeout(() => {
      try {
        confetti({
          particleCount: 70,
          spread: 90,
          origin: { y: 0.45 },
          colors: ['#1F5C3F', '#8DBF4C', '#F2C14E', '#D7263D', '#EFE7D6'],
        });
      } catch {
        // Ignore
      }
    }, 680);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(finaleTimer);
    };
  }, [isOpen, usesCount, cardNumber]);

  if (!isOpen || !loyaltyCelebration) return null;

  const handleViewStampCard = () => {
    closeLoyaltyCelebration();
    setActiveTab('rewards');
  };

  const handleStartNext = async () => {
    if (!isFullCardCurrentlyDisplayed) {
      closeLoyaltyCelebration();
      setActiveTab('rewards');
      return;
    }
    setIsResettingCard(true);
    await startNextLoyaltyCard();
    setIsResettingCard(false);
    setActiveTab('rewards');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16201B]/70 backdrop-blur-sm p-4"
      onClick={closeLoyaltyCelebration}
      role="dialog"
      aria-modal="true"
      aria-labelledby="loyalty-celebration-title"
    >
      <div
        className="relative w-full max-w-sm rounded-[28px] bg-[#F6F1E7] dark:bg-[#1D2B24] border-2 border-[#D7263D]/70 p-6 shadow-tactile-fab overflow-hidden animate-loyalty-modal text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle Diagonal Foil Shimmer Across Card */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/55 dark:via-white/10 to-transparent animate-loyalty-shimmer" />
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={closeLoyaltyCelebration}
          aria-label="Close milestone celebration"
          className="absolute top-3.5 right-3.5 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[#2E4036] dark:text-[#C3D8C9] hover:bg-[#EFE7D6] dark:hover:bg-[#233028] transition-colors z-10 focus-visible:outline-2 focus-visible:outline-[#1F5C3F] dark:focus-visible:outline-[#A9C7B3]"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Expanding Seal & Radial Burst */}
        <div className="relative mx-auto w-24 h-24 flex items-center justify-center mt-1 mb-4">
          <div className="absolute inset-0 rounded-full border-2 border-[#F2C14E]/65 animate-loyalty-ring" />
          <div
            className="absolute inset-2 rounded-full border-2 border-[#1F5C3F]/45 dark:border-[#A9C7B3]/45 animate-loyalty-ring"
            style={{ animationDelay: '0.6s' }}
          />
          <Leaf
            className="w-4 h-4 text-[#8DBF4C] absolute -top-1 -left-2 animate-loyalty-spark"
            style={{ animationDelay: '0.1s' }}
          />
          <Sparkles
            className="w-4 h-4 text-[#F2C14E] absolute -top-1 -right-2 animate-loyalty-spark"
            style={{ animationDelay: '0.7s' }}
          />
          <div className="relative w-20 h-20 rounded-full bg-[#F2C14E] text-[#16201B] flex flex-col items-center justify-center shadow-lg border-4 border-[#EFE7D6] dark:border-[#2E4238]">
            <Trophy className="w-7 h-7" />
            <span className="text-[11px] font-extrabold tracking-tight tabular-nums leading-none mt-0.5">
              {usesCount} SCANS
            </span>
          </div>
        </div>

        {/* Milestone Copy */}
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#1F5C3F] dark:text-[#A9C7B3]">
          Green Loyalty Milestone · 5 Scans Per Stamp
        </p>
        <h2
          id="loyalty-celebration-title"
          className="text-2xl font-extrabold text-[#16201B] dark:text-[#F6F1E7] tracking-tight mt-1 text-balance"
        >
          5-Stamp Card Completed!
        </h2>
        <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-1.5 leading-relaxed">
          Amazing habit! You reached{' '}
          <strong className="text-[#16201B] dark:text-[#F6F1E7] tabular-nums">{usesCount} cashier scans</strong> and
          opened all 5 stamps on Loyalty Card #{cardNumber}.
        </p>

        {/* Sequential 5-Stamp Finale Row — Bunga Raya Red #D7263D Stamp Seals */}
        <div className="my-5 rounded-2xl bg-[#EFE7D6] dark:bg-[#233028] border border-[#DDD4C1] dark:border-[#2E4238] p-3.5 relative overflow-hidden">
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((idx) => {
              const isRevealed = revealedCount >= idx;
              return (
                <div
                  key={idx}
                  className={`aspect-square rounded-xl flex flex-col items-center justify-center transition-all duration-200 ${
                    isRevealed
                      ? 'bg-[#F6F1E7] dark:bg-[#22342B] border-2 border-[#D7263D] shadow-sm animate-loyalty-stamp-pop'
                      : 'bg-[#F6F1E7]/45 dark:bg-[#16201B]/60 border border-dashed border-[#D7263D]/40 opacity-50'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center ${
                      isRevealed ? 'bg-[#D7263D] text-white' : 'bg-[#DDD4C1] dark:bg-[#2E4238] text-[#55665D] dark:text-[#A9C7B3]'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                  <span className="text-[9px] font-extrabold text-[#16201B] dark:text-[#F6F1E7] mt-0.5 tabular-nums">
                    #{idx}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quantitative Celebration Metrics */}
        <div className="grid grid-cols-3 border-y border-[#DDD4C1] dark:border-[#2E4238] py-3 mb-5 text-center">
          <div>
            <p className="text-base font-extrabold text-[#16201B] dark:text-[#F6F1E7] tabular-nums">{usesCount}</p>
            <p className="text-[11px] font-semibold text-[#55665D] dark:text-[#A9C7B3]">Total Scans</p>
          </div>
          <div className="border-x border-[#DDD4C1] dark:border-[#2E4238]">
            <p className="text-base font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3] tabular-nums">#{cardNumber}</p>
            <p className="text-[11px] font-semibold text-[#55665D] dark:text-[#A9C7B3]">Card Done</p>
          </div>
          <div>
            <p className="text-base font-extrabold text-[#1F5C3F] dark:text-[#8DBF4C] tabular-nums">+250</p>
            <p className="text-[11px] font-semibold text-[#55665D] dark:text-[#A9C7B3]">Eco Pts/Card</p>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleStartNext}
            disabled={isResettingCard}
            className="w-full min-h-[44px] py-3 px-4 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-xs font-extrabold flex items-center justify-center gap-2 shadow-tactile-sm active:scale-[0.98] transition-all focus-visible:outline-2 focus-visible:outline-[#1F5C3F]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>
              {isResettingCard
                ? 'Preparing Next Card...'
                : isFullCardCurrentlyDisplayed
                ? `Start Next 5-Stamp Card (#${cardNumber + 1})`
                : 'Keep Collecting Next Stamps'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleViewStampCard}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-full bg-[#EFE7D6] dark:bg-[#233028] hover:bg-[#DDD4C1]/60 dark:hover:bg-[#2E4238] text-[#16201B] dark:text-[#F6F1E7] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#1F5C3F]"
          >
            <Award className="w-4 h-4 text-[#8F6500] dark:text-[#F2C14E]" />
            <span>View Loyalty Stamp Card</span>
          </button>
        </div>
      </div>
    </div>
  );
};
