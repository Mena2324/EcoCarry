import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useGreenBag } from '../context/GreenBagContext';
import {
  Sparkles,
  Check,
  Award,
  X,
  CheckCircle2,
  Clock,
  Tag,
} from 'lucide-react';
import { RewardVoucher } from '../types/greenbag';

export const RewardsView: React.FC = () => {
  const { stampSlots, user, userVouchers } = useGreenBag();
  const [selectedVoucherForModal, setSelectedVoucherForModal] = useState<RewardVoucher | null>(null);

  const visibleStamps = stampSlots.slice(0, 5);
  const stampedCount = visibleStamps.filter((s) => s.isStamped).length;

  return (
    <div className="space-y-6 pb-28 pt-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-[#2D3E35] uppercase tracking-wider">
            Green Loyalty
          </span>
          <h1 className="text-2xl font-extrabold text-[#14261C] tracking-tight">
            Loyalty Stamp Card
          </h1>
        </div>
        <div className="flex items-center gap-1.5 bg-[#ECE8AF] border border-[#E2DEC2] px-3 py-1.5 rounded-full text-xs font-bold text-[#186049] shadow-tactile-sm">
          <Award className="w-4 h-4 text-[#D98327]" />
          <span>{user.points} Eco Pts</span>
        </div>
      </div>

      {/* Featured 5-Stamp Card */}
      <div className="relative rounded-[22px] bg-[#ECE8AF] border border-[#E2DEC2] p-5 shadow-tactile-md overflow-hidden">
        <div className="absolute top-0 right-10 w-6 h-3 bg-[#FAF9F5] rounded-b-full border-b border-x border-[#E2DEC2]" />

        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-[#186049] text-white">
                APU Loyalty Card
              </span>
              <span className="text-xs font-bold text-[#186049]">
                {stampedCount} of 5 Collected
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-[#14261C] mt-1 tracking-tight">
              Cashier Scan Loyalty Passport
            </h2>
            <p className="text-xs text-[#2D3E35]">
              Earn 1 gold stamp &amp; +50 Eco Points every time a cashier verifies your QR scan.
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#FAF9F5] border border-[#E2DEC2] flex items-center justify-center text-[#D98327] shadow-tactile-sm">
            <Sparkles className="w-5 h-5 fill-current" />
          </div>
        </div>

        {/* 5 Stamp Slots Grid */}
        <div className="grid grid-cols-5 gap-2.5 my-4">
          {visibleStamps.map((slot) => (
            <div
              key={slot.index}
              className={`aspect-square rounded-2xl flex flex-col items-center justify-center p-1 relative transition-all ${
                slot.isStamped
                  ? 'bg-[#FAF9F5] border-2 border-[#D98327] shadow-sm transform scale-105'
                  : 'bg-[#FAF9F5]/60 border-2 border-dashed border-[#E2DEC2]'
              }`}
            >
              {slot.isStamped ? (
                <>
                  <div className="w-8 h-8 rounded-full bg-[#D98327] text-white flex items-center justify-center shadow-inner">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                  <span className="text-[9px] font-extrabold text-[#D98327] mt-0.5">
                    #{slot.index}
                  </span>
                </>
              ) : (
                <span className="text-xs font-extrabold text-[#707974]">{slot.index}</span>
              )}
            </div>
          ))}
        </div>

        {/* Progress Footer */}
        <div className="pt-2 border-t border-[#E2DEC2] flex items-center justify-between text-xs">
          <span className="text-[#2D3E35] font-semibold">
            {stampedCount >= 5
              ? '🎉 Card completed! All 5 stamps collected.'
              : `${5 - stampedCount} cashier scan${5 - stampedCount === 1 ? '' : 's'} to complete full card`}
          </span>
          <span className="text-[11px] font-bold text-[#186049]">
            {Math.min(100, Math.round((stampedCount / 5) * 100))}%
          </span>
        </div>
      </div>

      {/* User's Issued Single-Use Vouchers */}
      {userVouchers.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#14261C] tracking-tight">
                My Single-Use Vouchers
              </h2>
              <span className="w-5 h-5 rounded-full bg-[#186049] text-white text-[11px] font-bold flex items-center justify-center">
                {userVouchers.length}
              </span>
            </div>
            <span className="text-xs text-[#707974] font-medium">Server verified</span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {userVouchers.map((voucher) => (
              <div
                key={voucher.id}
                onClick={() => setSelectedVoucherForModal(voucher)}
                className="p-3.5 rounded-2xl bg-white border border-[#4A943E]/40 hover:border-[#186049] shadow-tactile-sm cursor-pointer transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#def3e3] text-[#186049] flex items-center justify-center">
                    <Tag className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-extrabold text-[#14261C] block group-hover:text-[#186049]">
                      {voucher.rewardName}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-[#186049]">
                      {voucher.code}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#def3e3] text-[#186049] uppercase">
                    Single-Use Code
                  </span>
                  <span className="text-[10px] text-[#707974] block mt-0.5">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-[24px] bg-[#FAF9F5] border border-[#E2DEC2] p-6 shadow-tactile-fab relative">
            <button
              onClick={() => setSelectedVoucherForModal(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-[#def3e3] text-[#2D3E35]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A943E] bg-[#def3e3] px-2.5 py-1 rounded-full">
                Single-Use Campus Voucher
              </span>
              <h3 className="text-lg font-extrabold text-[#14261C] mt-2">
                {selectedVoucherForModal.rewardName}
              </h3>
              <p className="text-xs text-[#2D3E35] mt-0.5">
                Issued to: {selectedVoucherForModal.studentName}
              </p>

              {/* QR Voucher Code Box */}
              <div className="my-5 p-4 rounded-2xl bg-white border border-[#E2DEC2] flex flex-col items-center justify-center shadow-inner">
                <div className="p-3 bg-[#FAF9F5] rounded-xl border border-[#E2DEC2] flex flex-col items-center justify-center">
                  <QRCodeSVG
                    value={`ECOCARRY:VOUCHER:${selectedVoucherForModal.code}`}
                    size={136}
                    bgColor="#FAF9F5"
                    fgColor="#186049"
                    level="M"
                  />
                </div>
                <span className="text-xs font-mono font-bold text-[#186049] tracking-widest mt-3 bg-[#def3e3] px-3 py-1 rounded-full">
                  {selectedVoucherForModal.code}
                </span>
                <span className="text-[10px] text-[#707974] mt-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Valid until {new Date(selectedVoucherForModal.expiresAt).toLocaleDateString()}
                </span>
              </div>

              <div className="text-left bg-[#e3f9e9] p-3 rounded-xl border border-[#E2DEC2]/60 text-xs space-y-1 mb-4">
                <div className="flex items-center gap-1.5 font-bold text-[#186049]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Verified Single-Use Token</span>
                </div>
                <p className="text-[11px] text-[#2D3E35]">
                  Present this unique voucher code to cashier before payment. Once redeemed, it will be marked complete.
                </p>
              </div>

              <button
                onClick={() => setSelectedVoucherForModal(null)}
                className="w-full py-3.5 rounded-full bg-[#186049] hover:bg-[#004734] text-white text-xs font-bold transition-all shadow-tactile-sm"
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
