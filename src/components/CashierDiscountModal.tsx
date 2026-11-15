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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm max-h-[92vh] overflow-y-auto rounded-[24px] bg-[#FAF9F5] border border-[#E2DEC2] p-5 shadow-tactile-fab relative">
        <button
          onClick={() => setIsCashierDiscountOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-[#def3e3] text-[#2D3E35] transition-colors"
          aria-label="Close Cashier Discount"
        >
          <X className="w-5 h-5" />
        </button>

        {confirmedDeduction ? (
          /* Real-time Cashier Verification Receipt */
          <div className="text-center py-2">
            <div className="w-16 h-16 rounded-full bg-[#def3e3] text-[#186049] flex items-center justify-center mx-auto mb-3 border-2 border-[#4A943E]">
              <CheckCircle2 className="w-9 h-9 text-[#4A943E]" />
            </div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#186049] bg-[#def3e3] px-2.5 py-1 rounded-full">
              Verified by Cashier
            </span>
            <h2 className="text-xl font-extrabold text-[#14261C] mt-2 tracking-tight">
              Cashier Discount Applied
            </h2>
            <p className="text-xs text-[#2D3E35] mt-1">{confirmedDeduction.label}</p>

            <div className="my-5 p-4 rounded-2xl bg-[#ECE8AF] border border-[#E2DEC2] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#2D3E35] font-semibold">Points Deducted</span>
                <span className="font-extrabold text-[#b86b1b]">
                  -{confirmedDeduction.deductedPts} Eco Pts
                </span>
              </div>
              <div className="flex items-center justify-between text-xs pt-2 border-t border-[#E2DEC2]">
                <span className="text-[#2D3E35] font-semibold">Remaining Balance</span>
                <span className="font-extrabold text-[#186049]">
                  {confirmedDeduction.newBalance} Eco Pts
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#707974]">
                <span>Verified At</span>
                <span>{confirmedDeduction.time}</span>
              </div>
            </div>

            <button
              onClick={() => setIsCashierDiscountOpen(false)}
              className="w-full py-3.5 rounded-full bg-[#186049] hover:bg-[#004734] text-white text-xs font-bold shadow-tactile-sm transition-colors"
            >
              Done / Back to Home
            </button>
          </div>
        ) : (
          /* Student Checkout Discount Pass (Cashier scans this QR from Cashier POS) */
          <div>
            <div className="pr-8">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#D98327] bg-[#fff3e0] px-2.5 py-1 rounded-full inline-flex items-center gap-1 border border-[#D98327]/30">
                <Tag className="w-3 h-3" /> Cashier Verification Required
              </span>
              <h2 className="text-xl font-extrabold text-[#14261C] mt-2 tracking-tight">
                Show Pass to Cashier
              </h2>
              <p className="text-xs text-[#2D3E35] mt-0.5 leading-relaxed">
                Present this QR code to the cashier at checkout. Only the cashier can deduct your points to apply a discount.
              </p>
            </div>

            {/* Live Balance Card */}
            <div className="mt-4 p-3.5 rounded-2xl bg-[#ECE8AF] border border-[#E2DEC2] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#186049] block">
                  Available Eco Points
                </span>
                <span className="text-2xl font-extrabold text-[#14261C]">
                  {user.points} Eco Pts
                </span>
              </div>
              <div className="w-10 h-10 rounded-full bg-[#FAF9F5] border border-[#E2DEC2] flex items-center justify-center text-[#D98327]">
                <Award className="w-5 h-5" />
              </div>
            </div>

            {/* Large Scannable Student QR */}
            <div className="mt-3 p-4 rounded-2xl bg-white border border-[#E2DEC2] flex flex-col items-center text-center shadow-inner">
              <div className="p-2.5 rounded-xl bg-[#FAF9F5] border border-[#E2DEC2]">
                <QRCodeSVG
                  value={passQrPayload}
                  size={156}
                  bgColor="#FAF9F5"
                  fgColor="#14261C"
                  level="M"
                />
              </div>
              <span className="text-xs font-extrabold text-[#14261C] mt-2.5">
                {user.studentName}
              </span>
              <span className="font-mono text-[10px] font-bold text-[#186049] tracking-wider">
                {user.studentId} • CASHIER DISCOUNT PASS
              </span>
              <span className="mt-1.5 text-[10px] font-mono text-[#707974] break-all select-all bg-[#FAF9F5] px-2 py-1 rounded-lg border border-[#E2DEC2]/70">
                {passQrPayload}
              </span>
            </div>

            {/* Live Waiting Status */}
            <div className="mt-3 p-3 rounded-xl bg-[#def3e3] border border-[#4A943E]/30 flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#186049] animate-pulse shrink-0" />
              <div className="text-[11px] text-[#14261C]">
                <strong className="block text-[#186049]">Waiting for Cashier Scan...</strong>
                <span>Keep this screen open until the cashier applies your discount.</span>
              </div>
            </div>

            {/* Discount Tier Reference (read-only) */}
            <div className="mt-3 p-3 rounded-xl bg-white border border-[#E2DEC2] text-[11px] text-[#2D3E35] space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#14261C]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#186049]" />
                <span>Campus Cashier Discount Rates</span>
              </div>
              <div className="flex items-center justify-between text-[#707974] pt-0.5">
                <span>50 Eco Pts = <strong className="text-[#186049]">RM1 Off</strong></span>
                <span>100 Pts = <strong className="text-[#186049]">RM2 Off</strong></span>
                <span>250 Pts = <strong className="text-[#186049]">RM5 Off</strong></span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
