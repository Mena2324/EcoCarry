import React, { useState, useEffect, useRef } from 'react';
import { useGreenBag } from '../context/GreenBagContext';
import {
  BagUsageProof,
  BagProofRewardPreference,
} from '../types/greenbag';
import {
  X,
  Camera,
  ImagePlus,
  Send,
  CheckCircle2,
  Clock,
  Landmark,
  Coins,
  AlertCircle,
  Sparkles,
  Trash2,
  QrCode,
} from 'lucide-react';

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const maxDim = 760;
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height / width) * maxDim);
            width = maxDim;
          } else {
            width = Math.round((width / height) * maxDim);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas compression unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        let quality = 0.72;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 290000 && quality > 0.3) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        if (dataUrl.length > 330000) {
          const smallCanvas = document.createElement('canvas');
          smallCanvas.width = Math.round(canvas.width * 0.7);
          smallCanvas.height = Math.round(canvas.height * 0.7);
          const sCtx = smallCanvas.getContext('2d');
          if (sCtx) {
            sCtx.drawImage(canvas, 0, 0, smallCanvas.width, smallCanvas.height);
            dataUrl = smallCanvas.toDataURL('image/jpeg', 0.6);
          }
        }

        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export const BagUsageProofModal: React.FC = () => {
  const {
    isBagProofModalOpen,
    setIsBagProofModalOpen,
    selectedProofIdForBank,
    setSelectedProofIdForBank,
    activeBags,
    setScannerMode,
    setIsScannerOpen,
    myBagProofs,
    submitBagUsageProof,
    submitBankDetailsForProof,
    showToast,
  } = useGreenBag();

  const [modalTab, setModalTab] = useState<'submit' | 'history'>('submit');
  const [placeName, setPlaceName] = useState('');
  const [caption, setCaption] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [rewardPreference, setRewardPreference] = useState<BagProofRewardPreference>('points');
  const [isCompressing, setIsCompressing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Bank form state keyed per active proof
  const [activeBankProofId, setActiveBankProofId] = useState<string | null>(null);
  const [bankName, setBankName] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [bankNote, setBankNote] = useState('');
  const [isSendingBank, setIsSendingBank] = useState(false);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isBagProofModalOpen) return;
    if (selectedProofIdForBank) {
      setModalTab('history');
      setActiveBankProofId(selectedProofIdForBank);
      const existing = myBagProofs.find((p) => p.id === selectedProofIdForBank);
      if (existing) {
        setBankName(existing.bankName || '');
        setAccountHolderName(existing.accountHolderName || existing.studentName || '');
        setAccountNumber(existing.accountNumber || '');
        setBankNote(existing.bankNote || '');
      }
    }
  }, [isBagProofModalOpen, selectedProofIdForBank, myBagProofs]);

  if (!isBagProofModalOpen) return null;

  const bankRequestedCount = myBagProofs.filter((p) => p.status === 'bank_requested').length;

  const handleClose = () => {
    setSelectedProofIdForBank(null);
    setActiveBankProofId(null);
    setIsBagProofModalOpen(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setIsCompressing(true);
    try {
      const compressed = await compressImageToDataUrl(file);
      setPhotoDataUrl(compressed);
    } catch (err: any) {
      showToast(err?.message || 'Could not process that image. Please try another photo.', 'warning');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoDataUrl) {
      showToast('Please take or choose a photo showing your reusable bag first.', 'warning');
      return;
    }
    setIsSubmitting(true);
    const ok = await submitBagUsageProof({
      placeName,
      caption,
      photoDataUrl,
      rewardPreference,
    });
    setIsSubmitting(false);
    if (ok) {
      setPlaceName('');
      setCaption('');
      setPhotoDataUrl('');
      setRewardPreference('points');
      setModalTab('history');
    }
  };

  const openBankFormForProof = (proof: BagUsageProof) => {
    setActiveBankProofId(proof.id);
    setBankName(proof.bankName || '');
    setAccountHolderName(proof.accountHolderName || proof.studentName || '');
    setAccountNumber(proof.accountNumber || '');
    setBankNote(proof.bankNote || '');
  };

  const handleBankSubmit = async (e: React.FormEvent, proofId: string) => {
    e.preventDefault();
    setIsSendingBank(true);
    const ok = await submitBankDetailsForProof(proofId, {
      bankName,
      accountHolderName,
      accountNumber,
      bankNote,
    });
    setIsSendingBank(false);
    if (ok) {
      setActiveBankProofId(null);
      setSelectedProofIdForBank(null);
    }
  };

  const renderStatusLabel = (proof: BagUsageProof) => {
    switch (proof.status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#707974]">
            <Clock className="w-3.5 h-3.5" />
            Pending Admin Review
          </span>
        );
      case 'points_awarded':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#186049]">
            <Coins className="w-3.5 h-3.5 text-[#D98327]" />
            +{proof.awardedPoints} Eco Pts Sent
          </span>
        );
      case 'bank_requested':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#D98327]">
            <Landmark className="w-3.5 h-3.5" />
            Bank Info Requested ({proof.cashAmountLabel || 'Cash Reward'})
          </span>
        );
      case 'bank_submitted':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#186049]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#4A943E]" />
            Bank Info Sent · Transfer Pending
          </span>
        );
      case 'cash_sent':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#226d1b]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#4A943E]" />
            Cash Sent ({proof.cashAmountLabel || 'Paid'})
          </span>
        );
      case 'declined':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#ba1a1a]">
            <AlertCircle className="w-3.5 h-3.5" />
            Not Verified
          </span>
        );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-xs p-2 sm:p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md max-h-[92vh] flex flex-col rounded-[26px] bg-[#FAF9F5] border border-[#E2DEC2] shadow-2xl overflow-hidden text-[#14261C]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E2DEC2] bg-[#def3e3]/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#186049] text-white flex items-center justify-center">
              <Camera className="w-4 h-4 text-[#93d8bb]" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-[#14261C]">
                Outside Bag Photo Reward
              </h2>
              <p className="text-[11px] text-[#2D3E35]">
                Use your bag outside partner stores · Earn points or cash
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="min-h-[44px] min-w-[44px] rounded-full text-[#2D3E35] hover:bg-white/80 flex items-center justify-center"
            aria-label="Close outside bag photo modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Switcher Tabs */}
        <div className="px-4 pt-3 pb-2 border-b border-[#E2DEC2] flex gap-2 bg-[#FAF9F5]">
          <button
            type="button"
            onClick={() => setModalTab('submit')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-colors ${
              modalTab === 'submit'
                ? 'bg-[#186049] text-white'
                : 'bg-white border border-[#E2DEC2] text-[#2D3E35] hover:bg-[#def3e3]'
            }`}
          >
            Send New Photo
          </button>
          <button
            type="button"
            onClick={() => setModalTab('history')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
              modalTab === 'history'
                ? 'bg-[#186049] text-white'
                : 'bg-white border border-[#E2DEC2] text-[#2D3E35] hover:bg-[#def3e3]'
            }`}
          >
            <span>My Submissions ({myBagProofs.length})</span>
            {bankRequestedCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#D98327] text-white text-[10px] font-extrabold flex items-center justify-center">
                {bankRequestedCount}
              </span>
            )}
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {modalTab === 'submit' ? (
            <form onSubmit={handleSubmitProof} className="space-y-4">
              {activeBags.length === 0 && (
                <div className="rounded-2xl bg-[#fff3e0] border border-[#D98327]/50 p-3.5 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-[#D98327] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-extrabold text-[#14261C]">
                        Activate an EcoCarry bag first
                      </p>
                      <p className="text-[11px] text-[#2D3E35] mt-0.5 leading-snug">
                        Scan a bag QR (#GB-0001 to #GB-0200) to activate your bag before sending 3rd-party / outside-partner photo rewards.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      setScannerMode('borrow');
                      setIsScannerOpen(true);
                    }}
                    className="w-full min-h-[42px] py-2 px-3 rounded-full bg-[#186049] hover:bg-[#004734] text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                  >
                    <QrCode className="w-3.5 h-3.5 text-[#93d8bb]" />
                    <span>Activate Bag QR Now</span>
                  </button>
                </div>
              )}

              {/* Ask Customer: Eco Points or Money (RM) */}
              <div className="space-y-2">
                <label className="block text-xs font-extrabold text-[#14261C]">
                  Would you like Eco Points or Money (RM)? *
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRewardPreference('points')}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      rewardPreference === 'points'
                        ? 'bg-[#186049] text-white border-[#186049] shadow-tactile-sm'
                        : 'bg-white border-[#E2DEC2] text-[#14261C] hover:bg-[#def3e3]/50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-extrabold text-xs">
                      <Coins className={`w-4 h-4 ${rewardPreference === 'points' ? 'text-[#ECE8AF]' : 'text-[#D98327]'}`} />
                      <span>Eco Points</span>
                    </div>
                    <p className={`text-[10px] mt-1 leading-snug ${rewardPreference === 'points' ? 'text-[#def3e3]' : 'text-[#707974]'}`}>
                      Use at campus cashiers &amp; vouchers
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRewardPreference('money')}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      rewardPreference === 'money'
                        ? 'bg-[#D98327] text-white border-[#D98327] shadow-tactile-sm'
                        : 'bg-white border-[#E2DEC2] text-[#14261C] hover:bg-[#ECE8AF]/50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-extrabold text-xs">
                      <Landmark className={`w-4 h-4 ${rewardPreference === 'money' ? 'text-white' : 'text-[#D98327]'}`} />
                      <span>Money (RM)</span>
                    </div>
                    <p className={`text-[10px] mt-1 leading-snug ${rewardPreference === 'money' ? 'text-white/90' : 'text-[#707974]'}`}>
                      Sent via bank after photo review
                    </p>
                  </button>
                </div>

                <p className="text-[11px] text-[#2D3E35] leading-relaxed bg-[#ECE8AF]/55 border border-[#E2DEC2] rounded-xl px-3 py-2">
                  Note: If you choose money, the amount depends on how much you bought and how many plastic bags you replaced in your photo —{' '}
                  <strong className="text-[#14261C]">RM 1</strong> for small,{' '}
                  <strong className="text-[#14261C]">RM 5</strong> for medium, or{' '}
                  <strong className="text-[#14261C]">RM 15</strong> if you filled 2 full bags.
                </p>
              </div>

              {/* Hidden file inputs */}
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                className="hidden"
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              {/* Photo Picker / Preview */}
              {photoDataUrl ? (
                <div className="relative rounded-2xl overflow-hidden border border-[#E2DEC2] bg-black/5">
                  <img
                    src={photoDataUrl}
                    alt="Bag usage preview"
                    className="w-full max-h-60 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl('')}
                    className="absolute top-2.5 right-2.5 min-h-[40px] min-w-[40px] px-3 rounded-full bg-black/70 hover:bg-black text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Change
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={isCompressing}
                    onClick={() => cameraInputRef.current?.click()}
                    className="min-h-[112px] p-4 rounded-2xl border-2 border-dashed border-[#186049]/40 bg-[#def3e3]/50 hover:bg-[#def3e3] flex flex-col items-center justify-center gap-2 text-center transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#186049] text-white flex items-center justify-center">
                      <Camera className="w-5 h-5 text-[#93d8bb]" />
                    </div>
                    <span className="text-xs font-extrabold text-[#14261C]">
                      {isCompressing ? 'Processing...' : 'Take Photo'}
                    </span>
                    <span className="text-[10px] text-[#2D3E35]">Use phone camera</span>
                  </button>

                  <button
                    type="button"
                    disabled={isCompressing}
                    onClick={() => galleryInputRef.current?.click()}
                    className="min-h-[112px] p-4 rounded-2xl border-2 border-dashed border-[#E2DEC2] bg-white hover:bg-[#ECE8AF]/40 flex flex-col items-center justify-center gap-2 text-center transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#ECE8AF] text-[#186049] flex items-center justify-center">
                      <ImagePlus className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-extrabold text-[#14261C]">
                      {isCompressing ? 'Processing...' : 'Upload Photo'}
                    </span>
                    <span className="text-[10px] text-[#2D3E35]">From gallery/files</span>
                  </button>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#14261C] mb-1">
                  Where did you use your bag? *
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={placeName}
                  onChange={(e) => setPlaceName(e.target.value)}
                  placeholder="e.g. Jaya Grocer, 99 Speedmart, Night Market"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E2DEC2] text-xs focus:outline-none focus:border-[#186049]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#14261C] mb-1">
                  Short Note (optional)
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="e.g. Brought my EcoCarry tote for groceries and skipped 3 plastic bags!"
                  className="w-full p-3 rounded-xl bg-white border border-[#E2DEC2] text-xs focus:outline-none focus:border-[#186049]"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isCompressing || !photoDataUrl || activeBags.length === 0}
                className="w-full min-h-[48px] py-3 px-4 rounded-full bg-[#186049] hover:bg-[#004734] disabled:opacity-50 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-tactile-sm transition-colors"
              >
                <Send className="w-4 h-4 text-[#93d8bb]" />
                <span>
                  {isSubmitting
                    ? 'Sending Photo...'
                    : rewardPreference === 'money'
                    ? 'Send Photo · Request Money (RM)'
                    : 'Send Photo · Request Eco Points'}
                </span>
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              {myBagProofs.length === 0 ? (
                <div className="py-8 px-4 text-center rounded-2xl bg-white border border-[#E2DEC2]">
                  <Sparkles className="w-8 h-8 text-[#4A943E] mx-auto mb-2" />
                  <p className="text-xs font-bold text-[#14261C]">No outside-bag photos sent yet</p>
                  <p className="text-[11px] text-[#707974] mt-1">
                    Send your first photo using your reusable bag outside partner stores!
                  </p>
                  <button
                    type="button"
                    onClick={() => setModalTab('submit')}
                    className="mt-3 px-4 py-2 rounded-full bg-[#186049] text-white text-xs font-bold"
                  >
                    Send a Photo
                  </button>
                </div>
              ) : (
                myBagProofs.map((proof) => {
                  const showBankForm = activeBankProofId === proof.id;
                  const canSubmitBank =
                    proof.status === 'bank_requested' || proof.status === 'bank_submitted';

                  return (
                    <div
                      key={proof.id}
                      className={`rounded-2xl border p-3.5 space-y-2.5 ${
                        proof.status === 'bank_requested'
                          ? 'bg-[#ECE8AF]/50 border-[#D98327]'
                          : 'bg-white border-[#E2DEC2]'
                      }`}
                    >
                      <div className="flex gap-3">
                        <img
                          src={proof.photoDataUrl}
                          alt={proof.placeName}
                          className="w-16 h-16 rounded-xl object-cover border border-[#E2DEC2] shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-extrabold text-[#14261C] truncate">
                            {proof.placeName}
                          </p>
                          <p className="text-[11px] text-[#2D3E35] line-clamp-2 mt-0.5">
                            {proof.caption}
                          </p>
                          {proof.rewardPreference && (
                            <p className="text-[10px] font-semibold text-[#186049] mt-1">
                              Requested: {proof.rewardPreference === 'money' ? 'Money (RM)' : 'Eco Points'}
                            </p>
                          )}
                          <div className="mt-1.5 flex items-center justify-between gap-2 flex-wrap">
                            {renderStatusLabel(proof)}
                            <span className="text-[10px] text-[#707974]">
                              {new Date(proof.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      {proof.adminMessage && (
                        <div className="rounded-xl bg-[#FAF9F5] border border-[#E2DEC2] px-3 py-2 text-[11px] text-[#14261C]">
                          <strong className="text-[#186049]">Admin Note: </strong>
                          {proof.adminMessage}
                        </div>
                      )}

                      {proof.status === 'bank_submitted' && proof.bankName && !showBankForm && (
                        <div className="rounded-xl bg-[#def3e3]/60 border border-[#4A943E]/30 px-3 py-2 text-[11px] text-[#14261C]">
                          <span className="font-bold">Submitted Bank: </span>
                          {proof.bankName} · {proof.accountHolderName} · {proof.accountNumber}
                        </div>
                      )}

                      {canSubmitBank && !showBankForm && (
                        <button
                          type="button"
                          onClick={() => openBankFormForProof(proof)}
                          className={`w-full min-h-[44px] py-2 px-3 rounded-full text-xs font-extrabold flex items-center justify-center gap-1.5 ${
                            proof.status === 'bank_requested'
                              ? 'bg-[#D98327] hover:bg-[#b56a1d] text-white'
                              : 'bg-white border border-[#E2DEC2] hover:bg-[#def3e3] text-[#186049]'
                          }`}
                        >
                          <Landmark className="w-3.5 h-3.5" />
                          <span>
                            {proof.status === 'bank_requested'
                              ? `Enter Bank Account to Receive ${proof.cashAmountLabel || 'Money'}`
                              : 'Edit Submitted Bank Details'}
                          </span>
                        </button>
                      )}

                      {showBankForm && (
                        <form
                          onSubmit={(e) => handleBankSubmit(e, proof.id)}
                          className="pt-2 border-t border-[#E2DEC2] space-y-2.5"
                        >
                          <p className="text-[11px] font-extrabold text-[#14261C]">
                            Private Bank Details (Only visible to you & admin)
                          </p>
                          <input
                            type="text"
                            required
                            maxLength={80}
                            value={bankName}
                            onChange={(e) => setBankName(e.target.value)}
                            placeholder="Bank Name (e.g. Maybank, CIMB, Touch 'n Go)"
                            className="w-full h-10 px-3 rounded-xl bg-[#FAF9F5] border border-[#E2DEC2] text-xs"
                          />
                          <input
                            type="text"
                            required
                            maxLength={100}
                            value={accountHolderName}
                            onChange={(e) => setAccountHolderName(e.target.value)}
                            placeholder="Account Holder Full Name"
                            className="w-full h-10 px-3 rounded-xl bg-[#FAF9F5] border border-[#E2DEC2] text-xs"
                          />
                          <input
                            type="text"
                            required
                            minLength={4}
                            maxLength={50}
                            value={accountNumber}
                            onChange={(e) => setAccountNumber(e.target.value)}
                            placeholder="Bank Account / DuitNow Number"
                            className="w-full h-10 px-3 rounded-xl bg-[#FAF9F5] border border-[#E2DEC2] text-xs font-mono"
                          />
                          <input
                            type="text"
                            maxLength={160}
                            value={bankNote}
                            onChange={(e) => setBankNote(e.target.value)}
                            placeholder="Optional note (e.g. DuitNow phone or branch)"
                            className="w-full h-10 px-3 rounded-xl bg-[#FAF9F5] border border-[#E2DEC2] text-xs"
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setActiveBankProofId(null)}
                              className="flex-1 min-h-[44px] rounded-full bg-white border border-[#E2DEC2] text-xs font-bold"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={isSendingBank}
                              className="flex-1 min-h-[44px] rounded-full bg-[#186049] hover:bg-[#004734] text-white text-xs font-extrabold"
                            >
                              {isSendingBank ? 'Sending...' : 'Send Bank Info'}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
