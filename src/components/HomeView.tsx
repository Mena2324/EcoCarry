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
    <div className="space-y-6 pb-28 pt-2">
      {/* Greeting Banner */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-[#2D3E35] uppercase tracking-wider">
            Campus Eco Network
          </span>
          <h1 className="text-2xl font-extrabold text-[#14261C] tracking-tight">
            Hi, {user.studentName.split(' ')[0]} 👋
          </h1>
        </div>
        <div className="flex items-center gap-1.5 bg-[#def3e3] border border-[#4A943E]/30 text-[#186049] px-3 py-1.5 rounded-full text-xs font-bold shadow-tactile-sm">
          <Flame className="w-3.5 h-3.5 text-[#D98327] fill-[#D98327]" />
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
          className="w-full rounded-[22px] bg-[#14261C] text-white p-3.5 shadow-tactile-md flex items-center gap-3.5 cursor-pointer hover:bg-[#1a3325] transition-colors group"
        >
          <div className="relative w-16 h-20 rounded-xl overflow-hidden shrink-0 border border-white/15">
            <img
              src={currentWeeklyStory.scenes[0]?.image}
              alt={currentWeeklyStory.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full bg-[#ECE8AF] text-[#14261C] flex items-center justify-center shadow-md">
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              </div>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold text-[#93d8bb] truncate">
              {currentWeeklyStory.weekLabel} · Weekly Eco Film
            </p>
            <h2 className="text-sm font-extrabold text-white leading-snug truncate mt-0.5">
              {currentWeeklyStory.title}
            </h2>
            <p className="text-[11px] text-[#def3e3]/85 line-clamp-2 mt-0.5 leading-snug">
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
                <Pencil className="w-4 h-4 text-[#ECE8AF]" />
              </button>
            )}
            <ChevronRight className="w-4 h-4 text-[#93d8bb] shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      ) : (
        isCurrentUserAdmin && (
          <div className="w-full rounded-[22px] bg-[#FAF9F5] border border-[#E2DEC2] p-4 shadow-tactile-sm flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#14261C]">
                No Weekly Eco Stories Published
              </p>
              <p className="text-[11px] text-[#707974] truncate">
                Add a story episode to feature on the Home screen
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setWeeklyStoryStartInManage(true);
                setIsWeeklyStoryOpen(true);
              }}
              className="px-3.5 py-2 rounded-full bg-[#186049] hover:bg-[#004734] text-white text-xs font-bold flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5 text-[#93d8bb]" />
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
            className="w-full p-3.5 rounded-[20px] bg-[#def3e3] border border-[#186049]/35 text-left flex items-center justify-between gap-3 shadow-tactile-sm hover:bg-[#d2eed8] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#186049] text-white flex items-center justify-center shrink-0">
                <Camera className="w-5 h-5 text-[#93d8bb]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#14261C] truncate">
                  {allBagProofs.filter((p) => p.status === 'pending' || p.status === 'bank_submitted').length}{' '}
                  Outside-Bag Photo Proof(s) Need Review
                </p>
                <p className="text-[11px] text-[#186049] truncate">
                  Tap to award points or request/pay bank details
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#186049] shrink-0" />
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
            className="w-full p-4 rounded-[20px] bg-[#ECE8AF] border border-[#D98327] text-left flex items-center justify-between gap-3 shadow-tactile-sm hover:bg-[#e7e29a] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#D98327] text-white flex items-center justify-center shrink-0">
                <Landmark className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#14261C]">
                  Cash Reward Approved ({reqProof.cashAmountLabel || 'Cash'})
                </p>
                <p className="text-[11px] text-[#2D3E35] truncate">
                  For {reqProof.placeName} · Tap to enter your bank account
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#14261C] shrink-0" />
          </button>
        );
      })()}

      {/* Active Campus Event / Campaign Banner (shown when event is live or scheduled now) */}
      {activeEvents.length > 0 && (
        <div className="p-4 rounded-[22px] bg-gradient-to-r from-[#186049] to-[#004734] text-white shadow-tactile-md relative overflow-hidden border border-[#4A943E]/40 animate-fade-in">
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-32 h-32 bg-[#4A943E]/20 rounded-full blur-2xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#def3e3] text-[#186049]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4A943E] animate-pulse" />
                  CAMPUS EVENT ACTIVE
                </span>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#D98327] text-white shadow-sm">
                  {activeEvents[0].badgeText}
                </span>
                {activeEvents[0].multiplier > 1 && (
                  <span className="text-[10px] font-bold text-[#acf1d3] flex items-center gap-0.5">
                    <Zap className="w-3 h-3 text-[#D98327] fill-[#D98327]" />
                    {activeEvents[0].multiplier}x Points
                  </span>
                )}
              </div>
              <h3 className="text-base font-extrabold text-white tracking-tight">
                {activeEvents[0].title}
              </h3>
              <p className="text-xs text-[#def3e3]/90 mt-1 leading-relaxed">
                {activeEvents[0].description}
              </p>
            </div>

            <button
              onClick={handleBorrowDirect}
              className="px-4 py-2 rounded-full bg-[#ECE8AF] hover:bg-white text-[#186049] text-xs font-bold transition-all shadow-tactile-sm shrink-0 self-start sm:self-center"
            >
              Scan & Join Event
            </button>
          </div>
        </div>
      )}

      {/* Hero Metric & Impact Card (Soft Kraft Cream #ECE8AF with 20px radius) */}
      <div className="relative overflow-hidden rounded-[20px] bg-[#ECE8AF] border border-[#E2DEC2] p-5 shadow-tactile-md">
        {/* Background decorative subtle leaf icon */}
        <div className="absolute -right-4 -bottom-6 text-[#186049]/10 pointer-events-none">
          <Leaf className="w-40 h-40 transform rotate-12" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold tracking-wider uppercase text-[#186049] bg-[#FAF9F5]/80 px-2.5 py-1 rounded-full border border-[#E2DEC2]">
              Personal Sustainability Impact
            </span>
            <div className="flex items-center gap-1 text-xs font-bold text-[#186049]">
              <Sparkles className="w-3.5 h-3.5 text-[#D98327]" />
              <span>{user.tier}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-2">
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl sm:text-4xl font-extrabold text-[#186049] tracking-tight tabular-nums">
                  {personalBagsSaved}
                </span>
                <span className="text-xs font-bold text-[#2D3E35]">
                  {personalBagsSaved === 1 ? 'bag saved' : 'bags saved'}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-1.5">
                <div className="flex-1 bg-[#FAF9F5] h-2 rounded-full overflow-hidden border border-[#E2DEC2]">
                  <div
                    className="bg-[#4A943E] h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(100, (personalBagsSaved / nextTierTarget) * 100)}%`,
                    }}
                  />
                </div>
                <span className="text-[11px] font-bold text-[#186049]">
                  {nextTierLabel}
                </span>
              </div>
            </div>

            <div className="border-l border-[#E2DEC2]/80 pl-4 flex flex-col justify-center">
              <span className="text-xs text-[#2D3E35] font-semibold">CO₂ Offset</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#14261C] tabular-nums">
                  {personalCo2Kg}
                </span>
                <span className="text-xs font-bold text-[#4A943E]">kg avoided</span>
              </div>
              <span className="text-[11px] text-[#2D3E35] mt-1 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#186049]" /> 5 scans = 1 stamp unlocked
              </span>
            </div>
          </div>

          {/* Quick link connecting Sustainability Impact directly to Loyalty Stamp Card */}
          <div
            onClick={() => setActiveTab('rewards')}
            className="mt-4 pt-3 border-t border-[#E2DEC2] flex items-center justify-between gap-2 cursor-pointer hover:opacity-90 transition-opacity"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#186049] text-white flex items-center justify-center text-xs font-bold shrink-0 tabular-nums">
                {stampedCount}/5
              </div>
              <div className="min-w-0">
                <span className="block text-xs font-bold text-[#14261C] truncate">
                  {stampedCount >= 5
                    ? `Stamp Card #${currentStampCardNumber} completed! (${personalBagsSaved} scans)`
                    : `Stamp #${stampedCount + 1}: ${scansTowardNextStamp}/5 scans (${scansNeededForNextStamp} more)`}
                </span>
                <span className="block text-[10px] text-[#2D3E35] truncate">
                  Every 5 cashier scans opens 1 gold stamp (+0.05 kg CO₂ each)
                </span>
              </div>
            </div>
            <span className="text-xs font-bold text-[#186049] flex items-center shrink-0">
              View Stamps <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>

      {/* Active Borrowed Bags Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-[#14261C] tracking-tight">
              Active Borrowed Bags
            </h2>
            <span className="w-5 h-5 rounded-full bg-[#186049] text-white text-[11px] font-bold flex items-center justify-center">
              {activeBags.length}
            </span>
          </div>
          <button
            onClick={handleBorrowDirect}
            className="text-xs font-bold text-[#186049] hover:underline flex items-center gap-1"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Borrow Another
          </button>
        </div>

        {activeBags.length === 0 ? (
          <div className="p-6 text-center rounded-[20px] bg-[#FAF9F5] border border-[#E2DEC2] shadow-tactile-sm">
            <div className="w-12 h-12 rounded-full bg-[#def3e3] text-[#186049] flex items-center justify-center mx-auto mb-2">
              <Leaf className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-[#14261C]">No active bags linked yet</h3>
            <p className="text-xs text-[#2D3E35] mt-1 max-w-xs mx-auto">
              Scan a bag QR (#GB-0001 to #GB-0200) to activate your bag (+50 Pts) and unlock repeat Cashier QR &amp; 3rd-party photo rewards.
            </p>
            <button
              onClick={handleBorrowDirect}
              className="mt-4 px-5 py-2.5 rounded-full bg-[#186049] text-white text-xs font-bold hover:bg-[#004734] transition-colors shadow-tactile-sm"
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
                  className="rounded-[20px] bg-[#FAF9F5] border border-[#E2DEC2] p-4 shadow-tactile-sm hover:border-[#186049]/40 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-extrabold text-[#14261C]">
                          {bag.bagNumber}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FAF9F5] text-[#186049] border border-[#4A943E]">
                          <CheckCircle2 className="w-3 h-3 text-[#4A943E]" /> Linked to Account
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-[#2D3E35] mt-0.5">{bag.type}</p>
                    </div>

                    <button
                      onClick={() => setSelectedBagDetails(bag)}
                      className="text-xs font-semibold text-[#186049] hover:bg-[#def3e3] px-2.5 py-1 rounded-full transition-colors"
                    >
                      Details
                    </button>
                  </div>

                  {/* Metadata Row */}
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-[#2D3E35] bg-[#e3f9e9]/50 p-2.5 rounded-xl border border-[#E2DEC2]/60">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#186049] shrink-0" />
                      <span className="truncate">{bag.borrowedStationName.split('(')[0]}</span>
                    </div>
                    <div className="flex items-center gap-1.5 justify-end">
                      <Sparkles className="w-3.5 h-3.5 text-[#4A943E] shrink-0" />
                      <span className="font-semibold text-[11px] text-[#186049]">+50 Pts per Cashier Scan</span>
                    </div>
                  </div>

                  {/* Action Buttons: Scan at Cashier, Return to Kiosk, or Report Missing */}
                  <div className="mt-3.5 flex items-center gap-2">
                    <button
                      onClick={handleBorrowDirect}
                      className="flex-1 py-2.5 px-3 rounded-full bg-[#186049] hover:bg-[#004734] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-tactile-sm active:scale-[0.99] transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#93d8bb]" /> Cashier Scan (+50 Pts)
                    </button>
                    <button
                      onClick={() => handleReturnDirect(bag.id)}
                      className="py-2.5 px-3 rounded-full bg-[#FAF9F5] hover:bg-[#def3e3] text-[#186049] border border-[#E2DEC2] text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                      title="Return Bag to Kiosk"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Return</span>
                    </button>
                    <button
                      onClick={() => setSelectedBagDetails(bag)}
                      className="py-2.5 px-3 rounded-full bg-[#FAF9F5] hover:bg-[#fff3e0] text-[#D98327] border border-[#E2DEC2] text-xs font-bold flex items-center justify-center gap-1 transition-colors"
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
        <h2 className="text-lg font-bold text-[#14261C] tracking-tight mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleBorrowDirect}
            className="p-4 rounded-[20px] bg-[#FAF9F5] border border-[#E2DEC2] hover:border-[#186049] text-left shadow-tactile-sm hover:shadow-tactile-md transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-[#def3e3] text-[#186049] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <PlusCircle className="w-5 h-5 text-[#186049]" />
            </div>
            <span className="block text-sm font-bold text-[#14261C]">
              {activeBags.length === 0 ? 'Activate Bag QR' : 'Scan Cashier QR'}
            </span>
            <span className="text-[11px] text-[#2D3E35]">
              {activeBags.length === 0
                ? 'Link #GB-0001–#GB-0200 first'
                : 'Earn +50 Eco Points'}
            </span>
          </button>

          <button
            onClick={() => setIsCashierDiscountOpen(true)}
            className="p-4 rounded-[20px] bg-[#FAF9F5] border border-[#E2DEC2] hover:border-[#D98327] text-left shadow-tactile-sm hover:shadow-tactile-md transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-[#fff3e0] text-[#D98327] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <Tag className="w-5 h-5 text-[#D98327]" />
            </div>
            <span className="block text-sm font-bold text-[#14261C]">Cashier Discount</span>
            <span className="text-[11px] text-[#2D3E35]">{user.points} Eco Pts ready</span>
          </button>

          <button
            onClick={() => setActiveTab('stores')}
            className="col-span-2 p-4 rounded-[20px] bg-[#FAF9F5] border border-[#E2DEC2] hover:border-[#186049] text-left shadow-tactile-sm hover:shadow-tactile-md transition-all group flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#def3e3] text-[#186049] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <MapPin className="w-5 h-5 text-[#186049]" />
              </div>
              <div>
                <span className="block text-sm font-bold text-[#14261C]">Store Locations</span>
                <span className="text-[11px] text-[#2D3E35]">
                  {stations.length} participating campus stores where you can use EcoCarry
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#186049] shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedProofIdForBank(null);
              setIsBagProofModalOpen(true);
            }}
            className="col-span-2 p-4 rounded-[20px] bg-[#FAF9F5] border border-[#E2DEC2] hover:border-[#186049] text-left shadow-tactile-sm hover:shadow-tactile-md transition-all group flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#ECE8AF] text-[#186049] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Camera className="w-5 h-5 text-[#186049]" />
              </div>
              <div className="min-w-0">
                <span className="block text-sm font-bold text-[#14261C]">
                  Use Bag Outside Partners? (3rd Party)
                </span>
                <span className="block text-[11px] text-[#2D3E35] truncate">
                  {activeBags.length === 0
                    ? 'Activate a bag (#GB-0001–#GB-0200) first to unlock photo rewards'
                    : myBagProofs.length > 0
                    ? `${myBagProofs.length} photo(s) submitted · Tap to upload or check status`
                    : 'Snap a pic with your activated bag to earn points or cash'}
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#186049] shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* Collaboration Offers Section on Home */}
      <div>
        <div className="flex items-center justify-between mb-3 gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#14261C] tracking-tight flex items-center gap-2">
              <Handshake className="w-4 h-4 text-[#186049]" />
              <span>Collaboration Offers</span>
            </h2>
            <p className="text-[11px] text-[#707974]">
              Partner campus perks when you carry your reusable bag
            </p>
          </div>
          {isCurrentUserAdmin && (
            <button
              type="button"
              onClick={openAddOfferModal}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#186049] hover:bg-[#004734] text-white text-xs font-bold shrink-0 shadow-tactile-sm"
            >
              <Plus className="w-3.5 h-3.5 text-[#93d8bb]" />
              <span>Add Offer</span>
            </button>
          )}
        </div>

        {offers.length === 0 ? (
          <div className="p-6 text-center rounded-[20px] bg-[#FAF9F5] border border-[#E2DEC2] shadow-tactile-sm">
            <Handshake className="w-7 h-7 text-[#707974] mx-auto mb-2" />
            <p className="text-xs font-bold text-[#14261C]">No active collaboration offers yet</p>
            {isCurrentUserAdmin && (
              <button
                type="button"
                onClick={openAddOfferModal}
                className="mt-3 px-4 py-2 rounded-full bg-[#186049] text-white text-xs font-bold inline-flex items-center gap-1"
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
                  ? 'bg-[#ECE8AF]/70'
                  : offer.accentTone === 'sage'
                  ? 'bg-[#e3f9e9]/70'
                  : 'bg-[#FAF9F5]';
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
                  className={`rounded-[20px] ${cardBg} border border-[#E2DEC2] hover:border-[#186049] p-4 shadow-tactile-sm hover:shadow-tactile-md transition-all cursor-pointer flex flex-col justify-between gap-3`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[11px] font-bold text-[#186049] truncate">
                        {offer.partnerName} · {offer.location}
                      </p>
                      <span className="text-[11px] font-extrabold text-[#D98327] whitespace-nowrap shrink-0">
                        {offer.discountBadge}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#14261C] mt-1 leading-snug">
                      {offer.title}
                    </h3>
                    <p className="text-[11px] text-[#2D3E35] mt-1 line-clamp-2 leading-relaxed">
                      {offer.description}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#E2DEC2]/80 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold text-[#186049] truncate">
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
                            className="p-1.5 rounded-full bg-[#def3e3] hover:bg-[#186049] text-[#186049] hover:text-white transition-colors"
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
                            className="p-1.5 rounded-full bg-[#ffdad6]/70 hover:bg-[#ba1a1a] text-[#ba1a1a] hover:text-white transition-colors"
                            aria-label={`Remove ${offer.partnerName} offer`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </>
                      )}
                      <span className="text-[11px] font-bold text-[#186049] flex items-center">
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
      <div className="p-4 rounded-[20px] bg-[#FAF9F5] border border-[#E2DEC2] shadow-tactile-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#4A943E]/15 text-[#226d1b] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-[#14261C]">Campus Collective Goal</span>
          </div>
          <span className="text-xs font-extrabold text-[#186049]">
            {campusMetrics.monthlyGoal > 0
              ? Math.round((campusMetrics.totalBagsEliminated / campusMetrics.monthlyGoal) * 100)
              : 0}%
          </span>
        </div>

        <div className="w-full bg-[#e3f9e9] h-2.5 rounded-full overflow-hidden border border-[#E2DEC2]">
          <div
            className="bg-[#186049] h-full rounded-full transition-all duration-700"
            style={{
              width: `${
                campusMetrics.monthlyGoal > 0
                  ? Math.min(100, (campusMetrics.totalBagsEliminated / campusMetrics.monthlyGoal) * 100)
                  : 0
              }%`,
            }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-[#2D3E35]">
          <span>
            <strong className="text-[#14261C]">
              {campusMetrics.totalBagsEliminated.toLocaleString()}
            </strong>{' '}
            bags diverted
          </span>
          <span>Goal: {campusMetrics.monthlyGoal.toLocaleString()}</span>
        </div>
      </div>

      {/* Recent Activity Log */}
      <div>
        <h2 className="text-lg font-bold text-[#14261C] tracking-tight mb-3">Recent Activity</h2>
        {activities.length === 0 ? (
          <div className="py-8 px-4 text-center rounded-[20px] bg-[#FAF9F5] border border-[#E2DEC2] shadow-tactile-sm">
            <div className="w-10 h-10 rounded-full bg-[#def3e3] text-[#186049] flex items-center justify-center mx-auto mb-2">
              <RotateCcw className="w-5 h-5 text-[#4A943E]" />
            </div>
            <p className="text-xs font-bold text-[#14261C]">No recent activity recorded yet</p>
            <p className="text-[11px] text-[#2D3E35] mt-1 max-w-xs mx-auto">
              Scan an EcoCarry QR code at the cashier to earn +50 Eco Points. Your real-time eco logs will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E2DEC2] rounded-[20px] bg-[#FAF9F5] border border-[#E2DEC2] px-4 shadow-tactile-sm">
            {activities.slice(0, 4).map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                      item.type === 'borrow'
                        ? 'bg-[#186049] text-white'
                        : item.type === 'return'
                        ? 'bg-[#4A943E] text-white'
                        : 'bg-[#D98327] text-white'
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
                  <div>
                    <span className="block text-xs font-bold text-[#14261C]">
                      {item.action} — {item.bagNumber}
                    </span>
                    <span className="text-[11px] text-[#2D3E35]">{item.location}</span>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-[#707974]">{item.time}</span>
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
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-2 sm:p-4"
          onClick={() => !isSavingOffer && setIsOfferEditorOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-[26px] bg-[#FAF9F5] border border-[#E2DEC2] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#E2DEC2]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#186049] text-white flex items-center justify-center">
                  <Handshake className="w-4 h-4 text-[#93d8bb]" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#14261C]">
                    {editingOfferId ? 'Edit Collaboration Offer' : 'Add Collaboration Offer'}
                  </h3>
                  <p className="text-[10px] text-[#707974]">
                    Shown directly on the Home page for all users
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isSavingOffer && setIsOfferEditorOpen(false)}
                className="p-2 rounded-full text-[#707974] hover:bg-[#def3e3]"
                aria-label="Close offer editor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveOffer} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#14261C] mb-1">
                    Partner Brand *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={offerForm.partnerName}
                    onChange={(e) => setOfferForm({ ...offerForm, partnerName: e.target.value })}
                    placeholder="e.g. Tealive APU"
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2DEC2] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#14261C] mb-1">
                    Discount Label *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={30}
                    value={offerForm.discountBadge}
                    onChange={(e) => setOfferForm({ ...offerForm, discountBadge: e.target.value })}
                    placeholder="e.g. 15% OFF"
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2DEC2] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#14261C] mb-1">
                  Offer Headline *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={offerForm.title}
                  onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
                  placeholder="e.g. 15% Off Any Drink"
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2DEC2] text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#14261C] mb-1">
                  Description *
                </label>
                <textarea
                  rows={2}
                  required
                  maxLength={300}
                  value={offerForm.description}
                  onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })}
                  placeholder="Explain how students use this offer..."
                  className="w-full p-3 rounded-xl bg-white border border-[#E2DEC2] text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#14261C] mb-1">
                    Promo Code *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={offerForm.promoCode}
                    onChange={(e) => setOfferForm({ ...offerForm, promoCode: e.target.value })}
                    placeholder="TEALIVE-ECO15"
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2DEC2] text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#14261C] mb-1">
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
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2DEC2] text-xs font-semibold"
                  >
                    <option value="forest">Cream Neutral</option>
                    <option value="amber">Warm Kraft</option>
                    <option value="sage">Soft Sage</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#14261C] mb-1">
                    Store Location
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={offerForm.location}
                    onChange={(e) => setOfferForm({ ...offerForm, location: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2DEC2] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#14261C] mb-1">
                    Valid Until
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={offerForm.validUntil}
                    onChange={(e) => setOfferForm({ ...offerForm, validUntil: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2DEC2] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#14261C] mb-1">
                  Requirement
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={offerForm.requirement}
                  onChange={(e) => setOfferForm({ ...offerForm, requirement: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2DEC2] text-xs"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={isSavingOffer}
                  onClick={() => setIsOfferEditorOpen(false)}
                  className="flex-1 py-2.5 rounded-full bg-white border border-[#E2DEC2] text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingOffer}
                  className="flex-1 py-2.5 rounded-full bg-[#186049] hover:bg-[#004734] text-white text-xs font-bold"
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
