import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useGreenBag } from '../context/GreenBagContext';
import { CollaborationOffer } from '../types/greenbag';
import {
  X,
  MapPin,
  CheckCircle2,
  Copy,
  Check,
  Tag,
  QrCode,
  Handshake,
} from 'lucide-react';

interface CollaborationOfferModalProps {
  offer: CollaborationOffer | null;
  onClose: () => void;
}

export const CollaborationOfferModal: React.FC<CollaborationOfferModalProps> = ({
  offer,
  onClose,
}) => {
  const {
    user,
    firebaseUser,
    setIsCashierDiscountOpen,
    setIsScannerOpen,
    setScannerMode,
    setPreselectedBagIdForReturn,
    showToast,
  } = useGreenBag();
  const [copied, setCopied] = useState(false);

  if (!offer) return null;

  const qrPayload = `ECOCARRY:USER:${firebaseUser?.uid || user.studentId}:${user.studentId}`;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(offer.promoCode);
      setCopied(true);
      showToast(`Copied partner code ${offer.promoCode}`, 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(`Code: ${offer.promoCode}`, 'info');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#16201B]/65 backdrop-blur-xs p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[26px] bg-[#F6F1E7] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold text-[#1F5C3F] dark:text-[#A9C7B3] flex items-center gap-1.5">
              <Handshake className="w-3.5 h-3.5" />
              <span>{offer.partnerName} · Collaboration Offer</span>
            </p>
            <h3 className="text-lg font-extrabold text-[#16201B] dark:text-[#F6F1E7] mt-0.5 leading-snug">
              {offer.title}
            </h3>
            <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-1 leading-relaxed">{offer.description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-[#55665D] dark:text-[#C3D8C9] hover:text-[#16201B] dark:hover:text-[#F6F1E7] hover:bg-[#C3D8C9]/55 dark:hover:bg-[#174A32] shrink-0"
            aria-label="Close offer details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Promo Code & Benefit Strip */}
        <div className="rounded-2xl bg-[#EFE7D6] dark:bg-[#233028] border border-[#DDD4C1] dark:border-[#F2C14E]/35 p-3.5 flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E4036] dark:text-[#C3D8C9]">
              Partner Promo Code
            </span>
            <p className="text-base font-extrabold font-mono tracking-wide text-[#1F5C3F] dark:text-[#A9C7B3]">
              {offer.promoCode}
            </p>
            <span className="text-[11px] font-bold text-[#D7263D] dark:text-[#FF7D8E]">{offer.discountBadge}</span>
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="px-3.5 py-2 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>

        {/* Verified EcoCarry Member Pass — keep QR wrapper bright */}
        <div className="rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] p-3.5 flex items-center gap-3.5">
          <div className="p-2 rounded-xl bg-[#F6F1E7] border border-[#DDD4C1] shrink-0">
            <QRCodeSVG value={qrPayload} size={76} fgColor="#1F5C3F" bgColor="#F6F1E7" />
          </div>
          <div className="min-w-0 space-y-1 text-xs">
            <p className="font-extrabold text-[#16201B] dark:text-[#F6F1E7] truncate">{user.studentName}</p>
            <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#1F5C3F] dark:text-[#A9C7B3] shrink-0" />
              <span className="truncate">{offer.location}</span>
            </p>
            <p className="text-[11px] text-[#1F5C3F] dark:text-[#8DBF4C] font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-[#2E7050] dark:text-[#8DBF4C] shrink-0" />
              <span className="truncate">{offer.requirement}</span>
            </p>
            <p className="text-[10px] text-[#55665D] dark:text-[#A9C7B3]">{offer.validUntil}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              setPreselectedBagIdForReturn(null);
              setScannerMode('borrow');
              setIsScannerOpen(true);
            }}
            className="py-3 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold flex items-center justify-center gap-1.5 shadow-tactile-sm"
          >
            <QrCode className="w-4 h-4 text-[#C3D8C9]" />
            <span>Scan Cashier QR</span>
          </button>
          {/* Bunga Raya Red #D7263D for Deal Discount Action */}
          <button
            type="button"
            onClick={() => {
              onClose();
              setIsCashierDiscountOpen(true);
            }}
            className="py-3 rounded-full bg-[#D7263D] hover:bg-[#b51d31] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-tactile-sm"
          >
            <Tag className="w-4 h-4" />
            <span>Use Points ({user.points})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
