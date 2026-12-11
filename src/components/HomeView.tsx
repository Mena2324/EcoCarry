import React, { useState } from 'react';
import { useGreenBag } from '../context/GreenBagContext';
import { CollaborationOffer } from '../types/greenbag';
import { CollaborationOfferModal } from './CollaborationOfferModal';
import {
  Leaf,
  RotateCcw,
  PlusCircle,
  MapPin,
  ChevronRight,
  Flame,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Zap,
  AlertTriangle,
  Tag,
  Play,
  Handshake,
  Plus,
  Pencil,
  Trash2,
  X,
  Camera,
  Landmark,
} from 'lucide-react';

interface OfferFormState {
  partnerName: string;
  title: string;
  description: string;
  discountBadge: string;
  promoCode: string;
  location: string;
  requirement: string;
  validUntil: string;
  accentTone: CollaborationOffer['accentTone'];
}

const DEFAULT_OFFER_FORM: OfferFormState = {
  partnerName: '',
  title: '',
  description: '',
  discountBadge: '15% OFF',
  promoCode: '',
  location: 'Student Activity Centre',
  requirement: 'Show EcoCarry bag or member pass',
  validUntil: 'Valid all semester',
  accentTone: 'forest',
};

export const HomeView: React.FC = () => {
  const {
    user,
    campusMetrics,
    activeBags,
    stations,
    offers,
    addOffer,
    updateOffer,
    deleteOffer,
    weeklyStories,
    currentWeeklyStory,
    setIsWeeklyStoryOpen,
    setWeeklyStoryStartInManage,
    isCurrentUserAdmin,
    stampSlots,
    loyaltyTotalUses,
    loyaltyCompletedCards,
    activities,
    activeEvents,
    setIsScannerOpen,
    setScannerMode,
    setPreselectedBagIdForReturn,
    setSelectedBagDetails,
    setActiveTab,
    setIsCashierDiscountOpen,
    myBagProofs,
    allBagProofs,
    setIsBagProofModalOpen,
    setSelectedProofIdForBank,
    setIsDevConsoleOpen,
    setDevConsoleInitialTab,
  } = useGreenBag();

  const [selectedOfferModal, setSelectedOfferModal] = useState<CollaborationOffer | null>(null);
  const [isOfferEditorOpen, setIsOfferEditorOpen] = useState(false);
  const [editingOfferId, setEditingOfferId] = useState<string | null>(null);
  const [offerForm, setOfferForm] = useState<OfferFormState>(DEFAULT_OFFER_FORM);
  const [isSavingOffer, setIsSavingOffer] = useState(false);

  const openAddOfferModal = () => {
    setEditingOfferId(null);
    setOfferForm(DEFAULT_OFFER_FORM);
    setIsOfferEditorOpen(true);
  };

  const openEditOfferModal = (offer: CollaborationOffer) => {
    setEditingOfferId(offer.id);
    setOfferForm({
      partnerName: offer.partnerName,
      title: offer.title,
      description: offer.description,
      discountBadge: offer.discountBadge,
      promoCode: offer.promoCode,
      location: offer.location,
      requirement: offer.requirement,
      validUntil: offer.validUntil,
      accentTone: offer.accentTone,
    });
    setIsOfferEditorOpen(true);
  };

  const handleSaveOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingOffer(true);
    const payload: Omit<CollaborationOffer, 'id'> = {
      partnerName: offerForm.partnerName.trim(),
      title: offerForm.title.trim(),
      description:
        offerForm.description.trim() ||
        'Bring your EcoCarry bag at checkout to redeem this partner offer.',
      discountBadge: offerForm.discountBadge.trim() || 'ECO PERK',
      promoCode: offerForm.promoCode.trim().toUpperCase() || 'ECOCARRY',
      location: offerForm.location.trim() || 'APU Campus',
      requirement: offerForm.requirement.trim() || 'Show EcoCarry bag',
      validUntil: offerForm.validUntil.trim() || 'Valid all semester',
      accentTone: offerForm.accentTone,
      isActive: true,
    };

    const ok = editingOfferId
      ? await updateOffer(editingOfferId, payload)
      : await addOffer(payload);
    setIsSavingOffer(false);
    if (ok) {
      setIsOfferEditorOpen(false);
      setEditingOfferId(null);
    }
  };

  const stampedCount = stampSlots.filter((s) => s.isStamped).length;
  const personalBagsSaved = Math.max(user.bagsSavedTotal, loyaltyTotalUses);
  const personalCo2Kg = Number(Math.max(user.co2SavedKg, personalBagsSaved * 0.05).toFixed(2));
  const scansTowardNextStamp = personalBagsSaved % 5;
  const scansNeededForNextStamp = 5 - scansTowardNextStamp;
  const nextTierTarget = personalBagsSaved < 15 ? 15 : 50;
  const nextTierLabel =
    personalBagsSaved >= 50
      ? 'Eco Champion Unlocked'
      : personalBagsSaved < 15
      ? `${15 - personalBagsSaved} to Green Guardian`
      : `${50 - personalBagsSaved} to Eco Champion`;
  const currentStampCardNumber =
    stampedCount >= 5 ? Math.max(1, loyaltyCompletedCards) : loyaltyCompletedCards + 1;

  const handleReturnDirect = (bagId: string) => {
    setPreselectedBagIdForReturn(bagId);
    setScannerMode('return');
    setIsScannerOpen(true);
  };

  const handleBorrowDirect = () => {
    setPreselectedBagIdForReturn(null);
    setScannerMode('borrow');
    setIsScannerOpen(true);
  };

  return (
    <div className="space-y-6 pb-[calc(7.5rem+env(safe-area-inset-bottom,0px))] pt-2">
      {/* Greeting Banner */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-xs font-bold text-[#2E4036] dark:text-[#C3D8C9] uppercase tracking-wider">
            Campus Eco Network
          </span>
          <h1 className="text-2xl font-extrabold text-[#16201B] dark:text-[#F6F1E7] tracking-tight truncate">
            Hi, {user.studentName.split(' ')[0]} 👋
          </h1>
        </div>
        <div className="flex items-center gap-1.5 bg-[#EFE7D6] dark:bg-[#233028] border border-[#DDD4C1] dark:border-[#F2C14E]/35 text-[#16201B] dark:text-[#F2C14E] px-3 py-1.5 rounded-full text-xs font-bold shadow-tactile-sm shrink-0">
          <Flame className="w-3.5 h-3.5 text-[#8F6500] dark:text-[#F2C14E] fill-[#F2C14E]" />
          <span>{user.activeStreak} Day Streak</span>
        </div>
      </div>

      {/* Weekly Character Video Story & Thought Card */}
      {weeklyStories.length > 0 && currentWeeklyStory ? (
        <div
          onClick={() => {
            setWeeklyStoryStartInManage(false);
            setIsWeeklyStoryOpen(true);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setWeeklyStoryStartInManage(false);
              setIsWeeklyStoryOpen(true);
            }
          }}
          className="w-full rounded-[22px] bg-[#16201B] dark:bg-[#174A32] border border-[#2E4238] text-[#F6F1E7] p-3.5 shadow-tactile-md flex items-center gap-3.5 cursor-pointer hover:bg-[#174A32] dark:hover:bg-[#1F5C3F] transition-colors group"
        >
          <div className="relative w-16 h-20 rounded-xl overflow-hidden shrink-0 border border-[#F6F1E7]/15">
            <img
              src={currentWeeklyStory.scenes[0]?.image}
              alt={currentWeeklyStory.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-[#16201B]/30 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full bg-[#EFE7D6] text-[#16201B] flex items-center justify-center shadow-md">
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              </div>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold text-[#8DBF4C] truncate">
              {currentWeeklyStory.weekLabel} · Weekly Eco Film
            </p>
            <h2 className="text-sm font-extrabold text-[#F6F1E7] leading-snug truncate mt-0.5">
              {currentWeeklyStory.title}
            </h2>
            <p className="text-[11px] text-[#C3D8C9] line-clamp-2 mt-0.5 leading-snug">
              {currentWeeklyStory.thoughtOfTheWeek}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {isCurrentUserAdmin && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setWeeklyStoryStartInManage(true);
                  setIsWeeklyStoryOpen(true);
                }}
                title="Add, edit or delete Weekly Eco Stories"
                aria-label="Manage weekly eco stories"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
              >
                <Pencil className="w-4 h-4 text-[#EFE7D6]" />
              </button>
            )}
            <ChevronRight className="w-4 h-4 text-[#A9C7B3] shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      ) : (
        isCurrentUserAdmin && (
          <div className="w-full rounded-[22px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-4 shadow-tactile-sm flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7]">
                No Weekly Eco Stories Published
              </p>
              <p className="text-[11px] text-[#55665D] dark:text-[#A9C7B3] truncate">
                Add a story episode to feature on the Home screen
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setWeeklyStoryStartInManage(true);
                setIsWeeklyStoryOpen(true);
              }}
              className="px-3.5 py-2 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-[#C3D8C9]" />
              <span>Add Story</span>
            </button>
          </div>
        )
      )}

      {/* Admin Notification: Pending Outside-Bag Photo Proofs or Bank Replies */}
      {isCurrentUserAdmin &&
        allBagProofs.filter((p) => p.status === 'pending' || p.status === 'bank_submitted').length > 0 && (
          <button
            type="button"
            onClick={() => {
              setDevConsoleInitialTab('proofs');
              setIsDevConsoleOpen(true);
            }}
            className="w-full p-3.5 rounded-[20px] bg-[#C3D8C9]/55 dark:bg-[#174A32] border border-[#A9C7B3] dark:border-[#2E7050] text-left flex items-center justify-between gap-3 shadow-tactile-sm hover:bg-[#C3D8C9]/75 dark:hover:bg-[#1F5C3F] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#1F5C3F] text-[#F6F1E7] flex items-center justify-center shrink-0">
                <Camera className="w-5 h-5 text-[#C3D8C9]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7] truncate">
                  {allBagProofs.filter((p) => p.status === 'pending' || p.status === 'bank_submitted').length}{' '}
                  Outside-Bag Photo Proof(s) Need Review
                </p>
                <p className="text-[11px] text-[#1F5C3F] dark:text-[#A9C7B3] truncate">
                  Tap to award points or request/pay bank details
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#1F5C3F] dark:text-[#A9C7B3] shrink-0" />
          </button>
        )}

      {/* User Notification: Admin Requested Bank Account Details for Cash Reward */}
      {myBagProofs.some((p) => p.status === 'bank_requested') && (() => {
        const reqProof = myBagProofs.find((p) => p.status === 'bank_requested')!;
        return (
          <button
            type="button"
            onClick={() => {
              setSelectedProofIdForBank(reqProof.id);
              setIsBagProofModalOpen(true);
            }}
            className="w-full p-4 rounded-[20px] bg-[#F2C14E]/22 dark:bg-[#2F2815] border border-[#F2C14E] text-left flex items-center justify-between gap-3 shadow-tactile-sm hover:bg-[#F2C14E]/35 dark:hover:bg-[#3A3018] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#F2C14E] text-[#16201B] flex items-center justify-center shrink-0">
                <Landmark className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#16201B] dark:text-[#F2C14E]">
                  Cash Reward Approved ({reqProof.cashAmountLabel || 'Cash'})
                </p>
                <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] truncate">
                  For {reqProof.placeName} · Tap to enter your bank account
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#16201B] dark:text-[#F2C14E] shrink-0" />
          </button>
        );
      })()}

      {/* Active Campus Event / Campaign Banner */}
      {activeEvents.length > 0 && (
        <div className="p-4 rounded-[22px] bg-gradient-to-r from-[#1F5C3F] to-[#174A32] text-[#F6F1E7] shadow-tactile-md relative overflow-hidden border border-[#2E7050] animate-fade-in">
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-32 h-32 bg-[#8DBF4C]/20 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#F6F1E7] text-[#1F5C3F]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8DBF4C] animate-pulse" />
                  CAMPUS EVENT ACTIVE
                </span>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#F2C14E] text-[#16201B] shadow-sm">
                  {activeEvents[0].badgeText}
                </span>
                {activeEvents[0].multiplier > 1 && (
                  <span className="text-[10px] font-bold text-[#8DBF4C] flex items-center gap-0.5">
                    <Zap className="w-3 h-3 text-[#F2C14E] fill-[#F2C14E]" />
                    {activeEvents[0].multiplier}x Points
                  </span>
                )}
              </div>
              <h3 className="text-base font-extrabold text-[#F6F1E7] tracking-tight">
                {activeEvents[0].title}
              </h3>
              <p className="text-xs text-[#C3D8C9] mt-1 leading-relaxed">
                {activeEvents[0].description}
              </p>
            </div>

            <button
              onClick={handleBorrowDirect}
              className="px-4 py-2 rounded-full bg-[#EFE7D6] hover:bg-[#F6F1E7] text-[#1F5C3F] text-xs font-bold transition-all shadow-tactile-sm shrink-0 self-start sm:self-center"
            >
              Scan & Join Event
            </button>
          </div>
        </div>
      )}

      {/* Hero Metric & Impact Card (Natural Bag Fabric #EFE7D6 with 20px radius) */}
      <div className="relative overflow-hidden rounded-[20px] bg-[#EFE7D6] dark:bg-[#233028] border border-[#DDD4C1] dark:border-[#F2C14E]/35 p-5 shadow-tactile-md">
        <div className="absolute -right-4 -bottom-6 text-[#1F5C3F]/10 dark:text-[#A9C7B3]/10 pointer-events-none">
          <Leaf className="w-40 h-40 transform rotate-12" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center justify-between flex-wrap gap-1.5 mb-3">
            <span className="text-[10px] font-bold tracking-wider uppercase text-[#1F5C3F] dark:text-[#A9C7B3] bg-[#F6F1E7]/90 dark:bg-[#16201B]/90 px-2.5 py-1 rounded-full border border-[#DDD4C1] dark:border-[#2E4238]">
              Personal Sustainability Impact
            </span>
            <div className="flex items-center gap-1 text-xs font-bold text-[#1F5C3F] dark:text-[#8DBF4C]">
              <Sparkles className="w-3.5 h-3.5 text-[#8F6500] dark:text-[#F2C14E]" />
              <span>{user.tier}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-2">
            <div className="min-w-0">
              <div className="flex items-baseline gap-1 flex-wrap">
                <span className="text-3xl sm:text-4xl font-extrabold text-[#1F5C3F] dark:text-[#8DBF4C] tracking-tight tabular-nums">
                  {personalBagsSaved}
                </span>
                <span className="text-xs font-bold text-[#2E4036] dark:text-[#C3D8C9]">
                  {personalBagsSaved === 1 ? 'bag saved' : 'bags saved'}
                </span>
              </div>
              <div className="mt-2 space-y-1">
                <div className="w-full bg-[#F6F1E7] dark:bg-[#16201B] h-2 rounded-full overflow-hidden border border-[#DDD4C1] dark:border-[#2E4238]">
                  <div
                    className="bg-[#8DBF4C] h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(100, (personalBagsSaved / nextTierTarget) * 100)}%`,
                    }}
                  />
                </div>
                <span className="block text-[11px] font-bold text-[#1F5C3F] dark:text-[#A9C7B3] truncate">
                  {nextTierLabel}
                </span>
              </div>
            </div>

            <div className="border-l border-[#DDD4C1] dark:border-[#2E4238] pl-3 sm:pl-4 flex flex-col justify-center min-w-0">
              <span className="text-xs text-[#2E4036] dark:text-[#C3D8C9] font-semibold">CO₂ Offset</span>
              <div className="flex items-baseline gap-1 flex-wrap">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#16201B] dark:text-[#F6F1E7] tabular-nums">
                  {personalCo2Kg}
                </span>
                <span className="text-xs font-bold text-[#2E7050] dark:text-[#8DBF4C]">kg avoided</span>
              </div>
              <span className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] mt-1 flex items-center gap-1 leading-tight">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#A9C7B3] shrink-0" />
                <span>5 scans = 1 stamp</span>
              </span>
            </div>
          </div>

          {/* Quick link connecting Sustainability Impact directly to Loyalty Stamp Card */}
          <div
            onClick={() => setActiveTab('rewards')}
            className="mt-4 pt-3 border-t border-[#DDD4C1] dark:border-[#2E4238] flex items-center justify-between gap-2 cursor-pointer hover:opacity-90 transition-opacity"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#1F5C3F] text-[#F6F1E7] flex items-center justify-center text-xs font-bold shrink-0 tabular-nums">
                {stampedCount}/5
              </div>
              <div className="min-w-0">
                <span className="block text-xs font-bold text-[#16201B] dark:text-[#F6F1E7] truncate">
                  {stampedCount >= 5
                    ? `Stamp Card #${currentStampCardNumber} completed! (${personalBagsSaved} scans)`
                    : `Stamp #${stampedCount + 1}: ${scansTowardNextStamp}/5 scans (${scansNeededForNextStamp} more)`}
                </span>
                <span className="block text-[10px] text-[#2E4036] dark:text-[#C3D8C9] truncate">
                  Every 5 cashier scans opens 1 stamp (+0.05 kg CO₂ each)
                </span>
              </div>
            </div>
            <span className="text-xs font-bold text-[#1F5C3F] dark:text-[#A9C7B3] flex items-center shrink-0">
              View Stamps <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>

      {/* Active Borrowed Bags Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-[#16201B] dark:text-[#F6F1E7] tracking-tight">
              Active Borrowed Bags
            </h2>
            <span className="w-5 h-5 rounded-full bg-[#1F5C3F] text-[#F6F1E7] text-[11px] font-bold flex items-center justify-center">
              {activeBags.length}
            </span>
          </div>
          <button
            onClick={handleBorrowDirect}
            className="text-xs font-bold text-[#1F5C3F] dark:text-[#A9C7B3] hover:underline flex items-center gap-1"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Borrow Another
          </button>
        </div>

        {activeBags.length === 0 ? (
          <div className="p-6 text-center rounded-[20px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] shadow-tactile-sm">
            <div className="w-12 h-12 rounded-full bg-[#C3D8C9]/55 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] flex items-center justify-center mx-auto mb-2">
              <Leaf className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-[#16201B] dark:text-[#F6F1E7]">No active bags linked yet</h3>
            <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-1 max-w-xs mx-auto">
              Scan a bag QR (#GB-0001 to #GB-0200) to activate your bag (+50 Pts) and unlock repeat Cashier QR &amp; 3rd-party photo rewards.
            </p>
            <button
              onClick={handleBorrowDirect}
              className="mt-4 px-5 py-2.5 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold transition-colors shadow-tactile-sm"
            >
              Activate Bag QR (+50 Pts)
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {activeBags.map((bag) => {
              return (
                <div
                  key={bag.id}
                  className="rounded-[20px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-4 shadow-tactile-sm hover:border-[#1F5C3F]/50 dark:hover:border-[#A9C7B3]/50 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-extrabold text-[#16201B] dark:text-[#F6F1E7]">
                          {bag.bagNumber}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#C3D8C9]/50 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#8DBF4C] border border-[#8DBF4C]/60 dark:border-[#8DBF4C]/40">
                          <CheckCircle2 className="w-3 h-3 text-[#2E7050] dark:text-[#8DBF4C]" /> Linked to Account
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                        <span className="text-xs font-semibold text-[#2E4036] dark:text-[#C3D8C9]">{bag.type}</span>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            bag.type === 'EcoCarry Collector’s Edition'
                              ? 'bg-[#F2C14E]/22 dark:bg-[#2F2815] text-[#8F6500] dark:text-[#F2C14E] border-[#F2C14E]/60'
                              : 'bg-[#C3D8C9]/55 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] border-[#A9C7B3]/60 dark:border-[#2E7050]'
                          }`}
                        >
                          {bag.type === 'EcoCarry Collector’s Edition' ? (
                            <>
                              <Sparkles className="w-2.5 h-2.5" /> Special Bag
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="w-2.5 h-2.5" /> Reliable
                            </>
                          )}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedBagDetails(bag)}
                      className="text-xs font-semibold text-[#1F5C3F] dark:text-[#A9C7B3] hover:bg-[#C3D8C9]/50 dark:hover:bg-[#174A32] px-2.5 py-1 rounded-full transition-colors"
                    >
                      Details
                    </button>
                  </div>

                  {/* Metadata Row */}
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-[#2E4036] dark:text-[#C3D8C9] bg-[#C3D8C9]/35 dark:bg-[#174A32]/60 p-2.5 rounded-xl border border-[#DDD4C1]/80 dark:border-[#2E4238]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#A9C7B3] shrink-0" />
                      <span className="truncate">{bag.borrowedStationName.split('(')[0]}</span>
                    </div>
                    <div className="flex items-center gap-1.5 justify-end min-w-0">
                      <Sparkles className="w-3.5 h-3.5 text-[#2E7050] dark:text-[#8DBF4C] shrink-0" />
                      <span className="font-semibold text-[11px] text-[#1F5C3F] dark:text-[#8DBF4C] truncate">+50 Pts / Scan</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-3.5 flex items-center gap-2">
                    <button
                      onClick={handleBorrowDirect}
                      className="flex-1 py-2.5 px-3 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold flex items-center justify-center gap-1.5 shadow-tactile-sm active:scale-[0.99] transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#8DBF4C]" /> Cashier Scan (+50 Pts)
                    </button>
                    <button
                      onClick={() => handleReturnDirect(bag.id)}
                      className="py-2.5 px-3 rounded-full bg-[#F6F1E7] dark:bg-[#22342B] hover:bg-[#C3D8C9]/55 dark:hover:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                      title="Return Bag to Kiosk"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Return</span>
                    </button>
                    <button
                      onClick={() => setSelectedBagDetails(bag)}
                      className="py-2.5 px-3 rounded-full bg-[#F6F1E7] dark:bg-[#22342B] hover:bg-[#F2C14E]/22 dark:hover:bg-[#2F2815] text-[#8F6500] dark:text-[#F2C14E] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                      title="Report Missing"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Missing</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Action Grid */}
      <div>
        <h2 className="text-lg font-bold text-[#16201B] dark:text-[#F6F1E7] tracking-tight mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleBorrowDirect}
            className="p-4 rounded-[20px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] hover:border-[#1F5C3F] dark:hover:border-[#A9C7B3] text-left shadow-tactile-sm hover:shadow-tactile-md transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-[#C3D8C9]/65 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#8DBF4C] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <PlusCircle className="w-5 h-5" />
            </div>
            <span className="block text-sm font-bold text-[#16201B] dark:text-[#F6F1E7]">
              {activeBags.length === 0 ? 'Activate Bag QR' : 'Scan Cashier QR'}
            </span>
            <span className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9]">
              {activeBags.length === 0
                ? 'Link #GB-0001–#GB-0200 first'
                : 'Earn +50 Eco Points'}
            </span>
          </button>

          {/* Deals Card — Bunga Raya Red #D7263D used sparingly */}
          <button
            onClick={() => setIsCashierDiscountOpen(true)}
            className="p-4 rounded-[20px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] hover:border-[#D7263D] text-left shadow-tactile-sm hover:shadow-tactile-md transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-[#D7263D]/12 dark:bg-[#3A1617] text-[#D7263D] dark:text-[#FF7D8E] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <Tag className="w-5 h-5" />
            </div>
            <span className="block text-sm font-bold text-[#16201B] dark:text-[#F6F1E7]">Cashier Discount</span>
            <span className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9]">{user.points} Eco Pts ready</span>
          </button>

          <button
            onClick={() => setActiveTab('stores')}
            className="col-span-2 p-4 rounded-[20px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] hover:border-[#1F5C3F] dark:hover:border-[#A9C7B3] text-left shadow-tactile-sm hover:shadow-tactile-md transition-all group flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#C3D8C9]/65 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-sm font-bold text-[#16201B] dark:text-[#F6F1E7]">Store Locations</span>
                <span className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9]">
                  {stations.length} participating campus stores where you can use EcoCarry
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#1F5C3F] dark:text-[#A9C7B3] shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedProofIdForBank(null);
              setIsBagProofModalOpen(true);
            }}
            className="col-span-2 p-4 rounded-[20px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] hover:border-[#1F5C3F] dark:hover:border-[#A9C7B3] text-left shadow-tactile-sm hover:shadow-tactile-md transition-all group flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#EFE7D6] dark:bg-[#233028] text-[#1F5C3F] dark:text-[#A9C7B3] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Camera className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="block text-sm font-bold text-[#16201B] dark:text-[#F6F1E7]">
                  Use Bag Outside Partners? (3rd Party)
                </span>
                <span className="block text-[11px] text-[#2E4036] dark:text-[#C3D8C9] truncate">
                  {activeBags.length === 0
                    ? 'Activate a bag (#GB-0001–#GB-0200) first to unlock photo rewards'
                    : myBagProofs.length > 0
                    ? `${myBagProofs.length} photo(s) submitted · Tap to upload or check status`
                    : 'Snap a pic with your activated bag to earn points or cash'}
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#1F5C3F] dark:text-[#A9C7B3] shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* Collaboration Offers Section on Home */}
      <div>
        <div className="flex items-center justify-between mb-3 gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#16201B] dark:text-[#F6F1E7] tracking-tight flex items-center gap-2">
              <Handshake className="w-4 h-4 text-[#1F5C3F] dark:text-[#A9C7B3]" />
              <span>Collaboration Offers</span>
            </h2>
            <p className="text-[11px] text-[#55665D] dark:text-[#A9C7B3]">
              Partner campus perks when you carry your reusable bag
            </p>
          </div>
          {isCurrentUserAdmin && (
            <button
              type="button"
              onClick={openAddOfferModal}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold shrink-0 shadow-tactile-sm"
            >
              <Plus className="w-3.5 h-3.5 text-[#C3D8C9]" />
              <span>Add Offer</span>
            </button>
          )}
        </div>

        {offers.length === 0 ? (
          <div className="p-6 text-center rounded-[20px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] shadow-tactile-sm">
            <Handshake className="w-7 h-7 text-[#55665D] dark:text-[#A9C7B3] mx-auto mb-2" />
            <p className="text-xs font-bold text-[#16201B] dark:text-[#F6F1E7]">No active collaboration offers yet</p>
            {isCurrentUserAdmin && (
              <button
                type="button"
                onClick={openAddOfferModal}
                className="mt-3 px-4 py-2 rounded-full bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Partner Offer
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {offers.map((offer) => {
              const cardBg =
                offer.accentTone === 'amber'
                  ? 'bg-[#EFE7D6] dark:bg-[#233028]'
                  : offer.accentTone === 'sage'
                  ? 'bg-[#C3D8C9]/45 dark:bg-[#174A32]/75'
                  : 'bg-white/80 dark:bg-[#1D2B24]';
              return (
                <div
                  key={offer.id}
                  onClick={() => setSelectedOfferModal(offer)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedOfferModal(offer);
                    }
                  }}
                  className={`rounded-[20px] ${cardBg} border border-[#DDD4C1] dark:border-[#2E4238] hover:border-[#1F5C3F] dark:hover:border-[#A9C7B3] p-4 shadow-tactile-sm hover:shadow-tactile-md transition-all cursor-pointer flex flex-col justify-between gap-3`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[11px] font-bold text-[#1F5C3F] dark:text-[#A9C7B3] truncate">
                        {offer.partnerName} · {offer.location}
                      </p>
                      {/* Bunga Raya Red #D7263D for partner Deals */}
                      <span className="text-[11px] font-extrabold text-[#D7263D] dark:text-[#FF7D8E] whitespace-nowrap shrink-0">
                        {offer.discountBadge}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#16201B] dark:text-[#F6F1E7] mt-1 leading-snug">
                      {offer.title}
                    </h3>
                    <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] mt-1 line-clamp-2 leading-relaxed">
                      {offer.description}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#DDD4C1] dark:border-[#2E4238] flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold text-[#1F5C3F] dark:text-[#A9C7B3] truncate">
                      Code: {offer.promoCode}
                    </span>

                    <div className="flex items-center gap-1 shrink-0">
                      {isCurrentUserAdmin && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditOfferModal(offer);
                            }}
                            title="Edit offer"
                            className="p-1.5 rounded-full bg-[#C3D8C9]/65 dark:bg-[#174A32] hover:bg-[#1F5C3F] text-[#1F5C3F] dark:text-[#A9C7B3] hover:text-[#F6F1E7] transition-colors"
                            aria-label={`Edit ${offer.partnerName} offer`}
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteOffer(offer.id);
                            }}
                            title="Remove offer"
                            className="p-1.5 rounded-full bg-[#ffdad6]/70 dark:bg-[#3A1617] hover:bg-[#ba1a1a] text-[#ba1a1a] dark:text-[#FFB4AB] hover:text-white transition-colors"
                            aria-label={`Remove ${offer.partnerName} offer`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </>
                      )}
                      <span className="text-[11px] font-bold text-[#1F5C3F] dark:text-[#A9C7B3] flex items-center">
                        Claim <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Campus Wide Pulse / Collective Milestone */}
      <div className="p-4 rounded-[20px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] shadow-tactile-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#C3D8C9]/65 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#8DBF4C] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-[#16201B] dark:text-[#F6F1E7]">Campus Collective Goal</span>
          </div>
          <span className="text-xs font-extrabold text-[#1F5C3F] dark:text-[#8DBF4C]">
            {campusMetrics.monthlyGoal > 0
              ? Math.round((campusMetrics.totalBagsEliminated / campusMetrics.monthlyGoal) * 100)
              : 0}%
          </span>
        </div>

        <div className="w-full bg-[#C3D8C9]/45 dark:bg-[#16201B] h-2.5 rounded-full overflow-hidden border border-[#DDD4C1] dark:border-[#2E4238]">
          <div
            className="bg-[#1F5C3F] dark:bg-[#8DBF4C] h-full rounded-full transition-all duration-700"
            style={{
              width: `${
                campusMetrics.monthlyGoal > 0
                  ? Math.min(100, (campusMetrics.totalBagsEliminated / campusMetrics.monthlyGoal) * 100)
                  : 0
              }%`,
            }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-[#2E4036] dark:text-[#C3D8C9]">
          <span>
            <strong className="text-[#16201B] dark:text-[#F6F1E7]">
              {campusMetrics.totalBagsEliminated.toLocaleString()}
            </strong>{' '}
            bags diverted
          </span>
          <span>Goal: {campusMetrics.monthlyGoal.toLocaleString()}</span>
        </div>
      </div>

      {/* Recent Activity Log */}
      <div>
        <h2 className="text-lg font-bold text-[#16201B] dark:text-[#F6F1E7] tracking-tight mb-3">Recent Activity</h2>
        {activities.length === 0 ? (
          <div className="py-8 px-4 text-center rounded-[20px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] shadow-tactile-sm">
            <div className="w-10 h-10 rounded-full bg-[#C3D8C9]/65 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] flex items-center justify-center mx-auto mb-2">
              <RotateCcw className="w-5 h-5 text-[#2E7050] dark:text-[#A9C7B3]" />
            </div>
            <p className="text-xs font-bold text-[#16201B] dark:text-[#F6F1E7]">No recent activity recorded yet</p>
            <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] mt-1 max-w-xs mx-auto">
              Scan an EcoCarry QR code at the cashier to earn +50 Eco Points. Your real-time eco logs will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#DDD4C1] dark:divide-[#2E4238] rounded-[20px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] px-4 shadow-tactile-sm">
            {activities.slice(0, 4).map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      item.type === 'borrow'
                        ? 'bg-[#1F5C3F] text-[#F6F1E7]'
                        : item.type === 'return'
                        ? 'bg-[#2E7050] text-[#F6F1E7]'
                        : 'bg-[#F2C14E] text-[#16201B]'
                    }`}
                  >
                    {item.type === 'borrow' ? (
                      <PlusCircle className="w-4 h-4" />
                    ) : item.type === 'return' ? (
                      <RotateCcw className="w-4 h-4" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs font-bold text-[#16201B] dark:text-[#F6F1E7] truncate">
                      {item.action} — {item.bagNumber}
                    </span>
                    <span className="block text-[11px] text-[#2E4036] dark:text-[#C3D8C9] truncate">{item.location}</span>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-[#55665D] dark:text-[#A9C7B3] shrink-0">{item.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Collaboration Offer Claim Pass Modal */}
      <CollaborationOfferModal
        offer={selectedOfferModal}
        onClose={() => setSelectedOfferModal(null)}
      />

      {/* Admin Add / Edit Collaboration Offer Modal */}
      {isCurrentUserAdmin && isOfferEditorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#16201B]/65 backdrop-blur-xs p-2 sm:p-4"
          onClick={() => !isSavingOffer && setIsOfferEditorOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-[26px] bg-[#F6F1E7] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#DDD4C1] dark:border-[#2E4238]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#1F5C3F] text-[#F6F1E7] flex items-center justify-center">
                  <Handshake className="w-4 h-4 text-[#C3D8C9]" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#16201B] dark:text-[#F6F1E7]">
                    {editingOfferId ? 'Edit Collaboration Offer' : 'Add Collaboration Offer'}
                  </h3>
                  <p className="text-[10px] text-[#55665D] dark:text-[#A9C7B3]">
                    Shown directly on the Home page for all users
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isSavingOffer && setIsOfferEditorOpen(false)}
                className="p-2 rounded-full text-[#55665D] dark:text-[#C3D8C9] hover:bg-[#C3D8C9]/55 dark:hover:bg-[#174A32]"
                aria-label="Close offer editor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveOffer} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                    Partner Brand *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={offerForm.partnerName}
                    onChange={(e) => setOfferForm({ ...offerForm, partnerName: e.target.value })}
                    placeholder="e.g. Tealive APU"
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                    Discount Label *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={30}
                    value={offerForm.discountBadge}
                    onChange={(e) => setOfferForm({ ...offerForm, discountBadge: e.target.value })}
                    placeholder="e.g. 15% OFF"
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                  Offer Headline *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={offerForm.title}
                  onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
                  placeholder="e.g. 15% Off Any Drink"
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                  Description *
                </label>
                <textarea
                  rows={2}
                  required
                  maxLength={300}
                  value={offerForm.description}
                  onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })}
                  placeholder="Explain how students use this offer..."
                  className="w-full p-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                    Promo Code *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={offerForm.promoCode}
                    onChange={(e) => setOfferForm({ ...offerForm, promoCode: e.target.value })}
                    placeholder="TEALIVE-ECO15"
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-mono text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                    Card Surface Tone
                  </label>
                  <select
                    value={offerForm.accentTone}
                    onChange={(e) =>
                      setOfferForm({
                        ...offerForm,
                        accentTone: e.target.value as CollaborationOffer['accentTone'],
                      })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-semibold text-[#16201B] dark:text-[#F6F1E7]"
                  >
                    <option value="forest">Cream Neutral</option>
                    <option value="amber">Bag Fabric</option>
                    <option value="sage">Light Sage</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                    Store Location
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={offerForm.location}
                    onChange={(e) => setOfferForm({ ...offerForm, location: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                    Valid Until
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={offerForm.validUntil}
                    onChange={(e) => setOfferForm({ ...offerForm, validUntil: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                  Requirement
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={offerForm.requirement}
                  onChange={(e) => setOfferForm({ ...offerForm, requirement: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7]"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={isSavingOffer}
                  onClick={() => setIsOfferEditorOpen(false)}
                  className="flex-1 py-2.5 rounded-full bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-bold text-[#2E4036] dark:text-[#C3D8C9]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingOffer}
                  className="flex-1 py-2.5 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold"
                >
                  {isSavingOffer
                    ? 'Saving...'
                    : editingOfferId
                    ? 'Save Changes'
                    : 'Publish Offer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
