import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { useGreenBag } from '../context/GreenBagContext';
import {
  X,
  Zap,
  ZapOff,
  RotateCcw,
  Sparkles,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { CASHIER_REPEAT_QR_ID, CASHIER_REPEAT_QR_TOKEN } from '../data/mockData';

export const ScannerModal: React.FC = () => {
  const {
    isScannerOpen,
    setIsScannerOpen,
    scannerMode,
    setActiveTab,
    firebaseUser,
    globalBags,
    activeBags,
    stations,
    preselectedBagIdForReturn,
    setPreselectedBagIdForReturn,
    borrowBag,
    returnBag,
    selectedStationForBorrow,
    showToast,
  } = useGreenBag();

  const [torchOn, setTorchOn] = useState(false);
  const [cameraStatus, setCameraStatus] = useState<'idle' | 'starting' | 'running' | 'error'>('idle');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [scanWarning, setScanWarning] = useState<string | null>(null);

  // Return step state
  const [selectedReturnBagId, setSelectedReturnBagId] = useState<string>(
    preselectedBagIdForReturn || (activeBags[0]?.id ?? '')
  );
  const [selectedReturnStationId, setSelectedReturnStationId] = useState<string>(stations[0]?.id ?? 'st-1');

  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const isScanningRef = useRef(false);
  const isVerifyingRef = useRef(false);
  const lastRejectedCodeRef = useRef<{ code: string; at: number }>({ code: '', at: 0 });

  // Update selected return bag
  useEffect(() => {
    if (preselectedBagIdForReturn) {
      setSelectedReturnBagId(preselectedBagIdForReturn);
    } else if (activeBags.length > 0 && !selectedReturnBagId) {
      setSelectedReturnBagId(activeBags[0].id);
    }
  }, [preselectedBagIdForReturn, activeBags]);

  const stopCamera = async () => {
    isScanningRef.current = false;
    if (html5QrCodeRef.current) {
      try {
        if (html5QrCodeRef.current.isScanning) {
          await html5QrCodeRef.current.stop();
        }
      } catch {
        // ignore stop errors
      }
    }
  };

  // Start real Html5Qrcode camera scanning when modal opens
  useEffect(() => {
    if (!isScannerOpen) {
      stopCamera();
      setIsVerifying(false);
      isVerifyingRef.current = false;
      setScanWarning(null);
      return;
    }
    setScanWarning(null);

    let isMounted = true;

    const startScanner = async () => {
      try {
        setCameraStatus('starting');
        setCameraError(null);

        // Give DOM time to mount #html5-qr-reader
        await new Promise((r) => setTimeout(r, 200));
        if (!isMounted) return;

        const qrRegion = document.getElementById('html5-qr-reader');
        if (!qrRegion) return;

        if (!html5QrCodeRef.current) {
          html5QrCodeRef.current = new Html5Qrcode('html5-qr-reader');
        }

        const qrScanner = html5QrCodeRef.current;

        await qrScanner.start(
          { facingMode: 'environment' },
          {
            fps: 12,
            qrbox: { width: 220, height: 220 },
            aspectRatio: 1.0,
          },
          (decodedText) => {
            if (!isScanningRef.current || isVerifyingRef.current) return;
            handleDecodedQr(decodedText, true);
          },
          () => {
            // Scan progress (frame skipped/no qr found)
          }
        );

        isScanningRef.current = true;
        setCameraStatus('running');
      } catch (err: any) {
        console.warn('Html5Qrcode camera error:', err);
        setCameraStatus('error');
        setCameraError(
          err?.name === 'NotAllowedError'
            ? 'Camera permission denied. Please enable camera access or verify QR code below.'
            : 'Camera scanner unavailable on this device. You can verify QR code below.'
        );
      }
    };

    startScanner();

    return () => {
      isMounted = false;
      stopCamera();
    };
  }, [isScannerOpen, scannerMode]);

  // Process decoded QR text: verify immediately, award +50 Eco Points, and redirect to Home
  const handleDecodedQr = async (rawText: string, fromCamera = false) => {
    if (isVerifyingRef.current) return;

    // Prevent rapid repeat camera errors on the same invalid QR frame
    if (
      fromCamera &&
      lastRejectedCodeRef.current.code === rawText &&
      Date.now() - lastRejectedCodeRef.current.at < 2000
    ) {
      return;
    }

    // Expected format: ECOCARRY:BAG:<bagId>:<token> or plain bag number (e.g. GB-0001)
    let bagId = '';
    let token = '';

    if (rawText.startsWith('ECOCARRY:BAG:')) {
      const parts = rawText.split(':');
      bagId = parts[2] || '';
      token = parts[3] || '';
    } else if (/GB-\d+/i.test(rawText)) {
      const match = rawText.match(/GB-\d+/i);
      bagId = match ? match[0].toUpperCase() : rawText.trim().toUpperCase();
    } else {
      bagId = rawText.trim().toUpperCase();
    }

    // Normalize to official format: GB-0001 through GB-0200
    if (/^GB-\d+$/i.test(bagId)) {
      const digits = bagId.replace('GB-', '');
      bagId = `GB-${digits.padStart(4, '0')}`;
    }

    if (scannerMode === 'borrow') {
      const isCashierRepeatQr = bagId === CASHIER_REPEAT_QR_ID;
      const stationId = selectedStationForBorrow || stations[0]?.id || 'st-1';

      if (isCashierRepeatQr) {
        if (activeBags.length === 0) {
          const msg = `Activate a bag (#GB-0001 to #GB-0200) first before scanning Cashier QR (${CASHIER_REPEAT_QR_ID}).`;
          lastRejectedCodeRef.current = { code: rawText, at: Date.now() };
          setScanWarning(msg);
          showToast(msg, 'warning');
          return;
        }
        setScanWarning(null);
        isVerifyingRef.current = true;
        setIsVerifying(true);
        try {
          const success = await borrowBag(
            stationId,
            CASHIER_REPEAT_QR_ID,
            token || CASHIER_REPEAT_QR_TOKEN
          );
          if (success) {
            setManualCode('');
            setScanWarning(null);
            await stopCamera();
            setIsScannerOpen(false);
            setActiveTab('home');
          } else {
            lastRejectedCodeRef.current = { code: rawText, at: Date.now() };
          }
        } finally {
          isVerifyingRef.current = false;
          setIsVerifying(false);
        }
        return;
      }

      const targetBag = globalBags.find(
        (b) => b.id.toUpperCase() === bagId || b.bagNumber.toUpperCase() === bagId
      );

      if (!targetBag) {
        const msg = `Unrecognized QR Code "${bagId}". Only official bag QR codes (#GB-0001 to #GB-0200) or Cashier QR (${CASHIER_REPEAT_QR_ID}) are accepted.`;
        lastRejectedCodeRef.current = { code: rawText, at: Date.now() };
        setScanWarning(msg);
        showToast(msg, 'warning');
        return;
      }

      if (targetBag.status === 'missing') {
        const msg = `Bag #${targetBag.bagNumber} is currently flagged as missing and cannot be scanned.`;
        lastRejectedCodeRef.current = { code: rawText, at: Date.now() };
        setScanWarning(msg);
        showToast(msg, 'warning');
        return;
      }

      // Block repeat scans on GB-0001..GB-0200 once linked to ANY account (including same owner)
      if (targetBag.status === 'borrowed' || targetBag.currentBorrowerId) {
        lastRejectedCodeRef.current = { code: rawText, at: Date.now() };
        const msg =
          targetBag.currentBorrowerId === firebaseUser?.uid
            ? `This bag (#${targetBag.bagNumber}) is already in use on your account. Scan Cashier QR ${CASHIER_REPEAT_QR_ID} for repeat +50 points scans.`
            : `This bag (#${targetBag.bagNumber}) is already in use by another user. It cannot be activated until returned or reported missing.`;
        setScanWarning(msg);
        showToast(msg, 'warning');
        return;
      }

      setScanWarning(null);
      isVerifyingRef.current = true;
      setIsVerifying(true);
      try {
        const success = await borrowBag(
          stationId,
          targetBag.id,
          token || targetBag.qrToken
        );
        if (success) {
          setManualCode('');
          setScanWarning(null);
          await stopCamera();
          setIsScannerOpen(false);
          setActiveTab('home');
        } else {
          lastRejectedCodeRef.current = { code: rawText, at: Date.now() };
          setScanWarning(`This bag (#${targetBag.bagNumber}) is already in use or cannot be verified right now.`);
        }
      } finally {
        isVerifyingRef.current = false;
        setIsVerifying(false);
      }
    } else {
      // Return mode: Match with active bags and allow direct confirmation
      const myBag = activeBags.find(
        (b) => b.id.toUpperCase() === bagId || b.bagNumber.toUpperCase() === bagId
      );
      if (myBag) {
        setSelectedReturnBagId(myBag.id);
        showToast(`Selected bag ${myBag.bagNumber} for return drop-off.`, 'info');
      } else if (activeBags.length > 0) {
        showToast(`Scanned code ${bagId}. Confirm return below.`, 'info');
      }
    }
  };

  const handleConfirmReturn = async () => {
    if (!selectedReturnBagId || isVerifyingRef.current) return;
    isVerifyingRef.current = true;
    setIsVerifying(true);
    try {
      const success = await returnBag(selectedReturnBagId, selectedReturnStationId);
      if (success) {
        await stopCamera();
        setIsScannerOpen(false);
        setPreselectedBagIdForReturn(null);
        setActiveTab('home');
      }
    } finally {
      isVerifyingRef.current = false;
      setIsVerifying(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim() || isVerifyingRef.current) return;
    await handleDecodedQr(manualCode.trim(), false);
  };

  if (!isScannerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#16201B] text-[#F6F1E7]">
      {/* Top App Bar */}
      <div className="flex items-center justify-between gap-2 px-4 sm:px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-white/10 bg-[#16201B]/95 backdrop-blur-md z-10">
        <div className="min-w-0 flex-1">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#8DBF4C] block truncate">
            {scannerMode === 'borrow'
              ? activeBags.length === 0
                ? 'Step 1 · Bag Activation'
                : 'Cashier QR Verification'
              : 'Kiosk Drop-Off'}
          </span>
          <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[#F6F1E7] truncate">
            {scannerMode === 'borrow'
              ? activeBags.length === 0
                ? 'Activate Bag QR & Earn +50 Pts'
                : 'Scan Bag or Cashier QR (+50 Pts)'
              : 'Return Bag to Station'}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setTorchOn(!torchOn)}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              torchOn ? 'bg-[#F2C14E] text-[#16201B] shadow-tactile-sm' : 'bg-white/10 hover:bg-white/20 text-[#F6F1E7]'
            }`}
            title="Toggle Light"
          >
            {torchOn ? <Zap className="w-5 h-5 fill-current" /> : <ZapOff className="w-5 h-5" />}
          </button>

          <button
            onClick={() => {
              stopCamera();
              setIsScannerOpen(false);
            }}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-[#F6F1E7] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Viewfinder Center Stage */}
      <div className="relative flex-1 flex flex-col items-center px-4 overflow-y-auto py-3 sm:py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex flex-col items-center w-full max-w-sm my-auto">
          {/* Real Html5Qrcode Camera Scanner Container */}
          <div className="relative w-[216px] h-[216px] sm:w-[260px] sm:h-[260px] rounded-[24px] overflow-hidden bg-black/50 border border-white/15 shadow-tactile-fab flex items-center justify-center">
            <div id="html5-qr-reader" className="w-full h-full object-cover" />

            {/* Four corner brackets (Pandan #8DBF4C) */}
            <div className="absolute top-2 left-2 w-8 h-8 border-t-[3px] border-l-[3px] border-[#8DBF4C] rounded-tl-xl pointer-events-none z-20" />
            <div className="absolute top-2 right-2 w-8 h-8 border-t-[3px] border-r-[3px] border-[#8DBF4C] rounded-tr-xl pointer-events-none z-20" />
            <div className="absolute bottom-2 left-2 w-8 h-8 border-b-[3px] border-l-[3px] border-[#8DBF4C] rounded-bl-xl pointer-events-none z-20" />
            <div className="absolute bottom-2 right-2 w-8 h-8 border-b-[3px] border-r-[3px] border-[#8DBF4C] rounded-br-xl pointer-events-none z-20" />

            {/* Animated scan beam */}
            <div className="absolute inset-x-2 h-1 bg-gradient-to-r from-transparent via-[#8DBF4C] to-transparent shadow-[0_0_12px_#8DBF4C] animate-scan-beam pointer-events-none z-20" />

            {(cameraStatus === 'starting' || isVerifying) && (
              <div className="absolute inset-0 bg-[#16201B]/75 flex flex-col items-center justify-center z-30 text-center p-4">
                <RefreshCw className="w-8 h-8 text-[#8DBF4C] animate-spin mb-2" />
                <span className="text-xs font-semibold text-[#F6F1E7]">
                  {isVerifying ? 'Verifying QR & Adding +50 Eco Points...' : 'Starting Camera...'}
                </span>
              </div>
            )}
          </div>

          {/* Reticle Instructions */}
          <div className="mt-3 sm:mt-4 px-4 py-2 rounded-full bg-[#174A32] border border-[#A9C7B3]/25 text-center shadow-md">
            <p className="text-xs font-semibold text-[#F6F1E7] tracking-wide">
              {scannerMode === 'borrow'
                ? activeBags.length === 0
                  ? 'Scan your bag QR (#GB-0001–#GB-0200) to activate first'
                  : 'Scan cashier QR (GB-1111) to receive +50 Eco Points'
                : 'Scan return kiosk barcode or confirm below'}
            </p>
          </div>

          {scanWarning && (
            <div
              role="alert"
              className="w-full mt-3 p-3.5 rounded-2xl bg-[#F2C14E] border-2 border-[#16201B]/20 text-[#16201B] flex items-start gap-2.5 shadow-tactile-sm"
            >
              <AlertCircle className="w-4 h-4 text-[#16201B] shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold leading-snug">{scanWarning}</p>
              </div>
              <button
                type="button"
                onClick={() => setScanWarning(null)}
                aria-label="Dismiss warning"
                className="p-0.5 rounded-full hover:bg-black/10 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {cameraError && (
            <p className="text-[11px] text-[#F2C14E] mt-2 flex items-center gap-1 text-center bg-black/40 p-2 rounded-xl">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {cameraError}
            </p>
          )}

          {/* Mode-specific Verification / Return Section */}
          {scannerMode === 'borrow' ? (
            <div className="w-full mt-4 sm:mt-6 bg-[#F6F1E7] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] text-[#16201B] dark:text-[#F6F1E7] p-4 rounded-[20px] shadow-tactile-md">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1F5C3F] dark:text-[#A9C7B3]">
                  {activeBags.length === 0 ? 'Activate Physical Bag QR' : 'Verify Cashier QR Code'}
                </span>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#C3D8C9]/65 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#8DBF4C] flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#8F6500] dark:text-[#F2C14E]" /> +50 Pts / Scan
                </span>
              </div>

              <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] mb-3 leading-relaxed">
                {activeBags.length === 0 ? (
                  <>
                    Scan a bag QR (<strong>#GB-0001</strong> to <strong>#GB-0200</strong>) first to activate your bag. Cashier Repeat QR (<strong>{CASHIER_REPEAT_QR_ID}</strong>) and 3rd-party photo rewards unlock after bag activation.
                  </>
                ) : (
                  <>
                    Bag active! Scan Cashier QR <strong>{CASHIER_REPEAT_QR_ID}</strong> for +50 Eco Points at every checkout, or link another bag (#GB-0001 to #GB-0200).
                  </>
                )}
              </p>

              <form onSubmit={handleManualSubmit}>
                <div className="relative">
                  <input
                    type="text"
                    placeholder={
                      activeBags.length === 0
                        ? 'Enter Bag QR (e.g. GB-0001)'
                        : 'Enter Cashier or Bag QR (e.g. GB-1111)'
                    }
                    value={manualCode}
                    onChange={(e) => {
                      setManualCode(e.target.value);
                      if (scanWarning) setScanWarning(null);
                    }}
                    disabled={isVerifying}
                    className="w-full h-[48px] rounded-[12px] bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[2px] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] pl-3.5 pr-24 text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70 outline-none transition-all"
                  />
                  <button
                    type="submit"
                    disabled={isVerifying || !manualCode.trim()}
                    className="absolute right-1.5 top-1.5 bottom-1.5 px-3.5 rounded-lg bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] disabled:opacity-50 transition-colors flex items-center gap-1"
                  >
                    {isVerifying ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Verifying</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verify</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* Return Bag Flow */
            <div className="w-full mt-4 sm:mt-6 bg-[#F6F1E7] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] text-[#16201B] dark:text-[#F6F1E7] p-4 rounded-[20px] shadow-tactile-md">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-[#1F5C3F] dark:text-[#A9C7B3] mb-2">
                Select Linked Bag to Return
              </span>

              {activeBags.length === 0 ? (
                <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] py-2 text-center">
                  You currently have no active bags linked to your account.
                </p>
              ) : (
                <div className="space-y-2 mb-3 max-h-36 overflow-y-auto">
                  {activeBags.map((bag) => (
                    <label
                      key={bag.id}
                      className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all ${
                        selectedReturnBagId === bag.id
                          ? 'bg-[#C3D8C9]/55 dark:bg-[#174A32] border-[#1F5C3F] dark:border-[#A9C7B3]'
                          : 'bg-white dark:bg-[#22342B] border-[#DDD4C1] dark:border-[#2E4238]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="returnBag"
                          checked={selectedReturnBagId === bag.id}
                          onChange={() => setSelectedReturnBagId(bag.id)}
                          className="accent-[#1F5C3F]"
                        />
                        <div>
                          <span className="block text-xs font-bold text-[#16201B] dark:text-[#F6F1E7]">
                            {bag.bagNumber} — {bag.type}
                          </span>
                          <span className="text-[10px] text-[#2E4036] dark:text-[#C3D8C9]">
                            Linked from {bag.borrowedStationName}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1F5C3F] text-[#F6F1E7]">
                        Linked
                      </span>
                    </label>
                  ))}
                </div>
              )}

              <div className="mb-4">
                <label className="block text-[11px] font-bold text-[#2E4036] dark:text-[#C3D8C9] mb-1">
                  Return Drop-off Kiosk:
                </label>
                <select
                  value={selectedReturnStationId}
                  onChange={(e) => setSelectedReturnStationId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7] font-semibold outline-none focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3]"
                >
                  {stations.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.shortName})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleConfirmReturn}
                disabled={activeBags.length === 0 || isVerifying}
                className="w-full py-3.5 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] disabled:opacity-50 text-[#F6F1E7] font-bold text-xs shadow-tactile-sm transition-all flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                {isVerifying ? 'Returning...' : 'Confirm Return to Kiosk'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
