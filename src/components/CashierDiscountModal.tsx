import React, { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useGreenBag } from '../context/GreenBagContext';
import { X, Tag, Award, CheckCircle2, ShieldCheck, Clock } from 'lucide-react';

export const CashierDiscountModal: React.FC = () => {
  const {
    isCashierDiscountOpen,
    setIsCashierDiscountOpen,
    user,
    firebaseUser,
    activities,
  } = useGreenBag();

  const initialPointsRef = useRef<number | null>(null);
  const initialActivityIdsRef = useRef<Set<string>>(new Set());
  const [confirmedDeduction, setConfirmedDeduction] = useState<{
    deductedPts: number;
    label: string;
    newBalance: number;
    time: string;
  } | null>(null);

  // Capture starting points and activities when modal opens
  useEffect(() => {
    if (isCashierDiscountOpen) {
      initialPointsRef.current = user.points;
      initialActivityIdsRef.current = new Set(activities.map((a) => a.id));
      setConfirmedDeduction(null);
    } else {
      initialPointsRef.current = null;
      setConfirmedDeduction(null);
    }
  }, [isCashierDiscountOpen]);

  // Listen in real time for a Cashier Discount applied by the cashier POS
  useEffect(() => {
    if (!isCashierDiscountOpen || initialPointsRef.current === null || confirmedDeduction) return;

    const newDiscountAct = activities.find(
      (a) =>
        !initialActivityIdsRef.current.has(a.id) &&
        (a.bagNumber === 'DISCOUNT' || a.action.toLowerCase().includes('discount'))
    );

    if (newDiscountAct || user.points < initialPointsRef.current) {
      const deducted = Math.max(0, initialPointsRef.current - user.points);
      setConfirmedDeduction({
        deductedPts: deducted,
        label: newDiscountAct?.action || `Cashier Discount Applied (-${deducted} Pts)`,
        newBalance: user.points,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    }
  }, [isCashierDiscountOpen, user.points, activities, confirmedDeduction]);

  if (!isCashierDiscountOpen) return null;

  const passQrPayload = `ECOCARRY:USER:${firebaseUser?.uid || user.studentId}:${user.studentId}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#16201B]/65 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm max-h-[88dvh] overflow-y-auto rounded-[24px] bg-[#F6F1E7] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-5 shadow-tactile-fab relative">
        <button
          onClick={() => setIsCashierDiscountOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-[#C3D8C9]/55 dark:hover:bg-[#174A32] text-[#2E4036] dark:text-[#C3D8C9] transition-colors"
          aria-label="Close Cashier Discount"
        >
          <X className="w-5 h-5" />
        </button>

        {confirmedDeduction ? (
          /* Real-time Cashier Verification Receipt */
          <div className="text-center py-2">
            <div className="w-16 h-16 rounded-full bg-[#C3D8C9]/55 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#8DBF4C] flex items-center justify-center mx-auto mb-3 border-2 border-[#8DBF4C]">
              <CheckCircle2 className="w-9 h-9 text-[#2E7050] dark:text-[#8DBF4C]" />
            </div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1F5C3F] dark:text-[#8DBF4C] bg-[#C3D8C9]/65 dark:bg-[#174A32] px-2.5 py-1 rounded-full">
              Verified by Cashier
            </span>
            <h2 className="text-xl font-extrabold text-[#16201B] dark:text-[#F6F1E7] mt-2 tracking-tight">
              Cashier Discount Applied
            </h2>
            <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-1">{confirmedDeduction.label}</p>

            <div className="my-5 p-4 rounded-2xl bg-[#EFE7D6] dark:bg-[#233028] border border-[#DDD4C1] dark:border-[#F2C14E]/35 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#2E4036] dark:text-[#C3D8C9] font-semibold">Points Deducted</span>
                <span className="font-extrabold text-[#D7263D] dark:text-[#FF7D8E]">
                  -{confirmedDeduction.deductedPts} Eco Pts
                </span>
              </div>
              <div className="flex items-center justify-between text-xs pt-2 border-t border-[#DDD4C1] dark:border-[#2E4238]">
                <span className="text-[#2E4036] dark:text-[#C3D8C9] font-semibold">Remaining Balance</span>
                <span className="font-extrabold text-[#1F5C3F] dark:text-[#8DBF4C]">
                  {confirmedDeduction.newBalance} Eco Pts
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#55665D] dark:text-[#A9C7B3]">
                <span>Verified At</span>
                <span>{confirmedDeduction.time}</span>
              </div>
            </div>

            <button
              onClick={() => setIsCashierDiscountOpen(false)}
              className="w-full py-3.5 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold shadow-tactile-sm transition-colors"
            >
              Done / Back to Home
            </button>
          </div>
        ) : (
          /* Student Checkout Discount Pass */
          <div>
            <div className="pr-8">
              {/* Bunga Raya Red #D7263D for Deal verification pill */}
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#D7263D] dark:text-[#FF7D8E] bg-[#D7263D]/10 dark:bg-[#3A1617] px-2.5 py-1 rounded-full inline-flex items-center gap-1 border border-[#D7263D]/30">
                <Tag className="w-3 h-3" /> Cashier Verification Required
              </span>
              <h2 className="text-xl font-extrabold text-[#16201B] dark:text-[#F6F1E7] mt-2 tracking-tight">
                Show Pass to Cashier
              </h2>
              <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-0.5 leading-relaxed">
                Present this QR code to the cashier at checkout. Only the cashier can deduct your points to apply a discount.
              </p>
            </div>

            {/* Live Balance Card */}
            <div className="mt-4 p-3.5 rounded-2xl bg-[#EFE7D6] dark:bg-[#233028] border border-[#DDD4C1] dark:border-[#F2C14E]/35 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#1F5C3F] dark:text-[#A9C7B3] block">
                  Available Eco Points
                </span>
                <span className="text-2xl font-extrabold text-[#16201B] dark:text-[#F6F1E7]">
                  {user.points} Eco Pts
                </span>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#F6F1E7] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] flex items-center justify-center text-[#8F6500] dark:text-[#F2C14E]">
                <Award className="w-5 h-5" />
              </div>
            </div>

            {/* Large Scannable Student QR — keep inner QR frame Canvas Cream */}
            <div className="mt-3 p-4 rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] flex flex-col items-center text-center shadow-inner">
              <div className="p-2.5 rounded-xl bg-[#F6F1E7] border border-[#DDD4C1]">
                <QRCodeSVG
                  value={passQrPayload}
                  size={156}
                  bgColor="#F6F1E7"
                  fgColor="#16201B"
                  level="M"
                />
              </div>
              <span className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7] mt-2.5">
                {user.studentName}
              </span>
              <span className="font-mono text-[10px] font-bold text-[#1F5C3F] dark:text-[#A9C7B3] tracking-wider">
                {user.studentId} • CASHIER DISCOUNT PASS
              </span>
              <span className="mt-1.5 text-[10px] font-mono text-[#55665D] dark:text-[#C3D8C9] break-all select-all bg-[#F6F1E7] dark:bg-[#16201B] px-2 py-1 rounded-lg border border-[#DDD4C1]/80 dark:border-[#2E4238]">
                {passQrPayload}
              </span>
            </div>

            {/* Live Waiting Status */}
            <div className="mt-3 p-3 rounded-xl bg-[#C3D8C9]/55 dark:bg-[#174A32] border border-[#A9C7B3]/70 dark:border-[#2E7050] flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#1F5C3F] dark:text-[#A9C7B3] animate-pulse shrink-0" />
              <div className="text-[11px] text-[#16201B] dark:text-[#F6F1E7]">
                <strong className="block text-[#1F5C3F] dark:text-[#8DBF4C]">Waiting for Cashier Scan...</strong>
                <span className="dark:text-[#C3D8C9]">Keep this screen open until the cashier applies your discount.</span>
              </div>
            </div>

            {/* Discount Tier Reference */}
            <div className="mt-3 p-3 rounded-xl bg-white/90 dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-[11px] text-[#2E4036] dark:text-[#C3D8C9] space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#16201B] dark:text-[#F6F1E7]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#A9C7B3]" />
                <span>Campus Cashier Discount Rates</span>
              </div>
              <div className="flex items-center justify-between text-[#55665D] dark:text-[#A9C7B3] pt-0.5">
                <span>50 Eco Pts = <strong className="text-[#D7263D] dark:text-[#FF7D8E]">RM1 Off</strong></span>
                <span>100 Pts = <strong className="text-[#D7263D] dark:text-[#FF7D8E]">RM2 Off</strong></span>
                <span>250 Pts = <strong className="text-[#D7263D] dark:text-[#FF7D8E]">RM5 Off</strong></span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
