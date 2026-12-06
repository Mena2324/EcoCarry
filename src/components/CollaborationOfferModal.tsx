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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[26px] bg-[#FAF9F5] border border-[#E2DEC2] p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold text-[#186049] flex items-center gap-1.5">
              <Handshake className="w-3.5 h-3.5" />
              <span>{offer.partnerName} · Collaboration Offer</span>
            </p>
            <h3 className="text-lg font-extrabold text-[#14261C] mt-0.5 leading-snug">
              {offer.title}
            </h3>
            <p className="text-xs text-[#2D3E35] mt-1 leading-relaxed">{offer.description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-[#707974] hover:text-[#14261C] hover:bg-[#def3e3] shrink-0"
            aria-label="Close offer details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Promo Code & Benefit Strip */}
        <div className="rounded-2xl bg-[#ECE8AF] border border-[#E2DEC2] p-3.5 flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2D3E35]">
              Partner Promo Code
            </span>
            <p className="text-base font-extrabold font-mono tracking-wide text-[#186049]">
              {offer.promoCode}
            </p>
            <span className="text-[11px] text-[#2D3E35]">{offer.discountBadge}</span>
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="px-3.5 py-2 rounded-full bg-[#186049] hover:bg-[#004734] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>

        {/* Verified EcoCarry Member Pass */}
        <div className="rounded-2xl bg-white border border-[#E2DEC2] p-3.5 flex items-center gap-3.5">
          <div className="p-2 rounded-xl bg-[#FAF9F5] border border-[#E2DEC2] shrink-0">
            <QRCodeSVG value={qrPayload} size={76} fgColor="#186049" bgColor="#FAF9F5" />
          </div>
          <div className="min-w-0 space-y-1 text-xs">
            <p className="font-extrabold text-[#14261C] truncate">{user.studentName}</p>
            <p className="text-[11px] text-[#2D3E35] flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#186049] shrink-0" />
              <span className="truncate">{offer.location}</span>
            </p>
            <p className="text-[11px] text-[#186049] font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-[#4A943E] shrink-0" />
              <span className="truncate">{offer.requirement}</span>
            </p>
            <p className="text-[10px] text-[#707974]">{offer.validUntil}</p>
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
            className="py-3 rounded-full bg-[#186049] hover:bg-[#004734] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-tactile-sm"
          >
            <QrCode className="w-4 h-4 text-[#93d8bb]" />
            <span>Scan Cashier QR</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              setIsCashierDiscountOpen(true);
            }}
            className="py-3 rounded-full bg-[#D98327] hover:bg-[#c0711d] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-tactile-sm"
          >
            <Tag className="w-4 h-4" />
            <span>Use Points ({user.points})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
