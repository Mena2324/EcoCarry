import React, { useState, useEffect } from 'react';
import { useGreenBag } from '../context/GreenBagContext';
import {
  X,
  Database,
  Users,
  ShoppingBag,
  Download,
  Search,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Clock,
  PlusCircle,
  FileSpreadsheet,
  FileCode,
  Sparkles,
  HelpCircle,
  ArrowRight,
  UserCheck,
  RefreshCw,
  Sliders,
  Check,
  Calendar,
  Megaphone,
  Radio,
  FileText,
  BarChart3,
  Printer,
  Trash2,
  Play,
  AlertCircle,
  Eye,
  Send,
  Zap,
  Scan,
  Tag,
  Camera,
  Landmark,
  Coins,
  Copy,
} from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { DevAccount } from '../data/mockData';
import { CampusEcoEvent, BagUsageProof } from '../types/greenbag';

export const DeveloperConsoleModal: React.FC = () => {
  const {
    isDevConsoleOpen,
    setIsDevConsoleOpen,
    isCurrentUserAdmin,
    devAccounts,
    adminAwardPoints,
    adminDeductPointsForDiscount,
    adminResolveBag,
    exportAllData,
    exportComprehensiveUserReport,
    fetchAllUsersForReport,
    fetchStudentAccountByQrOrId,
    events,
    createCampusEvent,
    publishEventNow,
    toggleEventStatus,
    deleteCampusEvent,
    deleteAllCampusEvents,
    firebaseProjectId,
    firebaseConnected,
    activeBags,
    globalBags,
    seedAll200BagsToFirestore,
    stations,
    allBagProofs,
    devConsoleInitialTab,
    setDevConsoleInitialTab,
    adminAwardPointsForProof,
    adminRequestBankForProof,
    adminMarkProofCashSent,
    adminDeclineBagProof,
    showToast,
  } = useGreenBag();

  const [activeTab, setActiveTab] = useState<'cashier' | 'proofs' | 'events' | 'report' | 'accounts' | 'loans' | 'export' | 'testing'>('cashier');
  const [proofFilter, setProofFilter] = useState<'needs_action' | 'all' | 'points' | 'cash'>('needs_action');
  const [proofPointsMap, setProofPointsMap] = useState<Record<string, string>>({});
  const [proofCashAmountMap, setProofCashAmountMap] = useState<Record<string, string>>({});
  const [proofNoteMap, setProofNoteMap] = useState<Record<string, string>>({});
  const [proofBusyId, setProofBusyId] = useState<string | null>(null);
  const [zoomedProofPhoto, setZoomedProofPhoto] = useState<BagUsageProof | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFacultyFilter, setSelectedFacultyFilter] = useState('ALL');
  const [selectedAccountForInspection, setSelectedAccountForInspection] = useState<DevAccount | null>(null);
  const [customDiscountPts, setCustomDiscountPts] = useState<string>('50');
  const [isApplyingPointsAction, setIsApplyingPointsAction] = useState<boolean>(false);
  const inspectDrawerRef = React.useRef<HTMLDivElement | null>(null);

  // Cashier POS Scanner & Student Lookup State
  const [cashierLookupInput, setCashierLookupInput] = useState('');
  const [cashierStudent, setCashierStudent] = useState<DevAccount | null>(null);
  const [cashierCustomPts, setCashierCustomPts] = useState('50');
  const [isCashierBusy, setIsCashierBusy] = useState(false);
  const [isCashierCamOn, setIsCashierCamOn] = useState(false);
  const [cashierCamError, setCashierCamError] = useState<string | null>(null);
  const [cashierReceiptMsg, setCashierReceiptMsg] = useState<string | null>(null);
  const cashierQrRef = React.useRef<Html5Qrcode | null>(null);

  // 200 Bags Inventory state
  const [bagSearchQuery, setBagSearchQuery] = useState('');
  const [bagStatusFilter, setBagStatusFilter] = useState<'all' | 'available' | 'borrowed' | 'missing'>('all');

  // Live reporting state
  const [liveReportAccounts, setLiveReportAccounts] = useState<DevAccount[]>(devAccounts);
  const [isRefreshingUsers, setIsRefreshingUsers] = useState(false);
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);

  // New Event Form State
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDescription, setNewEventDescription] = useState('');
  const [newEventBadge, setNewEventBadge] = useState('2X ECO POINTS');
  const [newEventLocation, setNewEventLocation] = useState('All Campus Kiosks');
  const [newEventBonus, setNewEventBonus] = useState(100);
  const [newEventMultiplier, setNewEventMultiplier] = useState(2);
  const [newEventStart, setNewEventStart] = useState(() => new Date().toISOString().slice(0, 16));
  const [newEventEnd, setNewEventEnd] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 16);
  });
  const [newPublishImmediate, setNewPublishImmediate] = useState(true);

  const stopCashierCamera = async () => {
    if (cashierQrRef.current) {
      try {
        if (cashierQrRef.current.isScanning) {
          await cashierQrRef.current.stop();
        }
      } catch {
        // ignore
      }
    }
    setIsCashierCamOn(false);
  };

  const handleCashierResolveStudent = async (qrOrText: string) => {
    const clean = qrOrText.trim();
    if (!clean) return;
    setIsCashierBusy(true);
    setCashierReceiptMsg(null);
    const found = await fetchStudentAccountByQrOrId(clean);
    setIsCashierBusy(false);
    if (found) {
      setCashierStudent(found);
      setCashierLookupInput(clean);
      showToast(`Student loaded: ${found.studentName} (${found.points} pts)`, 'success');
    } else {
      showToast(`No student found matching "${clean}". Make sure they have signed in.`, 'warning');
    }
  };

  const startCashierCamera = async () => {
    setCashierCamError(null);
    setIsCashierCamOn(true);
    await new Promise((r) => setTimeout(r, 150));
    try {
      if (!cashierQrRef.current) {
        cashierQrRef.current = new Html5Qrcode('html5-qr-cashier-pos');
      }
      await cashierQrRef.current.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 200, height: 200 }, aspectRatio: 1.0 },
        async (decoded) => {
          await stopCashierCamera();
          await handleCashierResolveStudent(decoded);
        },
        () => {}
      );
    } catch (err: any) {
      setIsCashierCamOn(false);
      setCashierCamError(
        err?.name === 'NotAllowedError'
          ? 'Camera permission denied. Paste student QR or select student below.'
          : 'Camera unavailable on this device. Paste student QR or select student below.'
      );
    }
  };

  // Sync requested initial tab whenever console opens
  useEffect(() => {
    if (isDevConsoleOpen && devConsoleInitialTab) {
      setActiveTab(devConsoleInitialTab);
    }
  }, [isDevConsoleOpen, devConsoleInitialTab]);

  // Stop camera if modal closes or tab changes away from cashier
  useEffect(() => {
    if (!isDevConsoleOpen || activeTab !== 'cashier') {
      stopCashierCamera();
    }
  }, [isDevConsoleOpen, activeTab]);

  // Load live user data when opening console or switching tabs
  useEffect(() => {
    if (isDevConsoleOpen && (activeTab === 'report' || activeTab === 'accounts' || activeTab === 'cashier')) {
      refreshLiveUsers();
    }
  }, [isDevConsoleOpen, activeTab]);

  const refreshLiveUsers = async () => {
    setIsRefreshingUsers(true);
    try {
      const data = await fetchAllUsersForReport();
      setLiveReportAccounts(data);
    } catch {
      // ignore
    } finally {
      setIsRefreshingUsers(false);
    }
  };

  // Strictly restrict rendering to developer account
  if (!isDevConsoleOpen || !isCurrentUserAdmin) return null;

  // Filter accounts
  const filteredAccounts = liveReportAccounts.filter((acc) => {
    const matchesSearch =
      acc.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      acc.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      acc.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFaculty =
      selectedFacultyFilter === 'ALL' || acc.faculty === selectedFacultyFilter;

    return matchesSearch && matchesFaculty;
  });

  // Calculate aggregated metrics for reports
  const totalStudents = liveReportAccounts.length;
  const totalPointsDistributed = liveReportAccounts.reduce((sum, a) => sum + a.points, 0);
  const totalBagsDiverted = liveReportAccounts.reduce((sum, a) => sum + a.bagsSavedTotal, 0);
  const totalCo2Offset = Number(liveReportAccounts.reduce((sum, a) => sum + a.co2SavedKg, 0).toFixed(2));
  const treesSavedEquivalent = Math.floor(totalCo2Offset / 21);
  const avgBagsPerUser = totalStudents > 0 ? (totalBagsDiverted / totalStudents).toFixed(1) : '0';

  // Faculty breakdown aggregation
  const facultyStats: Record<string, { count: number; bags: number; co2: number }> = {};
  liveReportAccounts.forEach((acc) => {
    if (!facultyStats[acc.faculty]) {
      facultyStats[acc.faculty] = { count: 0, bags: 0, co2: 0 };
    }
    facultyStats[acc.faculty].count += 1;
    facultyStats[acc.faculty].bags += acc.bagsSavedTotal;
    facultyStats[acc.faculty].co2 = Number((facultyStats[acc.faculty].co2 + acc.co2SavedKg).toFixed(2));
  });

  const handleInspectUser = (acc: DevAccount) => {
    setSelectedAccountForInspection(acc);
    setTimeout(() => {
      inspectDrawerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  const handleCreateNewEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim() || !newEventDescription.trim()) return;

    const success = await createCampusEvent({
      title: newEventTitle.trim(),
      description: newEventDescription.trim(),
      badgeText: newEventBadge.trim() || 'CAMPUS EVENT',
      location: newEventLocation.trim() || 'All Kiosks',
      bonusPoints: Number(newEventBonus) || 50,
      multiplier: Number(newEventMultiplier) || 1,
      status: newPublishImmediate ? 'active' : 'scheduled',
      isPublished: newPublishImmediate,
      scheduledStart: new Date(newEventStart).toISOString(),
      scheduledEnd: new Date(newEventEnd).toISOString(),
    });

    if (success) {
      setNewEventTitle('');
      setNewEventDescription('');
      setIsAddEventOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-2 sm:p-4 text-[#16201B] dark:text-[#F6F1E7]">
      <div className="w-full max-w-3xl max-h-[90dvh] sm:max-h-[94dvh] flex flex-col rounded-[28px] bg-[#F6F1E7] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] shadow-tactile-fab overflow-hidden">
        {/* Header Bar */}
        <div className="p-4 sm:p-5 border-b border-[#DDD4C1] dark:border-[#2E4238] bg-[#C3D8C9]/65 dark:bg-[#174A32] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1F5C3F] text-white flex items-center justify-center shadow-sm">
              <Database className="w-5 h-5 text-[#C3D8C9]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-[#16201B] dark:text-[#F6F1E7] tracking-tight">
                  EcoCarry Developer Command Hub
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1F5C3F] text-white">
                  Developer Mode
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-[#2E4036] dark:text-[#C3D8C9] mt-0.5">
                <span className="flex items-center gap-1 font-semibold text-[#1F5C3F] dark:text-[#A9C7B3]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2E7050] animate-pulse" />
                  Firebase: {firebaseProjectId}
                </span>
                <span>•</span>
                <span>Admin: menazaki012@gmail.com</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsDevConsoleOpen(false)}
            className="w-9 h-9 rounded-full bg-white/80 dark:bg-[#22342B] hover:bg-white dark:hover:bg-[#2E4238] text-[#2E4036] dark:text-[#C3D8C9] flex items-center justify-center transition-colors shadow-sm"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Console Navigation Tabs */}
        <div className="px-4 pt-3 pb-2 border-b border-[#DDD4C1] dark:border-[#2E4238] flex items-center gap-1 sm:gap-2 overflow-x-auto bg-[#F6F1E7] dark:bg-[#1D2B24]">
          <button
            onClick={() => {
              setActiveTab('cashier');
              setDevConsoleInitialTab('cashier');
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'cashier'
                ? 'bg-[#1F5C3F] text-white shadow-sm'
                : 'text-[#2E4036] dark:text-[#C3D8C9] hover:bg-[#C3D8C9] dark:hover:bg-[#174A32]'
            }`}
          >
            <Scan className="w-3.5 h-3.5 text-[#D7263D] dark:text-[#FF7D8E]" />
            Cashier POS
          </button>

          <button
            onClick={() => {
              setActiveTab('proofs');
              setDevConsoleInitialTab('proofs');
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'proofs'
                ? 'bg-[#1F5C3F] text-white shadow-sm'
                : 'text-[#2E4036] dark:text-[#C3D8C9] hover:bg-[#C3D8C9]/55 dark:hover:bg-[#174A32]'
            }`}
          >
            <Camera className="w-3.5 h-3.5 text-[#F2C14E]" />
            <span>Photo Proofs</span>
            {allBagProofs.filter((p) => p.status === 'pending' || p.status === 'bank_submitted').length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-[#F2C14E] text-[#16201B] text-[10px] font-extrabold">
                {allBagProofs.filter((p) => p.status === 'pending' || p.status === 'bank_submitted').length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('events')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'events'
                ? 'bg-[#1F5C3F] text-white shadow-sm'
                : 'text-[#2E4036] dark:text-[#C3D8C9] hover:bg-[#C3D8C9] dark:hover:bg-[#174A32]'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5 text-[#8F6500] dark:text-[#F2C14E]" />
            Events & Campaigns ({events.length})
          </button>

          <button
            onClick={() => setActiveTab('report')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'report'
                ? 'bg-[#1F5C3F] text-white shadow-sm'
                : 'text-[#2E4036] dark:text-[#C3D8C9] hover:bg-[#C3D8C9] dark:hover:bg-[#174A32]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-[#2E7050] dark:text-[#A9C7B3]" />
            User Data & ESG Report
          </button>

          <button
            onClick={() => setActiveTab('accounts')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'accounts'
                ? 'bg-[#1F5C3F] text-white shadow-sm'
                : 'text-[#2E4036] dark:text-[#C3D8C9] hover:bg-[#C3D8C9] dark:hover:bg-[#174A32]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            All Accounts ({totalStudents})
          </button>

          <button
            onClick={() => setActiveTab('loans')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'loans'
                ? 'bg-[#1F5C3F] text-white shadow-sm'
                : 'text-[#2E4036] dark:text-[#C3D8C9] hover:bg-[#C3D8C9] dark:hover:bg-[#174A32]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Bag Loans ({activeBags.length})
          </button>

          <button
            onClick={() => setActiveTab('export')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'export'
                ? 'bg-[#1F5C3F] text-white shadow-sm'
                : 'text-[#2E4036] dark:text-[#C3D8C9] hover:bg-[#C3D8C9] dark:hover:bg-[#174A32]'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            Raw Data
          </button>

          <button
            onClick={() => setActiveTab('testing')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'testing'
                ? 'bg-[#F2C14E] text-[#16201B] shadow-sm'
                : 'text-[#8F6500] dark:text-[#F2C14E] hover:bg-[#EFE7D6] dark:hover:bg-[#233028]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Playbook
          </button>
        </div>

        {/* Tab Body Contents */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#F6F1E7]/50 dark:bg-[#16201B]">
          {/* TAB: OUTSIDE-PARTNER PHOTO PROOFS & BANK PAYOUTS */}
          {activeTab === 'proofs' && (() => {
            const pendingOrReplyCount = allBagProofs.filter(
              (p) => p.status === 'pending' || p.status === 'bank_submitted'
            ).length;
            const visibleProofs = allBagProofs.filter((p) => {
              if (proofFilter === 'needs_action') {
                return (
                  p.status === 'pending' ||
                  p.status === 'bank_submitted' ||
                  p.status === 'bank_requested'
                );
              }
              if (proofFilter === 'points') return p.status === 'points_awarded';
              if (proofFilter === 'cash') {
                return (
                  p.status === 'bank_requested' ||
                  p.status === 'bank_submitted' ||
                  p.status === 'cash_sent'
                );
              }
              return true;
            });

            return (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#C3D8C9] dark:bg-[#174A32] border border-[#2E7050]/30 dark:border-[#A9C7B3]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#16201B] dark:text-[#F6F1E7]">
                      Outside-Partner Bag Photo Proofs ({allBagProofs.length})
                    </h3>
                    <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-0.5">
                      Review student photos using bags outside partner stores. Send Eco Points or ask for their bank account to transfer money.
                    </p>
                  </div>
                  <div className="text-xs font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3] shrink-0">
                    {pendingOrReplyCount} need action
                  </div>
                </div>

                {/* Filter Buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'needs_action', label: `Needs Action (${allBagProofs.filter((p) => p.status === 'pending' || p.status === 'bank_submitted' || p.status === 'bank_requested').length})` },
                      { id: 'all', label: `All (${allBagProofs.length})` },
                      { id: 'points', label: 'Points Awarded' },
                      { id: 'cash', label: 'Bank & Cash' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setProofFilter(f.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                        proofFilter === f.id
                          ? 'bg-[#1F5C3F] text-white'
                          : 'bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-[#2E4036] dark:text-[#C3D8C9] hover:bg-[#C3D8C9] dark:hover:bg-[#174A32]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {visibleProofs.length === 0 ? (
                  <div className="py-10 px-4 text-center rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238]">
                    <Camera className="w-8 h-8 text-[#55665D] dark:text-[#A9C7B3] mx-auto mb-2" />
                    <p className="text-xs font-bold text-[#16201B] dark:text-[#F6F1E7]">No submissions in this view</p>
                    <p className="text-[11px] text-[#55665D] dark:text-[#A9C7B3] mt-1">
                      When students send photos of using their reusable bag outside partner stores, they appear here in real time.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {visibleProofs.map((proof) => {
                      const tierDefaultPts =
                        proof.loadTier === 'small'
                          ? '25'
                          : proof.loadTier === 'two_full'
                          ? '150'
                          : '50';
                      const tierDefaultCash =
                        proof.loadTier === 'small'
                          ? 'RM 1'
                          : proof.loadTier === 'two_full'
                          ? 'RM 15'
                          : 'RM 5';
                      const tierSummaryLabel =
                        proof.loadTier === 'small'
                          ? 'Small (RM 1)'
                          : proof.loadTier === 'two_full'
                          ? '2 Full Bags (RM 15)'
                          : 'Medium (RM 5)';

                      const ptsValue = proofPointsMap[proof.id] ?? tierDefaultPts;
                      const cashValue =
                        proofCashAmountMap[proof.id] ?? (proof.cashAmountLabel || tierDefaultCash);
                      const noteValue = proofNoteMap[proof.id] ?? '';
                      const isBusy = proofBusyId === proof.id;

                      return (
                        <div
                          key={proof.id}
                          className={`rounded-2xl border p-4 space-y-3 ${
                            proof.status === 'bank_submitted'
                              ? 'bg-[#EFE7D6]/45 dark:bg-[#233028] border-[#F2C14E]'
                              : 'bg-white dark:bg-[#22342B] border-[#DDD4C1] dark:border-[#2E4238]'
                          }`}
                        >
                          <div className="flex gap-3.5 items-start">
                            <button
                              type="button"
                              onClick={() => setZoomedProofPhoto(proof)}
                              className="w-24 h-24 rounded-xl overflow-hidden border border-[#DDD4C1] dark:border-[#2E4238] shrink-0 hover:opacity-90 transition-opacity"
                              title="Tap to enlarge photo"
                            >
                              <img
                                src={proof.photoDataUrl}
                                alt={proof.placeName}
                                className="w-full h-full object-cover"
                              />
                            </button>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2 flex-wrap">
                                <div>
                                  <h4 className="text-sm font-extrabold text-[#16201B] dark:text-[#F6F1E7]">
                                    {proof.placeName}
                                  </h4>
                                  <p className="text-[11px] font-semibold text-[#1F5C3F] dark:text-[#A9C7B3]">
                                    {proof.studentName} · {proof.studentId}
                                  </p>
                                  {proof.userEmail && (
                                    <p className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] truncate">
                                      {proof.userEmail}
                                    </p>
                                  )}
                                </div>
                                <span className="text-[11px] font-bold text-[#2E4036] dark:text-[#C3D8C9]">
                                  {proof.status === 'pending' && 'Pending'}
                                  {proof.status === 'points_awarded' && `+${proof.awardedPoints} Pts Sent`}
                                  {proof.status === 'bank_requested' && `Waiting Bank (${proof.cashAmountLabel})`}
                                  {proof.status === 'bank_submitted' && 'Bank Ready to Pay'}
                                  {proof.status === 'cash_sent' && `Cash Sent (${proof.cashAmountLabel})`}
                                  {proof.status === 'declined' && 'Declined'}
                                </span>
                              </div>

                              <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-1.5 leading-snug">
                                {proof.caption}
                              </p>
                              <p className="text-[11px] font-bold mt-1 text-[#16201B] dark:text-[#F6F1E7]">
                                Wants:{' '}
                                <span className={proof.rewardPreference === 'money' ? 'text-[#8F6500] dark:text-[#F2C14E]' : 'text-[#1F5C3F] dark:text-[#A9C7B3]'}>
                                  {proof.rewardPreference === 'money' ? 'Money (Cash)' : 'Eco Points'}
                                </span>
                                {proof.loadTier && (
                                  <span className="text-[#2E4036] dark:text-[#C3D8C9]">
                                    {' · '}
                                    {tierSummaryLabel}
                                  </span>
                                )}
                              </p>
                              <p className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] mt-0.5">
                                Submitted {new Date(proof.createdAt).toLocaleString()}
                              </p>
                            </div>
                          </div>

                          {/* Submitted Bank Details Card */}
                          {(proof.status === 'bank_submitted' || proof.status === 'cash_sent') && proof.bankName && (
                            <div className="rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] p-3 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3] flex items-center gap-1.5">
                                  <Landmark className="w-3.5 h-3.5 text-[#8F6500] dark:text-[#F2C14E]" />
                                  User Bank Account Details ({proof.cashAmountLabel || 'Cash'})
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard?.writeText(proof.accountNumber);
                                    showToast(`Copied account number ${proof.accountNumber}`, 'success');
                                  }}
                                  className="px-2.5 py-1 rounded-full bg-[#C3D8C9] dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] text-[10px] font-bold flex items-center gap-1"
                                >
                                  <Copy className="w-3 h-3" />
                                  Copy Acct #
                                </button>
                              </div>
                              <p className="text-xs text-[#16201B] dark:text-[#F6F1E7]">
                                <strong>Bank:</strong> {proof.bankName} · <strong>Name:</strong> {proof.accountHolderName}
                              </p>
                              <p className="text-xs font-mono font-bold text-[#1F5C3F] dark:text-[#A9C7B3]">
                                Account #: {proof.accountNumber}
                              </p>
                              {proof.bankNote && (
                                <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9]">
                                  <strong>Note:</strong> {proof.bankNote}
                                </p>
                              )}
                            </div>
                          )}

                          {/* Admin Action Controls */}
                          {(proof.status === 'pending' || proof.status === 'bank_submitted' || proof.status === 'bank_requested') && (
                            <div className="pt-2 border-t border-[#DDD4C1] dark:border-[#2E4238] space-y-2.5">
                              <input
                                type="text"
                                maxLength={200}
                                value={noteValue}
                                onChange={(e) =>
                                  setProofNoteMap((prev) => ({ ...prev, [proof.id]: e.target.value }))
                                }
                                placeholder="Optional message to student (e.g. Great bag photo! / Transfer ref #123)"
                                className="w-full h-9 px-3 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]"
                              />

                              {proof.status === 'bank_submitted' ? (
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={async () => {
                                      setProofBusyId(proof.id);
                                      await adminMarkProofCashSent(proof.id, noteValue);
                                      setProofBusyId(null);
                                    }}
                                    className="flex-1 min-h-[42px] px-4 py-2 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] text-white text-xs font-extrabold flex items-center justify-center gap-1.5"
                                  >
                                    <CheckCircle2 className="w-4 h-4 text-[#C3D8C9]" />
                                    <span>Mark Money Sent ({proof.cashAmountLabel || 'Paid'})</span>
                                  </button>
                                </div>
                              ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                  {/* Option A: Send Points */}
                                  <div className="p-2.5 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] space-y-2">
                                    <div className="flex items-center justify-between gap-1.5">
                                      <span className="text-[11px] font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3] flex items-center gap-1">
                                        <Coins className="w-3.5 h-3.5 text-[#8F6500] dark:text-[#F2C14E]" />
                                        Send Eco Points
                                      </span>
                                      <div className="flex gap-1">
                                        {[25, 50, 150].map((preset) => (
                                          <button
                                            key={preset}
                                            type="button"
                                            onClick={() =>
                                              setProofPointsMap((prev) => ({
                                                ...prev,
                                                [proof.id]: String(preset),
                                              }))
                                            }
                                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                              ptsValue === String(preset)
                                                ? 'bg-[#1F5C3F] text-white'
                                                : 'bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-[#2E4036] dark:text-[#C3D8C9]'
                                            }`}
                                          >
                                            +{preset}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                    <div className="flex gap-1.5">
                                      <input
                                        type="number"
                                        min={1}
                                        max={5000}
                                        value={ptsValue}
                                        onChange={(e) =>
                                          setProofPointsMap((prev) => ({
                                            ...prev,
                                            [proof.id]: e.target.value,
                                          }))
                                        }
                                        className="w-20 h-9 px-2.5 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-bold text-[#16201B] dark:text-[#F6F1E7]"
                                      />
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={async () => {
                                          setProofBusyId(proof.id);
                                          await adminAwardPointsForProof(
                                            proof.id,
                                            Number(ptsValue),
                                            noteValue
                                          );
                                          setProofBusyId(null);
                                        }}
                                        className="flex-1 h-9 px-3 rounded-xl bg-[#1F5C3F] hover:bg-[#174A32] text-white text-xs font-bold"
                                      >
                                        {isBusy ? 'Sending...' : 'Send Points'}
                                      </button>
                                    </div>
                                  </div>

                                  {/* Option B: Ask for Bank Account (Cash) */}
                                  <div className="p-2.5 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] space-y-2">
                                    <div className="flex items-center justify-between gap-1.5">
                                      <span className="text-[11px] font-extrabold text-[#8F6500] dark:text-[#F2C14E] flex items-center gap-1">
                                        <Landmark className="w-3.5 h-3.5" />
                                        Ask Bank (RM)
                                      </span>
                                      <div className="flex gap-1">
                                        {['RM 1', 'RM 5', 'RM 15'].map((preset) => (
                                          <button
                                            key={preset}
                                            type="button"
                                            onClick={() =>
                                              setProofCashAmountMap((prev) => ({
                                                ...prev,
                                                [proof.id]: preset,
                                              }))
                                            }
                                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                              cashValue === preset
                                                ? 'bg-[#F2C14E] text-[#16201B]'
                                                : 'bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-[#2E4036] dark:text-[#C3D8C9]'
                                            }`}
                                          >
                                            {preset}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                    <div className="flex gap-1.5">
                                      <input
                                        type="text"
                                        maxLength={40}
                                        value={cashValue}
                                        onChange={(e) =>
                                          setProofCashAmountMap((prev) => ({
                                            ...prev,
                                            [proof.id]: e.target.value,
                                          }))
                                        }
                                        placeholder="RM 5"
                                        className="w-24 h-9 px-2.5 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-bold text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]"
                                      />
                                      <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={async () => {
                                          setProofBusyId(proof.id);
                                          await adminRequestBankForProof(
                                            proof.id,
                                            cashValue,
                                            noteValue
                                          );
                                          setProofBusyId(null);
                                        }}
                                        className="flex-1 h-9 px-3 rounded-xl bg-[#F2C14E] hover:bg-[#e5b33d] text-[#16201B] text-xs font-bold"
                                      >
                                        {proof.status === 'bank_requested' ? 'Update Request' : 'Ask Bank Info'}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {proof.status === 'pending' && (
                                <div className="flex justify-end">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={async () => {
                                      setProofBusyId(proof.id);
                                      await adminDeclineBagProof(proof.id, noteValue);
                                      setProofBusyId(null);
                                    }}
                                    className="px-3 py-1.5 rounded-full text-[11px] font-bold text-[#ba1a1a] dark:text-[#FFB4AB] hover:bg-[#ffdad6]/50 dark:hover:bg-[#3A1617]"
                                  >
                                    Decline Photo
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Full-size Photo Lightbox */}
                {zoomedProofPhoto && (
                  <div
                    className="fixed inset-0 z-[60] bg-black/85 flex items-center justify-center p-4"
                    onClick={() => setZoomedProofPhoto(null)}
                  >
                    <div
                      className="relative max-w-lg w-full rounded-2xl overflow-hidden bg-[#16201B] border border-white/15"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <img
                        src={zoomedProofPhoto.photoDataUrl}
                        alt={zoomedProofPhoto.placeName}
                        className="w-full max-h-[75dvh] object-contain bg-black"
                      />
                      <div className="p-3.5 text-white flex items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-extrabold">{zoomedProofPhoto.placeName}</p>
                          <p className="text-[11px] text-[#C3D8C9]">
                            {zoomedProofPhoto.studentName} · {zoomedProofPhoto.caption}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setZoomedProofPhoto(null)}
                          className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white"
                          aria-label="Close zoomed photo"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB 0: REAL CASHIER POS SCANNER & DISCOUNT VERIFICATION */}
          {activeTab === 'cashier' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#C3D8C9] dark:bg-[#174A32] border border-[#2E7050]/30 dark:border-[#A9C7B3]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#1F5C3F] text-white">
                    Live Checkout Terminal
                  </span>
                  <h3 className="text-sm font-extrabold text-[#16201B] dark:text-[#F6F1E7] mt-1">
                    Scan Student Pass QR &amp; Apply Cashier Discount
                  </h3>
                  <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-0.5">
                    Ask the student to tap <strong>Cashier Discount</strong> on their Home screen, then scan their QR or load their account below.
                  </p>
                </div>
                <button
                  onClick={() => (isCashierCamOn ? stopCashierCamera() : startCashierCamera())}
                  className={`px-4 py-2 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 shadow-tactile-sm transition-colors ${
                    isCashierCamOn
                      ? 'bg-[#ba1a1a] hover:bg-[#93000a] text-white'
                      : 'bg-[#1F5C3F] hover:bg-[#174A32] text-white'
                  }`}
                >
                  <Camera className="w-4 h-4" />
                  <span>{isCashierCamOn ? 'Stop Camera' : 'Scan Student QR'}</span>
                </button>
              </div>

              {/* Camera Viewfinder */}
              {isCashierCamOn && (
                <div className="p-4 rounded-2xl bg-[#16201B] text-white flex flex-col items-center">
                  <div className="w-[220px] h-[220px] rounded-2xl overflow-hidden border-2 border-[#2E7050] bg-black">
                    <div id="html5-qr-cashier-pos" className="w-full h-full" />
                  </div>
                  <span className="text-[11px] text-[#C3D8C9] mt-2 font-semibold">
                    Point camera at the student&apos;s Cashier Discount QR code
                  </span>
                </div>
              )}

              {cashierCamError && (
                <div className="p-3 rounded-xl bg-[#F2C14E]/22 dark:bg-[#2F2815] border border-[#F2C14E]/40 text-xs text-[#8F6500] dark:text-[#F2C14E] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{cashierCamError}</span>
                </div>
              )}

              {/* Manual QR / Email / Student ID Lookup */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCashierResolveStudent(cashierLookupInput);
                }}
                className="p-4 rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] shadow-tactile-sm space-y-3"
              >
                <label className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7] block">
                  Find Student (Paste QR Code, Email, or Student ID)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={cashierLookupInput}
                    onChange={(e) => setCashierLookupInput(e.target.value)}
                    placeholder="e.g. ahmed.yman2005@gmail.com or ECOCARRY:USER:..."
                    className="flex-1 px-3 py-2 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-medium text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3] focus:outline-none focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3]"
                  />
                  <button
                    type="submit"
                    disabled={isCashierBusy || !cashierLookupInput.trim()}
                    className="px-4 py-2 rounded-xl bg-[#1F5C3F] hover:bg-[#174A32] disabled:opacity-40 text-white text-xs font-bold shrink-0"
                  >
                    {isCashierBusy ? 'Looking up...' : 'Load Student'}
                  </button>
                </div>

                {/* Quick Pick Live Registered Students */}
                {liveReportAccounts.filter((a) => !a.id.startsWith('usr-')).length > 0 && (
                  <div className="pt-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#55665D] dark:text-[#A9C7B3] block mb-1.5">
                      Or tap a signed-in student account:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {liveReportAccounts
                        .filter((a) => !a.id.startsWith('usr-'))
                        .map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => handleCashierResolveStudent(st.id)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                              cashierStudent?.id === st.id
                                ? 'bg-[#1F5C3F] text-white border-[#1F5C3F]'
                                : 'bg-[#F6F1E7] dark:bg-[#16201B] text-[#16201B] dark:text-[#F6F1E7] border-[#DDD4C1] dark:border-[#2E4238] hover:bg-[#C3D8C9] dark:hover:bg-[#174A32]'
                            }`}
                          >
                            {st.studentName} ({st.points} pts)
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </form>

              {/* Active Student Checkout Panel */}
              {cashierStudent && (
                <div className="p-4 rounded-2xl bg-white dark:bg-[#22342B] border-2 border-[#1F5C3F] dark:border-[#A9C7B3] shadow-tactile-md space-y-4">
                  <div className="flex items-start justify-between border-b border-[#DDD4C1] dark:border-[#2E4238] pb-3">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#C3D8C9] dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3]">
                        Verified Student Account
                      </span>
                      <h4 className="text-base font-extrabold text-[#16201B] dark:text-[#F6F1E7] mt-1">
                        {cashierStudent.studentName}
                      </h4>
                      <span className="text-[11px] text-[#55665D] dark:text-[#A9C7B3] block">
                        {cashierStudent.email} • {cashierStudent.studentId}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold uppercase text-[#55665D] dark:text-[#A9C7B3] block">
                        Live Balance
                      </span>
                      <span className="text-2xl font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3]">
                        {cashierStudent.points} pts
                      </span>
                    </div>
                  </div>

                  {cashierReceiptMsg && (
                    <div className="p-3 rounded-xl bg-[#C3D8C9] dark:bg-[#174A32] border border-[#2E7050] dark:border-[#A9C7B3]/40 text-xs font-bold text-[#1F5C3F] dark:text-[#A9C7B3] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#2E7050] dark:text-[#A9C7B3] shrink-0" />
                      <span>{cashierReceiptMsg}</span>
                    </div>
                  )}

                  {/* Apply Discount Presets */}
                  <div className="space-y-2">
                    <span className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7] flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-[#D7263D] dark:text-[#FF7D8E]" />
                      Apply Discount (Deducts Points &amp; Updates Student Phone Live)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[
                        { pts: 50, label: 'RM1 Off' },
                        { pts: 100, label: 'RM2 Off' },
                        { pts: 250, label: 'RM5 Off' },
                      ].map((preset) => (
                        <button
                          key={preset.pts}
                          disabled={isCashierBusy || cashierStudent.points < preset.pts}
                          onClick={async () => {
                            setIsCashierBusy(true);
                            const ok = await adminDeductPointsForDiscount(
                              cashierStudent.id,
                              preset.pts,
                              preset.label
                            );
                            if (ok) {
                              const refreshed = await fetchStudentAccountByQrOrId(cashierStudent.id);
                              if (refreshed) setCashierStudent(refreshed);
                              setCashierReceiptMsg(
                                `Confirmed! Deducted ${preset.pts} pts (${preset.label}). Student receipt updated live.`
                              );
                            }
                            setIsCashierBusy(false);
                          }}
                          className="p-3 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] hover:bg-[#D7263D]/10 dark:hover:bg-[#3A1617]/60 border border-[#D7263D]/40 text-left disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                        >
                          <span className="block text-sm font-extrabold text-[#16201B] dark:text-[#F6F1E7]">
                            {preset.label}
                          </span>
                          <span className="text-[11px] font-bold text-[#D7263D] dark:text-[#FF7D8E]">
                            Use -{preset.pts} Eco Pts
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom Discount Amount */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-[#DDD4C1] dark:border-[#2E4238]">
                    <input
                      type="number"
                      min={1}
                      value={cashierCustomPts}
                      onChange={(e) => setCashierCustomPts(e.target.value)}
                      placeholder="Custom pts"
                      className="sm:w-32 px-3 py-2 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-bold text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3] focus:outline-none focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3]"
                    />
                    <button
                      disabled={
                        isCashierBusy ||
                        !Number(cashierCustomPts) ||
                        Number(cashierCustomPts) <= 0 ||
                        cashierStudent.points < Number(cashierCustomPts)
                      }
                      onClick={async () => {
                        const amt = Math.floor(Number(cashierCustomPts));
                        if (amt <= 0) return;
                        setIsCashierBusy(true);
                        const ok = await adminDeductPointsForDiscount(
                          cashierStudent.id,
                          amt,
                          'Cashier Checkout Discount'
                        );
                        if (ok) {
                          const refreshed = await fetchStudentAccountByQrOrId(cashierStudent.id);
                          if (refreshed) setCashierStudent(refreshed);
                          setCashierReceiptMsg(
                            `Confirmed! Deducted ${amt} pts. Student receipt updated live.`
                          );
                        }
                        setIsCashierBusy(false);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#D7263D] hover:bg-[#b81e32] disabled:opacity-40 text-white text-xs font-bold transition-colors"
                    >
                      Confirm Custom Discount
                    </button>

                    <button
                      disabled={isCashierBusy}
                      onClick={async () => {
                        setIsCashierBusy(true);
                        await adminAwardPoints(cashierStudent.id, 50);
                        const refreshed = await fetchStudentAccountByQrOrId(cashierStudent.id);
                        if (refreshed) setCashierStudent(refreshed);
                        setCashierReceiptMsg('Awarded +50 Eco Points to student.');
                        setIsCashierBusy(false);
                      }}
                      className="sm:ml-auto px-3 py-2 rounded-xl bg-[#C3D8C9] dark:bg-[#174A32] hover:bg-[#A9C7B3] dark:hover:bg-[#1F5C3F] text-[#1F5C3F] dark:text-[#A9C7B3] text-xs font-bold transition-colors"
                    >
                      +50 Pts (Bonus)
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 1: EVENTS & CAMPAIGNS (BUILT-IN + CUSTOM + SCHEDULING + INSTANT ACTIVATE) */}
          {activeTab === 'events' && (
            <div className="space-y-5">
              {/* Top Banner & Add Button */}
              <div className="p-4 rounded-2xl bg-[#C3D8C9] dark:bg-[#174A32] border border-[#2E7050]/30 dark:border-[#A9C7B3]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#8F6500] dark:text-[#F2C14E]" />
                    <span>Campus Eco Campaigns & Events Hub</span>
                  </h3>
                  <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-1 max-w-lg">
                    Manage built-in campus campaigns or add custom events. Events automatically activate
                    at your scheduled time, or click <strong>Publish Now</strong> to trigger instantly for all students.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  {events.length > 0 && (
                    <button
                      onClick={() => deleteAllCampusEvents()}
                      className="px-3.5 py-2 rounded-full bg-white dark:bg-[#3A1617] hover:bg-red-50 dark:hover:bg-[#521E20] text-red-700 dark:text-[#FFB4AB] border border-red-200 dark:border-[#FFB4AB]/30 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete All Events</span>
                    </button>
                  )}
                  <button
                    onClick={() => setIsAddEventOpen(!isAddEventOpen)}
                    className="px-4 py-2 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-tactile-sm"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>{isAddEventOpen ? 'Cancel' : 'Create New Event'}</span>
                  </button>
                </div>
              </div>

              {/* Add New Event Form Modal / Inline Box */}
              {isAddEventOpen && (
                <form
                  onSubmit={handleCreateNewEvent}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#22342B] border-2 border-[#1F5C3F]/40 dark:border-[#A9C7B3]/35 shadow-tactile-md space-y-4 animate-fade-in"
                >
                  <div className="flex items-center justify-between border-b border-[#DDD4C1] dark:border-[#2E4238] pb-2">
                    <h4 className="text-sm font-extrabold text-[#16201B] dark:text-[#F6F1E7] flex items-center gap-2">
                      <Megaphone className="w-4 h-4 text-[#1F5C3F] dark:text-[#A9C7B3]" />
                      <span>Create New Campus Eco Event</span>
                    </h4>
                    <span className="text-[11px] font-bold text-[#1F5C3F] dark:text-[#A9C7B3] bg-[#C3D8C9] dark:bg-[#174A32] px-2 py-0.5 rounded-full">
                      Developer Broadcast
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#2E4036] dark:text-[#C3D8C9] uppercase mb-1">
                        Event Title *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Earth Hour Zero-Plastic Blitz"
                        value={newEventTitle}
                        onChange={(e) => setNewEventTitle(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-medium text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3] focus:outline-none focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#2E4036] dark:text-[#C3D8C9] uppercase mb-1">
                        Promo Badge Tag
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 2X ECO POINTS or +100 BONUS"
                        value={newEventBadge}
                        onChange={(e) => setNewEventBadge(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-medium text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3] focus:outline-none focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#2E4036] dark:text-[#C3D8C9] uppercase mb-1">
                      Event Description & Student Incentive *
                    </label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Explain what bags students need to return or stations to visit to receive the incentive..."
                      value={newEventDescription}
                      onChange={(e) => setNewEventDescription(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-medium text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3] focus:outline-none focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#2E4036] dark:text-[#C3D8C9] uppercase mb-1">
                        Location
                      </label>
                      <input
                        type="text"
                        value={newEventLocation}
                        onChange={(e) => setNewEventLocation(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-medium text-[#16201B] dark:text-[#F6F1E7] focus:outline-none focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#2E4036] dark:text-[#C3D8C9] uppercase mb-1">
                        Bonus Points
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="25"
                        value={newEventBonus}
                        onChange={(e) => setNewEventBonus(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-medium text-[#16201B] dark:text-[#F6F1E7] focus:outline-none focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#2E4036] dark:text-[#C3D8C9] uppercase mb-1">
                        Point Multiplier
                      </label>
                      <select
                        value={newEventMultiplier}
                        onChange={(e) => setNewEventMultiplier(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-medium text-[#16201B] dark:text-[#F6F1E7] focus:outline-none focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3]"
                      >
                        <option value={1}>1x Normal</option>
                        <option value={2}>2x Double Points</option>
                        <option value={3}>3x Triple Points</option>
                        <option value={5}>5x Mega Eco Week</option>
                      </select>
                    </div>
                  </div>

                  {/* Scheduling window */}
                  <div className="p-3 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] space-y-2">
                    <span className="text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#A9C7B3]" />
                      <span>Campaign Schedule Window</span>
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-[#55665D] dark:text-[#A9C7B3] mb-1">Start Time</label>
                        <input
                          type="datetime-local"
                          value={newEventStart}
                          onChange={(e) => setNewEventStart(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#55665D] dark:text-[#A9C7B3] mb-1">End Time</label>
                        <input
                          type="datetime-local"
                          value={newEventEnd}
                          onChange={(e) => setNewEventEnd(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Immediate publish toggle */}
                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#16201B] dark:text-[#F6F1E7]">
                      <input
                        type="checkbox"
                        checked={newPublishImmediate}
                        onChange={(e) => setNewPublishImmediate(e.target.checked)}
                        className="rounded border-[#DDD4C1] dark:border-[#2E4238] text-[#1F5C3F] focus:ring-[#1F5C3F] w-4 h-4"
                      />
                      <span>Publish live immediately to all student dashboards</span>
                    </label>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] text-white text-xs font-bold shadow-tactile-sm transition-colors"
                    >
                      {newPublishImmediate ? 'Publish Now' : 'Save Schedule'}
                    </button>
                  </div>
                </form>
              )}

              {/* List of Campus Events */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-[#2E4036] dark:text-[#C3D8C9] uppercase tracking-wider">
                    All Configured Campaigns ({events.length})
                  </h4>
                  <span className="text-[11px] text-[#55665D] dark:text-[#A9C7B3]">
                    Syncs in real-time with Firestore /events
                  </span>
                </div>

                {events.length === 0 ? (
                  <div className="p-6 text-center rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238]">
                    <Megaphone className="w-6 h-6 text-[#55665D] dark:text-[#A9C7B3] mx-auto mb-2 opacity-60" />
                    <p className="text-xs font-bold text-[#16201B] dark:text-[#F6F1E7]">No saved events or campaigns</p>
                    <p className="text-[11px] text-[#55665D] dark:text-[#A9C7B3] mt-0.5">
                      Use &quot;Create New Event&quot; above if you want to publish a new campaign.
                    </p>
                  </div>
                ) : (
                  events.map((ev) => {
                  const isLive =
                    ev.status === 'active' ||
                    (ev.isPublished && ev.status !== 'ended') ||
                    (ev.status === 'scheduled' &&
                      new Date(ev.scheduledStart) <= new Date() &&
                      new Date(ev.scheduledEnd) >= new Date());

                  const isScheduledFuture =
                    ev.status === 'scheduled' && new Date(ev.scheduledStart) > new Date();

                  return (
                    <div
                      key={ev.id}
                      className={`p-4 rounded-2xl border transition-all ${
                        isLive
                          ? 'bg-white dark:bg-[#22342B] border-[#2E7050] shadow-tactile-sm'
                          : 'bg-white/80 dark:bg-[#22342B]/80 border-[#DDD4C1] dark:border-[#2E4238]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            {isLive ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#C3D8C9] dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] border border-[#2E7050]/30 dark:border-[#A9C7B3]/30">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#2E7050] animate-pulse" />
                                LIVE ACTIVE
                              </span>
                            ) : isScheduledFuture ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#e8f1fa] dark:bg-[#13293D] text-[#1e5d88] dark:text-[#7EC4F7] border border-[#bcd2e8] dark:border-[#7EC4F7]/30">
                                <Clock className="w-3 h-3" />
                                SCHEDULED
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#F6F1E7] dark:bg-[#16201B] text-[#55665D] dark:text-[#A9C7B3] border border-[#DDD4C1] dark:border-[#2E4238]">
                                {ev.status.toUpperCase()}
                              </span>
                            )}

                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EFE7D6] dark:bg-[#233028] text-[#1F5C3F] dark:text-[#A9C7B3] border border-[#DDD4C1] dark:border-[#2E4238]">
                              {ev.badgeText}
                            </span>

                            {ev.multiplier > 1 && (
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#F2C14E] text-[#16201B]">
                                {ev.multiplier}X MULTIPLIER
                              </span>
                            )}
                          </div>

                          <h4 className="text-sm font-extrabold text-[#16201B] dark:text-[#F6F1E7]">{ev.title}</h4>
                          <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-1 leading-relaxed">{ev.description}</p>

                          <div className="flex items-center gap-4 text-[11px] text-[#55665D] dark:text-[#A9C7B3] mt-2.5 flex-wrap">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#A9C7B3]" />
                              {new Date(ev.scheduledStart).toLocaleDateString()} – {new Date(ev.scheduledEnd).toLocaleDateString()}
                            </span>
                            <span>•</span>
                            <span>Location: {ev.location}</span>
                            <span>•</span>
                            <span>Bonus: +{ev.bonusPoints} pts</span>
                          </div>
                        </div>

                        {/* Developer Action Buttons */}
                        <div className="flex sm:flex-col items-center gap-2 shrink-0 pt-2 sm:pt-0">
                          {!isLive ? (
                            <button
                              onClick={() => publishEventNow(ev.id)}
                              className="px-3.5 py-1.5 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>Publish Now</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => toggleEventStatus(ev.id, 'ended', false)}
                              className="px-3 py-1.5 rounded-full bg-[#F6F1E7] dark:bg-[#16201B] hover:bg-[#C3D8C9] dark:hover:bg-[#174A32] text-[#55665D] dark:text-[#C3D8C9] hover:text-[#16201B] dark:hover:text-[#F6F1E7] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-bold transition-colors"
                            >
                              <span>Deactivate</span>
                            </button>
                          )}

                          <button
                            onClick={() => deleteCampusEvent(ev.id)}
                            className="p-1.5 rounded-full text-[#55665D] dark:text-[#A9C7B3] hover:text-red-600 dark:hover:text-[#FFB4AB] hover:bg-red-50 dark:hover:bg-[#3A1617] transition-colors"
                            title="Delete Event"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
                )}
              </div>
            </div>
          )}

          {/* TAB 2: USER DATA COLLECTION & ESG RESEARCH REPORT */}
          {activeTab === 'report' && (
            <div className="space-y-5">
              {/* Report Header Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#C3D8C9] dark:bg-[#174A32] border border-[#2E7050]/30 dark:border-[#A9C7B3]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#1F5C3F] text-white">
                      Academic & ESG Research Hub
                    </span>
                    <span className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9]">Live Multi-User Dataset</span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#16201B] dark:text-[#F6F1E7] mt-1">
                    APU Campus Circularity & Plastic Diversion Report
                  </h3>
                  <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-1 max-w-xl">
                    Collected across all enrolled student accounts in Firebase Firestore. Use this data to write
                    academic research reports, thesis audits, and APU ESG compliance metrics.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={refreshLiveUsers}
                    disabled={isRefreshingUsers}
                    className="px-3 py-2 rounded-full bg-white dark:bg-[#22342B] hover:bg-[#F6F1E7] dark:hover:bg-[#2E4238] text-[#1F5C3F] dark:text-[#A9C7B3] border border-[#2E7050]/40 dark:border-[#A9C7B3]/30 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingUsers ? 'animate-spin' : ''}`} />
                    <span>Sync Live Data</span>
                  </button>
                  <button
                    onClick={() => setIsPrintPreviewOpen(true)}
                    className="px-4 py-2 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-tactile-sm"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View / Print Report</span>
                  </button>
                </div>
              </div>

              {/* Research Metrics Summary Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] shadow-tactile-sm">
                  <span className="text-[10px] font-bold text-[#55665D] dark:text-[#A9C7B3] uppercase block">
                    Total Enrolled Users
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3]">{totalStudents}</span>
                    <span className="text-[11px] font-bold text-[#2E4036] dark:text-[#C3D8C9]">Students</span>
                  </div>
                  <span className="text-[10px] text-[#2E7050] dark:text-[#A9C7B3] mt-0.5 block">100% Verified Auth</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] shadow-tactile-sm">
                  <span className="text-[10px] font-bold text-[#55665D] dark:text-[#A9C7B3] uppercase block">
                    Bags Diverted
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3]">{totalBagsDiverted}</span>
                    <span className="text-[11px] font-bold text-[#2E4036] dark:text-[#C3D8C9]">units</span>
                  </div>
                  <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] mt-0.5 block">Avg {avgBagsPerUser} / student</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] shadow-tactile-sm">
                  <span className="text-[10px] font-bold text-[#55665D] dark:text-[#A9C7B3] uppercase block">
                    CO₂ Prevented
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3]">{totalCo2Offset}</span>
                    <span className="text-[11px] font-bold text-[#2E4036] dark:text-[#C3D8C9]">kg CO₂</span>
                  </div>
                  <span className="text-[10px] text-[#2E7050] dark:text-[#A9C7B3] mt-0.5 block">≈ {treesSavedEquivalent} Trees</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] shadow-tactile-sm">
                  <span className="text-[10px] font-bold text-[#55665D] dark:text-[#A9C7B3] uppercase block">
                    Points Circulated
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-[#8F6500] dark:text-[#F2C14E]">{totalPointsDistributed}</span>
                    <span className="text-[11px] font-bold text-[#2E4036] dark:text-[#C3D8C9]">pts</span>
                  </div>
                  <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] mt-0.5 block">Circulating Eco Karma</span>
                </div>
              </div>

              {/* Faculty Breakdown Table */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-[#16201B] dark:text-[#F6F1E7] uppercase tracking-wider flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-[#1F5C3F] dark:text-[#A9C7B3]" />
                    <span>Faculty ESG Contribution Analysis</span>
                  </h4>
                  <span className="text-[11px] text-[#55665D] dark:text-[#A9C7B3]">Categorized for Institutional Reporting</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#DDD4C1] dark:border-[#2E4238] text-[#55665D] dark:text-[#A9C7B3] text-[11px]">
                        <th className="pb-2 font-bold">Faculty Name</th>
                        <th className="pb-2 font-bold text-center">Enrolled Cohort</th>
                        <th className="pb-2 font-bold text-center">Bags Diverted</th>
                        <th className="pb-2 font-bold text-center">CO₂ Saved (kg)</th>
                        <th className="pb-2 font-bold text-right">% Campus Share</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDD4C1]/60 dark:divide-[#2E4238]">
                      {Object.entries(facultyStats).map(([faculty, stats]) => {
                        const share =
                          totalBagsDiverted > 0
                            ? Math.round((stats.bags / totalBagsDiverted) * 100)
                            : 0;
                        return (
                          <tr key={faculty} className="hover:bg-[#F6F1E7] dark:hover:bg-[#174A32]/50 transition-colors">
                            <td className="py-2.5 font-semibold text-[#16201B] dark:text-[#F6F1E7]">{faculty}</td>
                            <td className="py-2.5 text-center text-[#2E4036] dark:text-[#C3D8C9]">{stats.count} students</td>
                            <td className="py-2.5 text-center font-bold text-[#1F5C3F] dark:text-[#A9C7B3]">{stats.bags}</td>
                            <td className="py-2.5 text-center font-bold text-[#2E7050] dark:text-[#A9C7B3]">{stats.co2} kg</td>
                            <td className="py-2.5 text-right font-bold text-[#8F6500] dark:text-[#F2C14E]">{share}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Data Export Action Bar for Reports */}
              <div className="p-4 rounded-2xl bg-[#EFE7D6]/60 dark:bg-[#233028] border border-[#DDD4C1] dark:border-[#2E4238] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3] block">
                    Ready to Write Your Report?
                  </span>
                  <span className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9]">
                    Export all participant rows, timestamps, and campus totals directly into Excel, R, SPSS, or Python.
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => exportComprehensiveUserReport('csv')}
                    className="px-3.5 py-2 rounded-full bg-white dark:bg-[#22342B] hover:bg-[#F6F1E7] dark:hover:bg-[#2E4238] border border-[#1F5C3F]/40 dark:border-[#A9C7B3]/35 text-[#1F5C3F] dark:text-[#A9C7B3] text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-[#2E7050] dark:text-[#A9C7B3]" />
                    <span>Download CSV Roster</span>
                  </button>
                  <button
                    onClick={() => exportComprehensiveUserReport('json')}
                    className="px-3.5 py-2 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-tactile-sm"
                  >
                    <FileCode className="w-3.5 h-3.5 text-[#C3D8C9]" />
                    <span>Download Full JSON</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ALL ACCOUNTS & INDIVIDUAL INSPECTION */}
          {activeTab === 'accounts' && (
            <div className="space-y-4">
              {/* Search & Faculty Filter */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#55665D] dark:text-[#A9C7B3] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by student name, ID or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-full bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-medium text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3] focus:outline-none focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3]"
                  />
                </div>

                <select
                  value={selectedFacultyFilter}
                  onChange={(e) => setSelectedFacultyFilter(e.target.value)}
                  className="px-3 py-2 rounded-full bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-semibold text-[#16201B] dark:text-[#F6F1E7] focus:outline-none"
                >
                  <option value="ALL">All Faculties ({liveReportAccounts.length})</option>
                  <option value="School of Technology & AI">School of Technology & AI</option>
                  <option value="Faculty of Business & Management">Faculty of Business & Management</option>
                  <option value="School of Design & Creative Arts">School of Design & Creative Arts</option>
                  <option value="Faculty of Engineering">Faculty of Engineering</option>
                  <option value="School of Computing">School of Computing</option>
                </select>
              </div>

              {/* Inspected User Quick Drawer (rendered above table for immediate visibility) */}
              {selectedAccountForInspection && (
                <div
                  ref={inspectDrawerRef}
                  className="p-4 rounded-2xl bg-white dark:bg-[#22342B] border-2 border-[#1F5C3F] dark:border-[#A9C7B3] shadow-tactile-md space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-[#DDD4C1] dark:border-[#2E4238] pb-2">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-[#1F5C3F] dark:text-[#A9C7B3]" />
                      <h4 className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7]">
                        Inspecting: {selectedAccountForInspection.studentName} ({selectedAccountForInspection.studentId})
                      </h4>
                    </div>
                    <button
                      onClick={() => setSelectedAccountForInspection(null)}
                      className="text-xs font-semibold text-[#55665D] dark:text-[#A9C7B3] hover:text-[#16201B] dark:hover:text-[#F6F1E7]"
                    >
                      Close
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="p-2 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238]">
                      <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block">Eco Karma</span>
                      <span className="font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3]">{selectedAccountForInspection.points} pts</span>
                    </div>
                    <div className="p-2 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238]">
                      <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block">Bags Diverted</span>
                      <span className="font-extrabold text-[#16201B] dark:text-[#F6F1E7]">{selectedAccountForInspection.bagsSavedTotal}</span>
                    </div>
                    <div className="p-2 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238]">
                      <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block">Active Streak</span>
                      <span className="font-extrabold text-[#8F6500] dark:text-[#F2C14E]">{selectedAccountForInspection.activeStreak} days</span>
                    </div>
                    <div className="p-2 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238]">
                      <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block">Last Active</span>
                      <span className="font-semibold text-[#2E4036] dark:text-[#C3D8C9]">{selectedAccountForInspection.lastActive}</span>
                    </div>
                  </div>

                  {/* Admin Award & Cashier Discount Tools */}
                  <div className="pt-2 border-t border-[#DDD4C1] dark:border-[#2E4238] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#55665D] dark:text-[#A9C7B3]">
                        Cashier / Admin Add Points:
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          disabled={isApplyingPointsAction}
                          onClick={async () => {
                            setIsApplyingPointsAction(true);
                            await adminAwardPoints(selectedAccountForInspection.id, 50);
                            const updated = await fetchAllUsersForReport();
                            setLiveReportAccounts(updated);
                            const match = updated.find((u) => u.id === selectedAccountForInspection.id);
                            if (match) setSelectedAccountForInspection(match);
                            setIsApplyingPointsAction(false);
                          }}
                          className="px-2.5 py-1 rounded-full bg-[#F6F1E7] dark:bg-[#16201B] hover:bg-[#C3D8C9] dark:hover:bg-[#174A32] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-bold text-[#1F5C3F] dark:text-[#A9C7B3] disabled:opacity-50"
                        >
                          +50 Points
                        </button>
                        <button
                          disabled={isApplyingPointsAction}
                          onClick={async () => {
                            setIsApplyingPointsAction(true);
                            await adminAwardPoints(selectedAccountForInspection.id, 100);
                            const updated = await fetchAllUsersForReport();
                            setLiveReportAccounts(updated);
                            const match = updated.find((u) => u.id === selectedAccountForInspection.id);
                            if (match) setSelectedAccountForInspection(match);
                            setIsApplyingPointsAction(false);
                          }}
                          className="px-2.5 py-1 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] text-white text-xs font-bold disabled:opacity-50"
                        >
                          +100 Points
                        </button>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-[#16201B] dark:text-[#F6F1E7]">
                          Cashier Discount (Use Student Points)
                        </span>
                        <span className="text-[10px] font-bold text-[#D7263D] dark:text-[#FF7D8E]">
                          Balance: {selectedAccountForInspection.points} pts
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {[
                          { pts: 50, label: 'RM1 Off' },
                          { pts: 100, label: 'RM2 Off' },
                          { pts: 250, label: 'RM5 Off' },
                        ].map((preset) => (
                          <button
                            key={preset.pts}
                            disabled={
                              isApplyingPointsAction ||
                              selectedAccountForInspection.points < preset.pts
                            }
                            onClick={async () => {
                              setIsApplyingPointsAction(true);
                              const ok = await adminDeductPointsForDiscount(
                                selectedAccountForInspection.id,
                                preset.pts,
                                preset.label
                              );
                              if (ok) {
                                const updated = await fetchAllUsersForReport();
                                setLiveReportAccounts(updated);
                                const match = updated.find(
                                  (u) => u.id === selectedAccountForInspection.id
                                );
                                if (match) setSelectedAccountForInspection(match);
                              }
                              setIsApplyingPointsAction(false);
                            }}
                            className="px-2.5 py-1 rounded-full bg-white dark:bg-[#22342B] hover:bg-[#D7263D]/10 dark:hover:bg-[#3A1617]/60 border border-[#D7263D]/40 text-[11px] font-bold text-[#D7263D] dark:text-[#FF7D8E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                          >
                            -{preset.pts} Pts ({preset.label})
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="number"
                          min={1}
                          value={customDiscountPts}
                          onChange={(e) => setCustomDiscountPts(e.target.value)}
                          placeholder="Custom pts"
                          className="w-28 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-bold text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3] focus:outline-none focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3]"
                        />
                        <button
                          disabled={
                            isApplyingPointsAction ||
                            !Number(customDiscountPts) ||
                            Number(customDiscountPts) <= 0
                          }
                          onClick={async () => {
                            const amt = Math.floor(Number(customDiscountPts));
                            if (amt <= 0) return;
                            setIsApplyingPointsAction(true);
                            const ok = await adminDeductPointsForDiscount(
                              selectedAccountForInspection.id,
                              amt,
                              'Custom Cashier Discount'
                            );
                            if (ok) {
                              const updated = await fetchAllUsersForReport();
                              setLiveReportAccounts(updated);
                              const match = updated.find(
                                (u) => u.id === selectedAccountForInspection.id
                              );
                              if (match) setSelectedAccountForInspection(match);
                            }
                            setIsApplyingPointsAction(false);
                          }}
                          className="px-3 py-1.5 rounded-full bg-[#D7263D] hover:bg-[#b81e32] text-white text-xs font-bold disabled:opacity-40 transition-colors"
                        >
                          Use Points for Discount
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Accounts Roster Table */}
              <div className="rounded-2xl border border-[#DDD4C1] dark:border-[#2E4238] overflow-hidden bg-white dark:bg-[#22342B] shadow-tactile-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#C3D8C9]/45 dark:bg-[#174A32] border-b border-[#DDD4C1] dark:border-[#2E4238] text-[#2E4036] dark:text-[#C3D8C9] font-bold">
                      <tr>
                        <th className="p-3">Student</th>
                        <th className="p-3">Faculty & Tier</th>
                        <th className="p-3 text-center">Points</th>
                        <th className="p-3 text-center">Bags Saved</th>
                        <th className="p-3 text-center">CO₂ Saved</th>
                        <th className="p-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDD4C1]/60 dark:divide-[#2E4238]">
                      {filteredAccounts.map((acc) => {
                        const isSelected = selectedAccountForInspection?.id === acc.id;
                        return (
                          <tr
                            key={acc.id}
                            className={`transition-colors ${
                              isSelected ? 'bg-[#C3D8C9]/55 dark:bg-[#174A32]' : 'hover:bg-[#F6F1E7] dark:hover:bg-[#1D2B24]'
                            }`}
                          >
                            <td className="p-3">
                              <div className="font-extrabold text-[#16201B] dark:text-[#F6F1E7]">{acc.studentName}</div>
                              <div className="text-[10px] text-[#55665D] dark:text-[#A9C7B3]">{acc.email}</div>
                            </td>
                            <td className="p-3">
                              <div className="text-[11px] font-semibold text-[#2E4036] dark:text-[#C3D8C9]">{acc.faculty}</div>
                              <span className="inline-block text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#EFE7D6] dark:bg-[#233028] text-[#1F5C3F] dark:text-[#A9C7B3]">
                                {acc.tier}
                              </span>
                            </td>
                            <td className="p-3 text-center font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3]">{acc.points}</td>
                            <td className="p-3 text-center font-bold text-[#16201B] dark:text-[#F6F1E7]">{acc.bagsSavedTotal}</td>
                            <td className="p-3 text-center font-bold text-[#2E7050] dark:text-[#A9C7B3]">{acc.co2SavedKg} kg</td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => handleInspectUser(acc)}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors shadow-sm ${
                                  isSelected
                                    ? 'bg-[#F2C14E] hover:bg-[#e5b33d] text-[#16201B]'
                                    : 'bg-[#1F5C3F] hover:bg-[#174A32] text-white'
                                }`}
                              >
                                {isSelected ? 'Inspecting' : 'Inspect'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CAMPUS BAG LOANS & 200 QR INVENTORY */}
          {activeTab === 'loans' && (
            <div className="space-y-4">
              {/* Top Banner with 200 QR Actions */}
              <div className="p-4 rounded-2xl bg-[#C3D8C9] dark:bg-[#174A32] border border-[#2E7050]/30 dark:border-[#A9C7B3]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#1F5C3F] text-white">
                      Official Inventory
                    </span>
                    <span className="text-[11px] font-bold text-[#1F5C3F] dark:text-[#A9C7B3]">
                      200 Accepted Physical QR Codes
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#16201B] dark:text-[#F6F1E7] mt-1">
                    APU EcoCarry Authorized QR Codes Registry (#GB-0001 – #GB-0200)
                  </h3>
                  <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-0.5">
                    Only these 200 QR codes are accepted by campus scanners. Once activated or linked to an account,
                    a QR code is strictly locked until returned or reported as missing.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={seedAll200BagsToFirestore}
                    className="px-3 py-1.5 rounded-full bg-white dark:bg-[#22342B] hover:bg-[#F6F1E7] dark:hover:bg-[#2E4238] border border-[#1F5C3F]/40 dark:border-[#A9C7B3]/35 text-[#1F5C3F] dark:text-[#A9C7B3] text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Sync 200 to Firestore</span>
                  </button>
                  <a
                    href="/assets/ecocarry_200_qr_codes.txt"
                    download="APU_EcoCarry_200_QR_Codes.txt"
                    className="px-3 py-1.5 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download TXT List</span>
                  </a>
                </div>
              </div>

              {/* Inventory Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="p-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238]">
                  <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block uppercase font-bold">Total Approved</span>
                  <span className="text-lg font-black text-[#16201B] dark:text-[#F6F1E7]">200 QR Codes</span>
                  <span className="text-[10px] text-[#2E7050] dark:text-[#A9C7B3] block">GB-0001 to GB-0200</span>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238]">
                  <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block uppercase font-bold">Available in Kiosks</span>
                  <span className="text-lg font-black text-[#1F5C3F] dark:text-[#A9C7B3]">
                    {globalBags.filter((b) => b.status === 'available').length} Available
                  </span>
                  <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block">Ready to scan</span>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238]">
                  <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block uppercase font-bold">Active / Linked</span>
                  <span className="text-lg font-black text-[#8F6500] dark:text-[#F2C14E]">
                    {globalBags.filter((b) => b.status === 'borrowed').length} In Use
                  </span>
                  <span className="text-[10px] text-[#8F6500] dark:text-[#F2C14E] block">Locked to student</span>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238]">
                  <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block uppercase font-bold">Reported Missing</span>
                  <span className="text-lg font-black text-red-600 dark:text-[#FFB4AB]">
                    {globalBags.filter((b) => b.status === 'missing').length} Missing
                  </span>
                  <span className="text-[10px] text-red-500 dark:text-[#FFB4AB]/80 block">Needs recovery</span>
                </div>
              </div>

              {/* Search & Filter Toolbar */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#55665D] dark:text-[#A9C7B3] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search bag number (e.g. GB-0042, GB-0150)..."
                    value={bagSearchQuery}
                    onChange={(e) => setBagSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-full bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-medium text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3] focus:outline-none focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3]"
                  />
                </div>

                <div className="flex items-center gap-1 bg-white dark:bg-[#22342B] p-1 rounded-full border border-[#DDD4C1] dark:border-[#2E4238] overflow-x-auto">
                  {(['all', 'available', 'borrowed', 'missing'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setBagStatusFilter(filter)}
                      className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-colors ${
                        bagStatusFilter === filter
                          ? 'bg-[#1F5C3F] text-white shadow-sm'
                          : 'text-[#55665D] dark:text-[#A9C7B3] hover:text-[#16201B] dark:hover:text-[#F6F1E7]'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bags Directory List */}
              <div className="rounded-2xl border border-[#DDD4C1] dark:border-[#2E4238] bg-white dark:bg-[#22342B] overflow-hidden shadow-tactile-sm">
                <div className="p-3 border-b border-[#DDD4C1] dark:border-[#2E4238] bg-[#F6F1E7] dark:bg-[#16201B] flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#16201B] dark:text-[#F6F1E7]">
                    Inventory Catalog (Showing {
                      globalBags.filter((b) => {
                        const matchesSearch =
                          !bagSearchQuery.trim() ||
                          b.bagNumber.toLowerCase().includes(bagSearchQuery.toLowerCase()) ||
                          b.id.toLowerCase().includes(bagSearchQuery.toLowerCase());
                        const matchesFilter =
                          bagStatusFilter === 'all' || b.status === bagStatusFilter;
                        return matchesSearch && matchesFilter;
                      }).length
                    } of 200)
                  </span>
                  <span className="text-[11px] text-[#55665D] dark:text-[#A9C7B3]">Live Firestore Synced</span>
                </div>

                <div className="max-h-[380px] overflow-y-auto divide-y divide-[#DDD4C1]/60 dark:divide-[#2E4238]">
                  {globalBags
                    .filter((b) => {
                      const matchesSearch =
                        !bagSearchQuery.trim() ||
                        b.bagNumber.toLowerCase().includes(bagSearchQuery.toLowerCase()) ||
                        b.id.toLowerCase().includes(bagSearchQuery.toLowerCase());
                      const matchesFilter =
                        bagStatusFilter === 'all' || b.status === bagStatusFilter;
                      return matchesSearch && matchesFilter;
                    })
                    .slice(0, 100)
                    .map((bag) => {
                      return (
                        <div
                          key={bag.id}
                          className="p-3 flex items-center justify-between hover:bg-[#F6F1E7] dark:hover:bg-[#174A32]/50 transition-colors text-xs"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-[#16201B] dark:text-[#F6F1E7]">{bag.bagNumber}</span>
                              {bag.status === 'available' ? (
                                <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-[#C3D8C9] dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] border border-[#2E7050]/30 dark:border-[#A9C7B3]/30">
                                  AVAILABLE
                                </span>
                              ) : bag.status === 'borrowed' ? (
                                <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-[#F2C14E]/22 dark:bg-[#2F2815] text-[#8F6500] dark:text-[#F2C14E] border border-[#F2C14E]/40">
                                  LOCKED / BORROWED
                                </span>
                              ) : (
                                <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-red-100 dark:bg-[#3A1617] text-red-700 dark:text-[#FFB4AB] border border-red-300 dark:border-[#FFB4AB]/30">
                                  MISSING
                                </span>
                              )}
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                  bag.type === 'EcoCarry Collector’s Edition'
                                    ? 'bg-[#F2C14E]/22 dark:bg-[#2F2815] text-[#8F6500] dark:text-[#F2C14E] border-[#F2C14E]/30'
                                    : 'bg-[#F6F1E7] dark:bg-[#16201B] text-[#2E4036] dark:text-[#C3D8C9] border-[#DDD4C1] dark:border-[#2E4238]'
                                }`}
                              >
                                {bag.type}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#55665D] dark:text-[#A9C7B3] mt-0.5">
                              Station: {bag.borrowedStationName || 'Campus Inventory'} • QR Token: {bag.qrToken}
                              {bag.currentBorrowerName && (
                                <span className="text-[#8F6500] dark:text-[#F2C14E] font-semibold ml-2">
                                  • Borrower: {bag.currentBorrowerName}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {bag.status !== 'available' && (
                              <button
                                onClick={() => adminResolveBag(bag.id)}
                                className="px-2.5 py-1 rounded-full bg-[#F6F1E7] dark:bg-[#16201B] hover:bg-[#C3D8C9] dark:hover:bg-[#174A32] border border-[#DDD4C1] dark:border-[#2E4238] text-[#1F5C3F] dark:text-[#A9C7B3] text-[11px] font-bold transition-colors"
                              >
                                Restore to Available
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: RAW DATA & DIRECT CLOUD CONSOLE */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] space-y-3">
                <h4 className="text-xs font-bold text-[#16201B] dark:text-[#F6F1E7] uppercase tracking-wider">
                  Raw Data Export
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    onClick={() => exportAllData('json')}
                    className="p-3.5 rounded-xl border border-[#DDD4C1] dark:border-[#2E4238] hover:border-[#1F5C3F] dark:hover:border-[#A9C7B3] bg-[#F6F1E7] dark:bg-[#16201B] flex items-center justify-between group transition-colors"
                  >
                    <div className="text-left">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-[#16201B] dark:text-[#F6F1E7]">
                        <FileCode className="w-4 h-4 text-[#1F5C3F] dark:text-[#A9C7B3]" />
                        <span>All Collections JSON</span>
                      </div>
                      <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block mt-0.5">
                        Complete raw database tree
                      </span>
                    </div>
                    <Download className="w-4 h-4 text-[#1F5C3F] dark:text-[#A9C7B3] group-hover:translate-y-0.5 transition-transform" />
                  </button>

                  <button
                    onClick={() => exportAllData('csv')}
                    className="p-3.5 rounded-xl border border-[#DDD4C1] dark:border-[#2E4238] hover:border-[#2E7050] dark:hover:border-[#A9C7B3] bg-[#F6F1E7] dark:bg-[#16201B] flex items-center justify-between group transition-colors"
                  >
                    <div className="text-left">
                      <div className="flex items-center gap-1.5 font-bold text-xs text-[#16201B] dark:text-[#F6F1E7]">
                        <FileSpreadsheet className="w-4 h-4 text-[#2E7050] dark:text-[#A9C7B3]" />
                        <span>Audit Log CSV</span>
                      </div>
                      <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block mt-0.5">
                        Tabular transaction log
                      </span>
                    </div>
                    <Download className="w-4 h-4 text-[#2E7050] dark:text-[#A9C7B3] group-hover:translate-y-0.5 transition-transform" />
                  </button>
                </div>
              </div>

              {/* Direct Firebase link */}
              <div className="p-4 rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] flex items-center justify-between">
                <div>
                  <span className="block text-xs font-bold text-[#16201B] dark:text-[#F6F1E7]">
                    Direct Google Firebase Firestore Console
                  </span>
                  <span className="text-[11px] text-[#55665D] dark:text-[#A9C7B3]">
                    Inspect live documents at project {firebaseProjectId}
                  </span>
                </div>
                <a
                  href={`https://console.firebase.google.com/project/${firebaseProjectId}/firestore`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <span>Open Console</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* TAB 6: HOW TO TEST THE APP PLAYBOOK */}
          {activeTab === 'testing' && (
            <div className="space-y-4">
              <div className="bg-[#C3D8C9] dark:bg-[#174A32] p-4 rounded-2xl border border-[#2E7050]/30 dark:border-[#A9C7B3]/25">
                <h3 className="text-sm font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#8F6500] dark:text-[#F2C14E]" />
                  <span>Developer Testing Playbook</span>
                </h3>
                <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-1">
                  Step-by-step instructions to verify borrowing, returning, real camera scanning,
                  live Firestore writes, and campaign event triggers.
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-5 h-5 rounded-full bg-[#1F5C3F] text-white text-[11px] font-bold flex items-center justify-center">
                      1
                    </span>
                    <h4 className="text-xs font-bold text-[#16201B] dark:text-[#F6F1E7]">
                      Test Cashier QR Verification &amp; +50 Eco Points
                    </h4>
                  </div>
                  <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] ml-7">
                    Tap the center <strong>SCAN QR</strong> button in bottom navigation. Scan an official
                    QR code (e.g. <strong>GB-0001</strong> to <strong>GB-0200</strong>) or enter it and tap{' '}
                    <strong>Verify</strong>. The app links the bag, awards <strong>+50 Eco Points</strong>{' '}
                    and 1 Gold Stamp, and returns directly to the <strong>Home</strong> page!
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-5 h-5 rounded-full bg-[#1F5C3F] text-white text-[11px] font-bold flex items-center justify-center">
                      2
                    </span>
                    <h4 className="text-xs font-bold text-[#16201B] dark:text-[#F6F1E7]">
                      Test Repeat Cashier Scan (GB-1111) &amp; Bag Lock Protection
                    </h4>
                  </div>
                  <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] ml-7">
                    <strong>GB-1111</strong> is the only QR code allowed for repeat cashier scans—scanning{' '}
                    <strong>GB-1111</strong> awards <strong>+50 Eco Points</strong> every time without adding a new
                    bag to Bags Saved. Individual bag QRs (<strong>GB-0001</strong> to <strong>GB-0200</strong>) lock
                    to the student&apos;s account after their first scan and count toward Bags Saved.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-5 h-5 rounded-full bg-[#1F5C3F] text-white text-[11px] font-bold flex items-center justify-center">
                      3
                    </span>
                    <h4 className="text-xs font-bold text-[#16201B] dark:text-[#F6F1E7]">
                      Test Campaign Event Publishing
                    </h4>
                  </div>
                  <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] ml-7">
                    In the <strong>Events & Campaigns</strong> tab above, click <strong>Publish Now</strong> on
                    &quot;Exam Season Eco-Refill Blitz&quot;. Close this console: the event banner immediately appears on
                    the student Home dashboard with active bonus points!
                  </p>
                </div>
              </div>

            </div>
          )}
        </div>

        {/* PRINTABLE EXECUTIVE ESG REPORT MODAL */}
        {isPrintPreviewOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-6 text-[#16201B] dark:text-[#F6F1E7]">
            <div className="w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl bg-white dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] shadow-2xl overflow-hidden print:border-0 print:shadow-none print:bg-white">
              {/* Report Modal Header */}
              <div className="p-4 border-b border-[#DDD4C1] dark:border-[#2E4238] bg-[#F6F1E7] dark:bg-[#174A32] flex items-center justify-between print:hidden">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#1F5C3F] dark:text-[#A9C7B3]" />
                  <span className="font-extrabold text-sm text-[#16201B] dark:text-[#F6F1E7]">
                    Academic Research & ESG Circularity Audit Document
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => window.print()}
                    className="px-3.5 py-1.5 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print / Save as PDF</span>
                  </button>
                  <button
                    onClick={() => setIsPrintPreviewOpen(false)}
                    className="w-8 h-8 rounded-full bg-[#F6F1E7] dark:bg-[#22342B] hover:bg-[#C3D8C9] dark:hover:bg-[#2E4238] flex items-center justify-center text-[#2E4036] dark:text-[#C3D8C9]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Report Document Body */}
              <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 text-[#16201B] dark:text-[#F6F1E7] bg-white dark:bg-[#1D2B24] print:p-0 print:bg-white print:text-[#16201B]">
                <div className="border-b-2 border-[#1F5C3F] dark:border-[#A9C7B3] pb-4 flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#1F5C3F] dark:text-[#A9C7B3]">
                      Asia Pacific University • Institutional ESG Sustainability Report
                    </span>
                    <h1 className="text-xl sm:text-2xl font-black text-[#16201B] dark:text-[#F6F1E7] mt-1 tracking-tight print:text-[#16201B]">
                      EcoCarry Campus Circularity & Plastic Elimination Audit
                    </h1>
                    <p className="text-xs text-[#55665D] dark:text-[#A9C7B3] mt-1">
                      Author: Sustainability Office / Developer (menazaki012@gmail.com) • Generated: {new Date().toLocaleDateString('en-US', { dateStyle: 'full' })}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-[#1F5C3F] text-white flex items-center justify-center font-black text-sm">
                    APU
                  </div>
                </div>

                {/* Executive Summary Table */}
                <div>
                  <h2 className="text-xs font-extrabold uppercase text-[#1F5C3F] dark:text-[#A9C7B3] tracking-wider mb-2">
                    1. Executive Summary & Core KPIs
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] print:bg-[#F6F1E7]">
                      <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block">Participating Students</span>
                      <span className="text-xl font-black text-[#16201B] dark:text-[#F6F1E7]">{totalStudents}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] print:bg-[#F6F1E7]">
                      <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block">Single-Use Bags Eliminated</span>
                      <span className="text-xl font-black text-[#1F5C3F] dark:text-[#A9C7B3]">{totalBagsDiverted.toLocaleString()}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] print:bg-[#F6F1E7]">
                      <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block">Greenhouse Gas Avoidance</span>
                      <span className="text-xl font-black text-[#2E7050] dark:text-[#A9C7B3]">{totalCo2Offset} kg CO₂</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] print:bg-[#F6F1E7]">
                      <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3] block">Mature Trees Equivalent</span>
                      <span className="text-xl font-black text-[#8F6500] dark:text-[#F2C14E]">{treesSavedEquivalent}</span>
                    </div>
                  </div>
                </div>

                {/* Faculty Analysis Table */}
                <div>
                  <h2 className="text-xs font-extrabold uppercase text-[#1F5C3F] dark:text-[#A9C7B3] tracking-wider mb-2">
                    2. Faculty Diversion Breakdown
                  </h2>
                  <table className="w-full text-left text-xs border border-[#DDD4C1] dark:border-[#2E4238]">
                    <thead className="bg-[#F6F1E7] dark:bg-[#22342B] border-b border-[#DDD4C1] dark:border-[#2E4238]">
                      <tr>
                        <th className="p-2.5 font-bold">Faculty</th>
                        <th className="p-2.5 text-center font-bold">Students</th>
                        <th className="p-2.5 text-center font-bold">Bags Diverted</th>
                        <th className="p-2.5 text-center font-bold">CO₂ Avoided</th>
                        <th className="p-2.5 text-right font-bold">Campus Share</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDD4C1] dark:divide-[#2E4238]">
                      {Object.entries(facultyStats).map(([faculty, stats]) => {
                        const share =
                          totalBagsDiverted > 0
                            ? Math.round((stats.bags / totalBagsDiverted) * 100)
                            : 0;
                        return (
                          <tr key={faculty}>
                            <td className="p-2.5 font-medium">{faculty}</td>
                            <td className="p-2.5 text-center">{stats.count}</td>
                            <td className="p-2.5 text-center font-bold text-[#1F5C3F] dark:text-[#A9C7B3]">{stats.bags}</td>
                            <td className="p-2.5 text-center font-bold">{stats.co2} kg</td>
                            <td className="p-2.5 text-right font-bold text-[#8F6500] dark:text-[#F2C14E]">{share}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Methodology notes for report writing */}
                <div className="p-4 rounded-xl bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#2E4036] dark:text-[#C3D8C9] space-y-1.5 print:bg-[#F6F1E7] print:text-[#2E4036]">
                  <span className="font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3] block">
                    3. Methodology & Environmental Calculation Standard:
                  </span>
                  <p>
                    • <strong>Carbon Offset Formula:</strong> 1 single-use HDPE/LDPE bag avoided saves an average of 36 grams of CO₂ equivalent lifecycle emissions (GHG Protocol Scope 3).
                  </p>
                  <p>
                    • <strong>Biological Absorption:</strong> 1 mature tree absorbs approximately 21 kg of CO₂ per year (USDA Forest Service standard).
                  </p>
                  <p>
                    • <strong>Database Authorization:</strong> Collected via live Google Cloud Firestore transactions authenticated with student enterprise identities.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Console Footer */}
        <div className="p-3.5 border-t border-[#DDD4C1] dark:border-[#2E4238] bg-[#F6F1E7] dark:bg-[#1D2B24] flex items-center justify-between text-xs text-[#55665D] dark:text-[#A9C7B3]">
          <span>EcoCarry Dev Hub • Admin menazaki012@gmail.com</span>
          <button
            onClick={() => setIsDevConsoleOpen(false)}
            className="px-4 py-1.5 rounded-full bg-[#1F5C3F] text-white font-bold hover:bg-[#174A32] transition-colors"
          >
            Close Console
          </button>
        </div>
      </div>
    </div>
  );
};
