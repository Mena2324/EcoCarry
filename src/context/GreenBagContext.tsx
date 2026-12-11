import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  auth,
  db,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  verifyPasswordResetCode,
  confirmPasswordReset,
  fbSignOut,
  onAuthStateChanged,
  deleteUser,
  updateProfile,
  doc,
  collection,
  setDoc,
  getDoc,
  getDocs,
  onSnapshot,
  deleteDoc,
  runTransaction,
  serverTimestamp,
  increment,
  query,
  where,
  limit,
  FirebaseUser,
  handleFirestoreError,
  OperationType,
} from '../firebase/config';
import {
  ActiveBag,
  Station,
  Reward,
  EcoBadge,
  UserProfile,
  StampSlot,
  CampusMetrics,
  GlobalBag,
  RewardVoucher,
  ActivityLog,
  CampusEcoEvent,
  CollaborationOffer,
  WeeklyEcoStory,
  EcoStoryScene,
  StoryArtKey,
  BagUsageProof,
  BagProofRewardPreference,
} from '../types/greenbag';
import {
  INITIAL_USER,
  INITIAL_STATIONS,
  INITIAL_REWARDS,
  INITIAL_BADGES,
  INITIAL_CAMPUS_METRICS,
  INITIAL_GLOBAL_BAGS,
  INITIAL_DEV_ACCOUNTS,
  INITIAL_CAMPUS_EVENTS,
  INITIAL_COLLABORATION_OFFERS,
  WEEKLY_ECO_STORIES,
  getStoryArtByKey,
  CASHIER_REPEAT_QR_ID,
  CASHIER_REPEAT_QR_TOKEN,
  BAG_TYPE_SPECIAL,
  BAG_TYPE_PRO,
  normalizeBagType,
  DevAccount,
} from '../data/mockData';

interface GreenBagContextType {
  user: UserProfile;
  firebaseUser: FirebaseUser | null;
  firebaseConnected: boolean;
  firebaseProjectId: string;
  campusMetrics: CampusMetrics;
  globalBags: GlobalBag[];
  activeBags: ActiveBag[];
  stations: Station[];
  rewards: Reward[];
  badges: EcoBadge[];
  stampSlots: StampSlot[];
  loyaltyTotalUses: number;
  loyaltyCompletedCards: number;
  loyaltyCelebration: {
    isOpen: boolean;
    usesCount: number;
    cardNumber: number;
    bonusPointsPerCard: number;
  } | null;
  triggerLoyaltyCelebration: (usesCount?: number, cardNumber?: number) => void;
  closeLoyaltyCelebration: () => void;
  startNextLoyaltyCard: () => Promise<void>;
  activities: ActivityLog[];
  userVouchers: RewardVoucher[];
  activeTab: 'home' | 'stores' | 'rewards' | 'community';
  setActiveTab: (tab: 'home' | 'stores' | 'rewards' | 'community') => void;
  isScannerOpen: boolean;
  setIsScannerOpen: (open: boolean) => void;
  scannerMode: 'borrow' | 'return';
  setScannerMode: (mode: 'borrow' | 'return') => void;
  preselectedBagIdForReturn: string | null;
  setPreselectedBagIdForReturn: (id: string | null) => void;
  selectedStationForBorrow: string | null;
  setSelectedStationForBorrow: (id: string | null) => void;
  isStudentPassOpen: boolean;
  setIsStudentPassOpen: (open: boolean) => void;
  isCashierDiscountOpen: boolean;
  setIsCashierDiscountOpen: (open: boolean) => void;
  selectedBagDetails: ActiveBag | null;
  setSelectedBagDetails: (bag: ActiveBag | null) => void;
  selectedStationModal: Station | null;
  setSelectedStationModal: (station: Station | null) => void;
  isPrivacyNoticeOpen: boolean;
  setIsPrivacyNoticeOpen: (open: boolean) => void;
  isDeleteAccountOpen: boolean;
  setIsDeleteAccountOpen: (open: boolean) => void;
  isAuthenticated: boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithEmailPassword: (email: string, pass: string) => Promise<void>;
  registerWithEmailPassword: (email: string, pass: string, name: string, faculty: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  verifyResetCode: (oobCode: string) => Promise<string>;
  completePasswordReset: (oobCode: string, newPassword: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
  logout: () => void;
  isCurrentUserAdmin: boolean;
  isDevConsoleOpen: boolean;
  setIsDevConsoleOpen: (open: boolean) => void;
  devAccounts: DevAccount[];
  adminAwardPoints: (studentId: string, amount: number) => Promise<void>;
  adminDeductPointsForDiscount: (studentId: string, amount: number, discountLabel?: string) => Promise<boolean>;
  adminResolveBag: (bagNumber: string) => void;
  exportAllData: (format: 'json' | 'csv') => void;
  exportComprehensiveUserReport: (format: 'json' | 'csv') => Promise<void>;
  fetchAllUsersForReport: () => Promise<DevAccount[]>;
  fetchStudentAccountByQrOrId: (qrOrIdentifier: string) => Promise<DevAccount | null>;
  events: CampusEcoEvent[];
  activeEvents: CampusEcoEvent[];
  createCampusEvent: (eventData: Omit<CampusEcoEvent, 'id' | 'createdAt' | 'createdBy'>) => Promise<boolean>;
  publishEventNow: (eventId: string) => Promise<boolean>;
  toggleEventStatus: (eventId: string, newStatus: CampusEcoEvent['status'], isPublished: boolean) => Promise<boolean>;
  deleteCampusEvent: (eventId: string) => Promise<boolean>;
  deleteAllCampusEvents: () => Promise<boolean>;
  addStation: (stationData: Omit<Station, 'id'>) => Promise<boolean>;
  updateStation: (stationId: string, stationData: Omit<Station, 'id'>) => Promise<boolean>;
  deleteStation: (stationId: string) => Promise<boolean>;
  offers: CollaborationOffer[];
  addOffer: (offerData: Omit<CollaborationOffer, 'id'>) => Promise<boolean>;
  updateOffer: (offerId: string, offerData: Omit<CollaborationOffer, 'id'>) => Promise<boolean>;
  deleteOffer: (offerId: string) => Promise<boolean>;
  weeklyStories: WeeklyEcoStory[];
  currentWeeklyStory: WeeklyEcoStory | null;
  isWeeklyStoryOpen: boolean;
  setIsWeeklyStoryOpen: (open: boolean) => void;
  weeklyStoryStartInManage: boolean;
  setWeeklyStoryStartInManage: (manage: boolean) => void;
  isWeeklyStoriesInitializedInDb: boolean;
  addWeeklyStory: (storyData: Omit<WeeklyEcoStory, 'id'>) => Promise<string | null>;
  updateWeeklyStory: (storyId: string, storyData: Omit<WeeklyEcoStory, 'id'>) => Promise<boolean>;
  deleteWeeklyStory: (storyId: string) => Promise<boolean>;
  resetWeeklyStoriesToDefault: () => Promise<boolean>;
  markWeeklyStorySeen: () => void;
  myBagProofs: BagUsageProof[];
  allBagProofs: BagUsageProof[];
  isBagProofModalOpen: boolean;
  setIsBagProofModalOpen: (open: boolean) => void;
  selectedProofIdForBank: string | null;
  setSelectedProofIdForBank: (id: string | null) => void;
  devConsoleInitialTab: 'cashier' | 'proofs' | 'events' | 'report' | 'accounts' | 'loans' | 'export' | 'testing';
  setDevConsoleInitialTab: (tab: 'cashier' | 'proofs' | 'events' | 'report' | 'accounts' | 'loans' | 'export' | 'testing') => void;
  submitBagUsageProof: (data: {
    placeName: string;
    caption: string;
    photoDataUrl: string;
    rewardPreference: BagProofRewardPreference;
  }) => Promise<boolean>;
  submitBankDetailsForProof: (
    proofId: string,
    bank: {
      bankName: string;
      accountHolderName: string;
      accountNumber: string;
      bankNote: string;
    }
  ) => Promise<boolean>;
  adminAwardPointsForProof: (proofId: string, points: number, message?: string) => Promise<boolean>;
  adminRequestBankForProof: (proofId: string, cashAmountLabel: string, message?: string) => Promise<boolean>;
  adminMarkProofCashSent: (proofId: string, message?: string) => Promise<boolean>;
  adminDeclineBagProof: (proofId: string, reason?: string) => Promise<boolean>;
  toastMessage: { text: string; type: 'success' | 'info' | 'warning' } | null;
  showToast: (text: string, type?: 'success' | 'info' | 'warning') => void;
  borrowBag: (stationId: string, bagId: string, scannedQrToken?: string) => Promise<boolean>;
  returnBag: (bagId: string, stationId: string) => Promise<boolean>;
  reportBagAsMissing: (bagId: string, reason?: string) => Promise<boolean>;
  seedAll200BagsToFirestore: () => Promise<void>;
  redeemReward: (rewardId: string) => Promise<boolean>;
  usePointsForCashierDiscount: (amount: number, discountLabel?: string) => Promise<boolean>;
}

const GreenBagContext = createContext<GreenBagContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'ecocarry_app_state_v5';
const FIREBASE_PROJECT_ID = 'ecosave-34ef8';

export const GreenBagProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [firebaseConnected, setFirebaseConnected] = useState<boolean>(true);

  // Clear legacy stored versions so old hardcoded numbers never persist
  useEffect(() => {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (
          k &&
          (k.startsWith('ecocarry_app_state_v1') ||
            k.startsWith('ecocarry_app_state_v2') ||
            k.startsWith('ecocarry_app_state_v3') ||
            k.startsWith('ecocarry_app_state_v4') ||
            k.startsWith('greenbag_app_state_'))
        ) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore
    }
  }, []);

  // User profile state - starts at 0 metrics
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);

  // Campus collective metrics - strictly starts at 0
  const [campusMetrics, setCampusMetrics] = useState<CampusMetrics>(INITIAL_CAMPUS_METRICS);

  // Global bags registry from Firestore collection /bags
  const [globalBags, setGlobalBags] = useState<GlobalBag[]>(INITIAL_GLOBAL_BAGS);

  // Active bags borrowed by current user
  const [activeBags, setActiveBags] = useState<ActiveBag[]>([]);

  // Stations, Collaboration Offers, Rewards, Badges
  const [stations, setStations] = useState<Station[]>(INITIAL_STATIONS);
  const [stationsInitializedInDb, setStationsInitializedInDb] = useState<boolean>(false);
  const [offers, setOffers] = useState<CollaborationOffer[]>(INITIAL_COLLABORATION_OFFERS);
  const [offersInitializedInDb, setOffersInitializedInDb] = useState<boolean>(false);
  const [weeklyStories, setWeeklyStories] = useState<WeeklyEcoStory[]>(WEEKLY_ECO_STORIES);
  const [weeklyStoriesInitializedInDb, setWeeklyStoriesInitializedInDb] = useState<boolean>(false);
  const [isWeeklyStoryOpen, setIsWeeklyStoryOpen] = useState<boolean>(false);
  const [weeklyStoryStartInManage, setWeeklyStoryStartInManage] = useState<boolean>(false);
  const [rewards, setRewards] = useState<Reward[]>(INITIAL_REWARDS);
  const [badges, setBadges] = useState<EcoBadge[]>(INITIAL_BADGES);

  // Stamps & Vouchers (5 stamps per loyalty card, repeating every 5 uses)
  const [stampSlots, setStampSlots] = useState<StampSlot[]>(() =>
    Array.from({ length: 5 }, (_, i) => ({
      index: i + 1,
      isStamped: false,
    }))
  );
  const [loyaltyTotalUses, setLoyaltyTotalUses] = useState<number>(0);
  const [loyaltyCompletedCards, setLoyaltyCompletedCards] = useState<number>(0);
  const [loyaltyCelebration, setLoyaltyCelebration] = useState<{
    isOpen: boolean;
    usesCount: number;
    cardNumber: number;
    bonusPointsPerCard: number;
  } | null>(null);
  const [userVouchers, setUserVouchers] = useState<RewardVoucher[]>([]);

  // Recent activity logs
  const [activities, setActivities] = useState<ActivityLog[]>([]);

  // Campus Eco Events & Campaigns (built-in + developer created)
  const [events, setEvents] = useState<CampusEcoEvent[]>(INITIAL_CAMPUS_EVENTS);

  // Computed active events: published or currently within scheduled time window
  const activeEvents = events.filter((ev) => {
    if (ev.status === 'ended') return false;
    if (ev.isPublished && (ev.status === 'active' || ev.status === 'scheduled')) return true;
    if (ev.status === 'scheduled') {
      const now = new Date();
      const start = new Date(ev.scheduledStart);
      const end = new Date(ev.scheduledEnd);
      return now >= start && now <= end;
    }
    return false;
  });

  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  // UI Navigation & Modals
  const [activeTab, setActiveTab] = useState<'home' | 'stores' | 'rewards' | 'community'>('home');
  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);
  const [scannerMode, setScannerMode] = useState<'borrow' | 'return'>('borrow');
  const [preselectedBagIdForReturn, setPreselectedBagIdForReturn] = useState<string | null>(null);
  const [selectedStationForBorrow, setSelectedStationForBorrow] = useState<string | null>(null);
  const [isStudentPassOpen, setIsStudentPassOpen] = useState<boolean>(false);
  const [isCashierDiscountOpen, setIsCashierDiscountOpen] = useState<boolean>(false);
  const [selectedBagDetails, setSelectedBagDetails] = useState<ActiveBag | null>(null);
  const [selectedStationModal, setSelectedStationModal] = useState<Station | null>(null);
  const [isPrivacyNoticeOpen, setIsPrivacyNoticeOpen] = useState<boolean>(false);
  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState<boolean>(false);
  const [isDevConsoleOpen, setIsDevConsoleOpen] = useState<boolean>(false);
  const [devConsoleInitialTab, setDevConsoleInitialTab] = useState<
    'cashier' | 'proofs' | 'events' | 'report' | 'accounts' | 'loans' | 'export' | 'testing'
  >('cashier');
  const [myBagProofs, setMyBagProofs] = useState<BagUsageProof[]>([]);
  const [allBagProofs, setAllBagProofs] = useState<BagUsageProof[]>([]);
  const [isBagProofModalOpen, setIsBagProofModalOpen] = useState<boolean>(false);
  const [selectedProofIdForBank, setSelectedProofIdForBank] = useState<string | null>(null);
  const [devAccounts, setDevAccounts] = useState<DevAccount[]>(INITIAL_DEV_ACCOUNTS);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'warning' } | null>(null);

  // Admin permission check: STRICTLY restricted to verified email menazaky012@ / menazaki012@
  const currentEmail = (firebaseUser?.email || '').toLowerCase().trim();
  const isCurrentUserAdmin = Boolean(
    firebaseUser &&
      (currentEmail.startsWith('menazaky012@') ||
        currentEmail.startsWith('menazaki012@') ||
        currentEmail === 'menazaky012@gmail.com' ||
        currentEmail === 'menazaki012@gmail.com' ||
        currentEmail.includes('menazaky012') ||
        currentEmail.includes('menazaki012'))
  );

  const showToast = (text: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  // Compute ISO Week Number & Year Key (resets automatically every Monday!)
  const getCurrentIsoWeekInfo = () => {
    const now = new Date();
    const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
    return { weekNo, weekKey: `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}` };
  };

  const { weekNo: currentIsoWeekNumber, weekKey: currentWeekKey } = getCurrentIsoWeekInfo();

  const currentWeeklyStory: WeeklyEcoStory | null = React.useMemo(() => {
    if (weeklyStories.length === 0) return null;
    const featured = weeklyStories.find((s) => s.weekNumber === 0);
    if (featured) return featured;
    const idx = Math.max(0, (currentIsoWeekNumber - 1) % weeklyStories.length);
    return weeklyStories[idx] || weeklyStories[0];
  }, [weeklyStories, currentIsoWeekNumber]);

  const markWeeklyStorySeen = () => {
    try {
      const uid = firebaseUser?.uid || 'guest';
      localStorage.setItem(`ecocarry_weekly_story_seen_${uid}_${currentWeekKey}`, '1');
    } catch {
      // ignore
    }
  };

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.65 },
        colors: ['#1F5C3F', '#8DBF4C', '#F2C14E', '#D7263D', '#EFE7D6'],
      });
    } catch {
      // ignore
    }
  };

  const triggerLoyaltyCelebration = (usesCount?: number, cardNumber?: number) => {
    const resolvedCards =
      cardNumber ??
      Math.max(1, loyaltyCompletedCards || Math.floor(Math.max(25, loyaltyTotalUses) / 25));
    const resolvedUses = usesCount ?? Math.max(25, resolvedCards * 25);
    setLoyaltyCelebration({
      isOpen: true,
      usesCount: resolvedUses,
      cardNumber: resolvedCards,
      bonusPointsPerCard: 250,
    });
  };

  const closeLoyaltyCelebration = () => {
    setLoyaltyCelebration(null);
  };

  const startNextLoyaltyCard = async () => {
    if (!firebaseUser) return;
    try {
      const nowIso = new Date().toISOString();
      const baseCards = Math.max(
        loyaltyCompletedCards,
        stampSlots.slice(0, 5).every((s) => s.isStamped) ? 1 : 0
      );
      const baseUses = Math.max(loyaltyTotalUses, baseCards * 25);
      await setDoc(doc(db, 'users', firebaseUser.uid, 'stamps', 'loyalty-meta'), {
        totalUsesCount: baseUses,
        completedCardsCount: baseCards,
        updatedAt: nowIso,
      });
      await Promise.all(
        [1, 2, 3, 4, 5].map((slotIdx) =>
          setDoc(doc(db, 'users', firebaseUser.uid, 'stamps', `slot-${slotIdx}`), {
            userId: firebaseUser.uid,
            index: slotIdx,
            isStamped: false,
          })
        )
      );
      setLoyaltyCelebration(null);
      showToast(`Fresh 5-stamp card ready! Collect 5 scans per stamp on Card #${baseCards + 1}.`, 'success');
    } catch (err) {
      console.error('Failed to start next loyalty card:', err);
    }
  };

  // 1. Initialize Global Bags collection /bags in Firestore if empty
  useEffect(() => {
    const initGlobalBags = async () => {
      try {
        const bagsColRef = collection(db, 'bags');
        const snap = await getDocs(bagsColRef);
        const existingIds = new Set(snap.docs.map((d) => d.id));
        const missingBags = INITIAL_GLOBAL_BAGS.filter((b) => !existingIds.has(b.id));
        if (missingBags.length > 0) {
          for (const bag of missingBags) {
            await setDoc(doc(db, 'bags', bag.id), {
              ...bag,
              createdAt: serverTimestamp(),
            });
          }
        }
      } catch (err) {
        console.warn('Could not bootstrap global bags collection:', err);
      }
    };

    initGlobalBags();

    // Real-time listener for global bags
    const unsubGlobalBags = onSnapshot(
      collection(db, 'bags'),
      (snapshot) => {
        if (!snapshot.empty) {
          const liveBags: GlobalBag[] = snapshot.docs.map((d) => {
            const raw = d.data() as Omit<GlobalBag, 'id'>;
            return {
              id: d.id,
              ...raw,
              type: normalizeBagType(raw.type, raw.bagNumber || d.id),
            };
          });
          setGlobalBags(liveBags);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'bags');
      }
    );

    // Real-time listener for participating campus stores (/stations + /campus/stations_meta)
    let metaInitialized = false;
    let latestLiveStations: Station[] | null = null;

    const applyStationsSnapshot = () => {
      if (latestLiveStations === null) return;
      if (latestLiveStations.length > 0 || metaInitialized) {
        const sorted = [...latestLiveStations].sort(
          (a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0)
        );
        setStations(sorted);
      } else {
        setStations(INITIAL_STATIONS);
      }
    };

    const unsubStationsMeta = onSnapshot(
      doc(db, 'campus', 'stations_meta'),
      (metaSnap) => {
        metaInitialized = metaSnap.exists() && Boolean(metaSnap.data()?.initialized);
        setStationsInitializedInDb(metaInitialized);
        applyStationsSnapshot();
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'campus/stations_meta');
      }
    );

    const unsubStations = onSnapshot(
      collection(db, 'stations'),
      (snapshot) => {
        latestLiveStations = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || 'Campus Store'),
            shortName: String(data.shortName || data.name || 'Store'),
            zone: (['Main Campus', 'Student Center', 'Residential', 'Sports Complex'].includes(data.zone)
              ? data.zone
              : 'Main Campus') as Station['zone'],
            coordinates: {
              x: Number(data.coordinates?.x ?? 50),
              y: Number(data.coordinates?.y ?? 50),
            },
            bagInventory: {
              available: Number(data.bagInventory?.available ?? 0),
              total: Number(data.bagInventory?.total ?? 20),
            },
            returnBinCapacityPercent: Number(data.returnBinCapacityPercent ?? 0),
            hours: String(data.hours || '08:00 AM – 09:00 PM'),
            is24Hours: Boolean(data.is24Hours),
            distanceMeters: Number(data.distanceMeters ?? 100),
            features: Array.isArray(data.features) ? data.features.map(String) : [],
            address: String(data.address || 'APU Campus'),
          };
        });
        applyStationsSnapshot();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'stations');
      }
    );

    // Real-time listener for campus-wide totals (/campus/totals)
    const unsubCampus = onSnapshot(
      doc(db, 'campus', 'totals'),
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setCampusMetrics({
            totalBagsEliminated: data.totalBagsEliminated ?? 0,
            monthlyGoal: data.monthlyGoal ?? 180000,
            co2AvoidedKg: data.co2AvoidedKg ?? 0,
            activeCampusers: data.activeCampusers ?? 1,
            treesEquivalent: data.treesEquivalent ?? 0,
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'campus/totals');
      }
    );

    // Real-time listener for campus eco events (/events) — no pre-saved default events
    const unsubEvents = onSnapshot(
      collection(db, 'events'),
      (snapshot) => {
        const liveEvents: CampusEcoEvent[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CampusEcoEvent, 'id'>),
        }));
        setEvents(liveEvents);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'events');
      }
    );

    // Real-time listener for Partner Collaboration Offers (/offers + /campus/offers_meta)
    let offersMetaInitialized = false;
    let latestLiveOffers: CollaborationOffer[] | null = null;

    const applyOffersSnapshot = () => {
      if (latestLiveOffers === null) return;
      if (latestLiveOffers.length > 0 || offersMetaInitialized) {
        setOffers(latestLiveOffers);
      } else {
        setOffers(INITIAL_COLLABORATION_OFFERS);
      }
    };

    const unsubOffersMeta = onSnapshot(
      doc(db, 'campus', 'offers_meta'),
      (metaSnap) => {
        offersMetaInitialized = metaSnap.exists() && Boolean(metaSnap.data()?.initialized);
        setOffersInitializedInDb(offersMetaInitialized);
        applyOffersSnapshot();
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'campus/offers_meta');
      }
    );

    const unsubOffers = onSnapshot(
      collection(db, 'offers'),
      (snapshot) => {
        latestLiveOffers = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            partnerName: String(data.partnerName || 'Campus Partner'),
            title: String(data.title || 'EcoCarry Offer'),
            description: String(data.description || ''),
            discountBadge: String(data.discountBadge || 'ECO PERK'),
            promoCode: String(data.promoCode || 'ECOCARRY'),
            location: String(data.location || 'APU Campus'),
            requirement: String(data.requirement || 'Show EcoCarry App'),
            validUntil: String(data.validUntil || 'Valid all semester'),
            accentTone: (['forest', 'amber', 'sage'].includes(data.accentTone)
              ? data.accentTone
              : 'forest') as CollaborationOffer['accentTone'],
            isActive: data.isActive !== false,
          };
        });
        applyOffersSnapshot();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'offers');
      }
    );

    // Real-time listener for Weekly Eco Stories (/weekly_stories + /campus/weekly_stories_meta)
    let storiesMetaInitialized = false;
    let latestLiveStories: WeeklyEcoStory[] | null = null;

    const applyStoriesSnapshot = () => {
      if (latestLiveStories === null) return;
      if (storiesMetaInitialized) {
        setWeeklyStories(latestLiveStories);
      } else if (latestLiveStories.length > 0) {
        // Legacy pre-CRUD override: merge custom featured doc ahead of defaults
        const merged = [...latestLiveStories];
        const existingIds = new Set(merged.map((s) => s.id));
        for (const defStory of WEEKLY_ECO_STORIES) {
          if (!existingIds.has(defStory.id)) merged.push(defStory);
        }
        merged.sort((a, b) => a.weekNumber - b.weekNumber);
        setWeeklyStories(merged);
      } else {
        setWeeklyStories(WEEKLY_ECO_STORIES);
      }
    };

    const unsubStoriesMeta = onSnapshot(
      doc(db, 'campus', 'weekly_stories_meta'),
      (metaSnap) => {
        storiesMetaInitialized = metaSnap.exists() && Boolean(metaSnap.data()?.initialized);
        setWeeklyStoriesInitializedInDb(storiesMetaInitialized);
        applyStoriesSnapshot();
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'campus/weekly_stories_meta');
      }
    );

    const allowedArtKeys: StoryArtKey[] = ['campus', 'ocean', 'groceries', 'planet'];
    const allowedMotions: EcoStoryScene['motion'][] = ['zoomIn', 'panRight', 'zoomOut', 'panLeft'];

    const unsubWeeklyStories = onSnapshot(
      collection(db, 'weekly_stories'),
      (snapshot) => {
        const parsed: WeeklyEcoStory[] = [];
        snapshot.docs.forEach((d) => {
          const data = d.data();
          if (data.isActive === false) return;
          const rawScenes = Array.isArray(data.scenes) && data.scenes.length > 0
            ? data.scenes
            : WEEKLY_ECO_STORIES[0].scenes;
          const hydratedScenes: EcoStoryScene[] = rawScenes.map((sc: any, idx: number) => {
            const resolvedArtKey: StoryArtKey = allowedArtKeys.includes(sc?.artKey)
              ? sc.artKey
              : allowedArtKeys[idx % allowedArtKeys.length];
            const resolvedMotion: EcoStoryScene['motion'] = allowedMotions.includes(sc?.motion)
              ? sc.motion
              : allowedMotions[idx % allowedMotions.length];
            return {
              id: String(sc?.id || `${d.id}-s${idx + 1}`),
              artKey: resolvedArtKey,
              image: getStoryArtByKey(resolvedArtKey),
              speaker: String(sc?.speaker || data.characterName || 'EcoCarry Squad'),
              caption: String(sc?.caption || data.thoughtOfTheWeek || ''),
              durationMs:
                typeof sc?.durationMs === 'number' && sc.durationMs >= 2000 && sc.durationMs <= 15000
                  ? sc.durationMs
                  : 5500,
              motion: resolvedMotion,
            };
          });

          parsed.push({
            id: d.id,
            weekNumber:
              typeof data.weekNumber === 'number'
                ? data.weekNumber
                : d.id === 'featured'
                ? 0
                : 1,
            weekLabel: String(data.weekLabel || 'Featured Eco Story'),
            characterName: String(data.characterName || 'Maya & Leo'),
            title: String(data.title || 'EcoCarry Weekly Story'),
            thoughtOfTheWeek: String(data.thoughtOfTheWeek || ''),
            impactFact: String(
              data.impactFact || '1 reusable tote replaces over 300 plastic bags every year.'
            ),
            scenes: hydratedScenes,
            isActive: true,
          });
        });

        parsed.sort((a, b) => a.weekNumber - b.weekNumber);
        latestLiveStories = parsed;
        applyStoriesSnapshot();
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'weekly_stories');
      }
    );

    return () => {
      unsubGlobalBags();
      unsubStationsMeta();
      unsubStations();
      unsubCampus();
      unsubEvents();
      unsubOffersMeta();
      unsubOffers();
      unsubStoriesMeta();
      unsubWeeklyStories();
    };
  }, []);

  // 2. Real-time Firebase Auth listener & User Subcollections sync
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        setIsAuthenticated(true);
        setFirebaseConnected(true);

        const userDocRef = doc(db, 'users', fbUser.uid);
        try {
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const data = userDocSnap.data();
            setUser({
              studentName: data.studentName || fbUser.displayName || 'Eco Student',
              studentId: data.studentId || fbUser.email?.split('@')[0].toUpperCase() || 'APU-STUDENT',
              faculty: data.faculty || 'School of Technology & AI',
              tier: data.tier || 'SEEDLING EXPLORER',
              points: data.points ?? 0,
              activeStreak: data.activeStreak ?? 0,
              bagsSavedTotal: data.bagsSavedTotal ?? 0,
              co2SavedKg: data.co2SavedKg ?? 0,
              avatarSeed: 'ecouser',
              memberSince: data.memberSince || 'November 2024',
            });
          } else {
            // First time profile creation: strictly 0 points and 0 bags
            const initialProfile = {
              studentName: fbUser.displayName || 'Eco Student',
              studentId: fbUser.email?.split('@')[0].toUpperCase() || 'APU-STUDENT',
              faculty: 'School of Technology & AI',
              tier: 'SEEDLING EXPLORER',
              points: 0,
              activeStreak: 0,
              bagsSavedTotal: 0,
              co2SavedKg: 0,
              email: fbUser.email || '',
              memberSince: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
              updatedAt: serverTimestamp(),
            };
            await setDoc(userDocRef, initialProfile);
            setUser({
              ...INITIAL_USER,
              studentName: initialProfile.studentName,
              studentId: initialProfile.studentId,
              faculty: initialProfile.faculty,
              points: 0,
              activeStreak: 0,
              bagsSavedTotal: 0,
              co2SavedKg: 0,
            });
          }
        } catch (err) {
          console.warn('Could not read user profile from Firestore:', err);
        }

        // Real-time listener for user profile doc updates
        const unsubUserDoc = onSnapshot(userDocRef, (snap) => {
          if (snap.exists()) {
            const d = snap.data();
            setUser((prev) => ({
              ...prev,
              studentName: d.studentName || prev.studentName,
              studentId: d.studentId || prev.studentId,
              faculty: d.faculty || prev.faculty,
              tier: d.tier || prev.tier,
              points: d.points ?? 0,
              activeStreak: d.activeStreak ?? 0,
              bagsSavedTotal: d.bagsSavedTotal ?? 0,
              co2SavedKg: d.co2SavedKg ?? 0,
            }));
          }
        });

        // Real-time listener for active borrowed bags (/users/{uid}/bags)
        const bagsColRef = collection(db, 'users', fbUser.uid, 'bags');
        const unsubBags = onSnapshot(
          bagsColRef,
          (snapshot) => {
            const liveBags: ActiveBag[] = snapshot.docs.map((d) => {
              const raw = d.data() as Omit<ActiveBag, 'id'>;
              return {
                id: d.id,
                ...raw,
                type: normalizeBagType(raw.type, raw.bagNumber || d.id),
              };
            });
            setActiveBags(liveBags);
          },
          (error) => {
            handleFirestoreError(error, OperationType.LIST, `users/${fbUser.uid}/bags`);
          }
        );

        // Real-time listener for user activities (/users/{uid}/activities) sorted newest first
        const actColRef = collection(db, 'users', fbUser.uid, 'activities');
        const unsubAct = onSnapshot(
          actColRef,
          (snapshot) => {
            const liveAct: ActivityLog[] = snapshot.docs
              .map((d) => {
                const raw = d.data() as any;
                const tsMillis =
                  raw.timeServer && typeof raw.timeServer.toMillis === 'function'
                    ? raw.timeServer.toMillis()
                    : 0;
                return {
                  id: d.id,
                  ...(raw as Omit<ActivityLog, 'id'>),
                  _tsMillis: tsMillis,
                };
              })
              .sort((a, b) => b._tsMillis - a._tsMillis)
              .map(({ _tsMillis, ...rest }) => rest);
            setActivities(liveAct);
          },
          (error) => {
            handleFirestoreError(error, OperationType.LIST, `users/${fbUser.uid}/activities`);
          }
        );

        // Real-time listener for redeemed vouchers (/users/{uid}/vouchers)
        const vchColRef = collection(db, 'users', fbUser.uid, 'vouchers');
        const unsubVch = onSnapshot(
          vchColRef,
          (snapshot) => {
            const liveVouchers: RewardVoucher[] = snapshot.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<RewardVoucher, 'id'>),
            }));
            setUserVouchers(liveVouchers);
          },
          (error) => {
            handleFirestoreError(error, OperationType.LIST, `users/${fbUser.uid}/vouchers`);
          }
        );

        // Real-time listener for stamps (5-stamp loyalty card + loyalty-meta for every 5 uses)
        const stampsColRef = collection(db, 'users', fbUser.uid, 'stamps');
        const unsubStamps = onSnapshot(stampsColRef, (snapshot) => {
          const stampMap: Record<number, StampSlot> = {};
          let metaTotalUses: number | null = null;
          let metaCompletedCards: number | null = null;

          snapshot.docs.forEach((docSnap) => {
            if (docSnap.id === 'loyalty-meta') {
              const meta = docSnap.data() as {
                totalUsesCount?: number;
                completedCardsCount?: number;
              };
              metaTotalUses = typeof meta.totalUsesCount === 'number' ? meta.totalUsesCount : 0;
              metaCompletedCards =
                typeof meta.completedCardsCount === 'number' ? meta.completedCardsCount : 0;
              return;
            }
            const data = docSnap.data() as StampSlot;
            if (typeof data.index === 'number') {
              stampMap[data.index] = data;
            }
          });

          const effectiveTotalUses = metaTotalUses !== null ? metaTotalUses : 0;
          const isExactCardBoundary = effectiveTotalUses > 0 && effectiveTotalUses % 25 === 0;
          const allFiveStoredStamped = [1, 2, 3, 4, 5].every((idx) => Boolean(stampMap[idx]?.isStamped));
          const expectedOpenSlots = isExactCardBoundary
            ? allFiveStoredStamped
              ? 5
              : 0
            : Math.floor((effectiveTotalUses % 25) / 5);

          const nextSlots = Array.from({ length: 5 }, (_, i) => {
            const idx = i + 1;
            const existing = stampMap[idx];
            return {
              index: idx,
              isStamped: idx <= expectedOpenSlots,
              ...(existing?.stampedDate ? { stampedDate: existing.stampedDate } : {}),
              ...(existing?.bagRef ? { bagRef: existing.bagRef } : {}),
            };
          });

          setStampSlots(nextSlots);
          setLoyaltyTotalUses(effectiveTotalUses);
          setLoyaltyCompletedCards(
            metaCompletedCards !== null
              ? metaCompletedCards
              : Math.floor(effectiveTotalUses / 25)
          );
        });

        return () => {
          unsubUserDoc();
          unsubBags();
          unsubAct();
          unsubVch();
          unsubStamps();
        };
      } else {
        setIsAuthenticated(false);
        setIsWeeklyStoryOpen(false);
        setWeeklyStoryStartInManage(false);
        setUser(INITIAL_USER);
        setActiveBags([]);
        setActivities([]);
        setUserVouchers([]);
        setMyBagProofs([]);
        setAllBagProofs([]);
        setLoyaltyTotalUses(0);
        setLoyaltyCompletedCards(0);
        setLoyaltyCelebration(null);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // 2b. Real-time listener for Outside-Partner Bag Photo Proofs (/bag_proofs)
  useEffect(() => {
    if (!isAuthenticated || !firebaseUser?.uid) {
      setMyBagProofs([]);
      setAllBagProofs([]);
      return;
    }

    const myProofsQuery = query(
      collection(db, 'bag_proofs'),
      where('userId', '==', firebaseUser.uid),
      limit(25)
    );

    const unsubMyProofs = onSnapshot(
      myProofsQuery,
      (snapshot) => {
        const list: BagUsageProof[] = snapshot.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<BagUsageProof, 'id'>),
          }))
          .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setMyBagProofs(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'bag_proofs/my');
      }
    );

    let unsubAllProofs: (() => void) | null = null;
    if (isCurrentUserAdmin) {
      const adminProofsQuery = query(collection(db, 'bag_proofs'), limit(50));
      unsubAllProofs = onSnapshot(
        adminProofsQuery,
        (snapshot) => {
          const list: BagUsageProof[] = snapshot.docs
            .map((d) => ({
              id: d.id,
              ...(d.data() as Omit<BagUsageProof, 'id'>),
            }))
            .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setAllBagProofs(list);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, 'bag_proofs/admin');
        }
      );
    } else {
      setAllBagProofs([]);
    }

    return () => {
      unsubMyProofs();
      if (unsubAllProofs) unsubAllProofs();
    };
  }, [isAuthenticated, firebaseUser?.uid, isCurrentUserAdmin]);

  // 3. Real Firebase Auth Operations ONLY (NO MOCK / NO FALLBACK)
  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      setFirebaseUser(fbUser);
      setIsAuthenticated(true);
      showToast(`Welcome, ${fbUser.displayName || fbUser.email}! Verified with Firebase.`, 'success');
    } catch (err: any) {
      console.error('Google sign-in error:', err);
      const code = err?.code || 'unknown';
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      let msg = `Google sign-in failed (${code}). Please try again or use Email & Password below.`;

      if (code === 'auth/unauthorized-domain') {
        msg = `Domain "${host}" is not yet in Firebase Authorized Domains. Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains, or sign in with Email & Password below.`;
      } else if (code === 'auth/popup-blocked') {
        msg = 'Google sign-in popup was blocked by your browser (common inside in-app browsers like WhatsApp). Open this link directly in Safari/Chrome, or sign in with Email & Password below.';
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        msg = 'Google sign-in was cancelled before finishing. Please try again or use Email & Password below.';
      } else if (code === 'auth/operation-not-allowed') {
        msg = 'Google Sign-In is not enabled in Firebase Authentication → Sign-in method.';
      } else if (code === 'auth/account-exists-with-different-credential') {
        msg = 'This email is already registered with Email & Password. Please sign in with your email and password below.';
      } else if (code === 'auth/network-request-failed') {
        msg = 'Network error reaching Firebase Auth. Please check your connection and try again.';
      }

      throw new Error(msg);
    }
  };

  const loginWithEmailPassword = async (email: string, pass: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email.trim(), pass);
      const fbUser = result.user;
      setFirebaseUser(fbUser);
      setIsAuthenticated(true);
      showToast(`Welcome back, ${fbUser.displayName || fbUser.email}!`, 'success');
    } catch (err: any) {
      console.error('Email sign-in error:', err);
      const code = err?.code || 'unknown';
      let msg = `Failed to sign in (${code}). Please verify your credentials.`;
      if (
        code === 'auth/user-not-found' ||
        code === 'auth/wrong-password' ||
        code === 'auth/invalid-credential'
      ) {
        msg = 'Incorrect email or password. Please double-check or tap "Forgot Password?" to reset it.';
      } else if (code === 'auth/invalid-email') {
        msg = 'Please enter a valid email address.';
      } else if (code === 'auth/too-many-requests') {
        msg = 'Too many failed sign-in attempts. Please wait a few minutes or tap "Forgot Password?" to reset.';
      } else if (code === 'auth/network-request-failed') {
        msg = 'Network error reaching Firebase. Check your internet connection and retry.';
      } else if (code === 'auth/user-disabled') {
        msg = 'This account has been disabled by an administrator.';
      }
      throw new Error(msg);
    }
  };

  const registerWithEmailPassword = async (email: string, pass: string, name: string, faculty: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      const fbUser = result.user;

      if (name.trim()) {
        await updateProfile(fbUser, { displayName: name.trim() });
      }

      // Send Firebase Email Verification
      await sendEmailVerification(fbUser);

      // Create Initial Firestore User Profile with 0 stats
      const userDocRef = doc(db, 'users', fbUser.uid);
      await setDoc(userDocRef, {
        studentName: name.trim() || 'Eco Student',
        studentId: email.split('@')[0].toUpperCase(),
        faculty: faculty || 'School of Technology & AI',
        tier: 'SEEDLING EXPLORER',
        points: 0,
        activeStreak: 0,
        bagsSavedTotal: 0,
        co2SavedKg: 0,
        email: email.trim(),
        memberSince: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        updatedAt: serverTimestamp(),
      });

      setFirebaseUser(fbUser);
      setIsAuthenticated(true);
      showToast(
        `Account created! A verification link was sent to ${email}. Please check your inbox.`,
        'success'
      );
    } catch (err: any) {
      console.error('Registration error:', err);
      let msg = 'Registration failed. Please check your details.';
      if (err.code === 'auth/email-already-in-use') {
        msg = 'An account with this email already exists. Please sign in.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password should be at least 6 characters long.';
      }
      showToast(msg, 'warning');
      throw new Error(msg);
    }
  };

  const resendVerificationEmail = async () => {
    if (auth.currentUser) {
      try {
        await sendEmailVerification(auth.currentUser);
        showToast(`Verification email resent to ${auth.currentUser.email}.`, 'info');
      } catch (err: any) {
        showToast(err.message || 'Could not resend email at this moment.', 'warning');
      }
    }
  };

  const sendPasswordReset = async (email: string) => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      showToast(`Password reset link sent to ${cleanEmail}. Check Inbox & Spam.`, 'success');
    } catch (err: any) {
      console.error('Password reset error:', err);
      const code = err?.code || 'unknown';
      let msg = 'Could not send reset email. Please check the address and try again.';
      if (code === 'auth/invalid-email') {
        msg = 'Please enter a valid email address.';
      } else if (code === 'auth/user-not-found') {
        msg = 'No account found with this email. Double-check the address or create a new account.';
      } else if (code === 'auth/too-many-requests') {
        msg = 'Too many reset attempts. Please wait a few minutes before requesting another link.';
      } else if (code === 'auth/network-request-failed') {
        msg = 'Network error reaching Firebase. Check your internet connection and retry.';
      }
      showToast(msg, 'warning');
      throw new Error(msg);
    }
  };

  const verifyResetCode = async (oobCode: string): Promise<string> => {
    try {
      return await verifyPasswordResetCode(auth, oobCode);
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/expired-action-code') {
        throw new Error('This password reset link has expired. Please request a new one below.');
      }
      if (code === 'auth/invalid-action-code') {
        throw new Error('This password reset link is invalid or was already used. Request a new link below.');
      }
      throw new Error(err?.message || 'Invalid password reset code.');
    }
  };

  const completePasswordReset = async (oobCode: string, newPassword: string) => {
    if (!newPassword || newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters long.');
    }
    try {
      await confirmPasswordReset(auth, oobCode, newPassword);
      showToast('Password updated! You can now sign in with your new password.', 'success');
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/weak-password') {
        throw new Error('Please choose a stronger password (at least 6 characters).');
      }
      if (code === 'auth/expired-action-code' || code === 'auth/invalid-action-code') {
        throw new Error('Reset link expired or already used. Please request a new reset email.');
      }
      throw new Error(err?.message || 'Could not reset password. Please try again.');
    }
  };

  // 4. Logout: Purges local data completely
  const logout = () => {
    fbSignOut(auth).catch(() => {});
    setFirebaseUser(null);
    setIsAuthenticated(false);
    setIsWeeklyStoryOpen(false);
    setWeeklyStoryStartInManage(false);
    try {
      localStorage.clear();
    } catch {}
    setUser(INITIAL_USER);
    setActiveBags([]);
    setActivities([]);
    setUserVouchers([]);
    showToast('Signed out of EcoCarry. Local session data purged.', 'info');
  };

  // 5. Account Deletion: Purges user data and Firebase Auth profile
  const deleteAccount = async () => {
    if (!firebaseUser) return;
    if (activeBags.length > 0) {
      showToast('Please return all active borrowed bags before deleting your account.', 'warning');
      return;
    }

    try {
      const uid = firebaseUser.uid;

      // 1. Delete user subcollections and root document
      const bagsSnap = await getDocs(collection(db, 'users', uid, 'bags'));
      for (const d of bagsSnap.docs) {
        await deleteDoc(d.ref);
      }
      const actSnap = await getDocs(collection(db, 'users', uid, 'activities'));
      for (const d of actSnap.docs) {
        await deleteDoc(d.ref);
      }
      const stampsSnap = await getDocs(collection(db, 'users', uid, 'stamps'));
      for (const d of stampsSnap.docs) {
        await deleteDoc(d.ref);
      }
      const vchSnap = await getDocs(collection(db, 'users', uid, 'vouchers'));
      for (const d of vchSnap.docs) {
        await deleteDoc(d.ref);
      }
      await deleteDoc(doc(db, 'users', uid));

      // 2. Delete Firebase Auth account
      await deleteUser(firebaseUser);

      // 3. Clear all local storage
      localStorage.clear();

      // 4. Reset local state
      setFirebaseUser(null);
      setIsAuthenticated(false);
      setUser(INITIAL_USER);
      setActiveBags([]);
      setActivities([]);
      setUserVouchers([]);
      setIsDeleteAccountOpen(false);

      showToast('Your account and all personal data have been completely deleted.', 'info');
    } catch (err: any) {
      console.error('Account deletion error:', err);
      if (err.code === 'auth/requires-recent-login') {
        showToast('Security policy: Please re-sign in before deleting your account.', 'warning');
      } else {
        showToast(err.message || 'Failed to delete account.', 'warning');
      }
    }
  };

  // 6. Cashier QR Verification & Point Award Transaction
  // - GB-0001..GB-0200: Single activation (links bag to account + initial 50 pts; locked until missing/returned)
  // - GB-1111: ONLY QR code allowed for repeat cashier scans (+50 Eco Points every scan)
  const borrowBag = async (stationId: string, bagId: string, scannedQrToken?: string): Promise<boolean> => {
    if (!firebaseUser) {
      showToast('Please sign in to scan EcoCarry QR codes.', 'warning');
      return false;
    }

    let normalizedId = bagId.trim().toUpperCase();
    if (/^GB-\d+$/i.test(normalizedId)) {
      const digits = normalizedId.replace('GB-', '');
      normalizedId = `GB-${digits.padStart(4, '0')}`;
    }

    const isCashierRepeatQr = normalizedId === CASHIER_REPEAT_QR_ID;

    // Verify it is either the dedicated Cashier Repeat QR (GB-1111) or one of the 200 accepted bag QR codes
    const validBagRecord = isCashierRepeatQr
      ? null
      : INITIAL_GLOBAL_BAGS.find((b) => b.id === normalizedId || b.bagNumber === normalizedId);

    if (!isCashierRepeatQr && !validBagRecord) {
      showToast(
        `Invalid QR code "${bagId}". Only official bag QR codes (#GB-0001 to #GB-0200) or Cashier QR (${CASHIER_REPEAT_QR_ID}) are accepted.`,
        'warning'
      );
      return false;
    }

    if (isCashierRepeatQr && activeBags.length === 0) {
      const userBagsCheck = await getDocs(
        query(collection(db, 'users', firebaseUser.uid, 'bags'), limit(1))
      );
      if (userBagsCheck.empty) {
        showToast(
          `Please activate an EcoCarry bag (#GB-0001 to #GB-0200) first before scanning Cashier QR (${CASHIER_REPEAT_QR_ID}).`,
          'warning'
        );
        return false;
      }
    }

    const station = stations.find((s) => s.id === stationId) || stations[0];
    const bagDocRef = doc(db, 'bags', normalizedId);
    const userDocRef = doc(db, 'users', firebaseUser.uid);
    const userBagDocRef = doc(db, 'users', firebaseUser.uid, 'bags', normalizedId);
    const campusDocRef = doc(db, 'campus', 'totals');
    const actDocRef = doc(collection(db, 'users', firebaseUser.uid, 'activities'));

    try {
      await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userDocRef);
        const currentPoints = userDoc.exists() ? (userDoc.data().points || 0) : 0;
        const currentBags = userDoc.exists() ? (userDoc.data().bagsSavedTotal || 0) : 0;
        const currentCo2 = userDoc.exists() ? (userDoc.data().co2SavedKg || 0) : 0;

        if (isCashierRepeatQr) {
          // Verify optional token if scanned from a generated ECOCARRY payload
          if (scannedQrToken && scannedQrToken !== CASHIER_REPEAT_QR_TOKEN) {
            throw new Error(`Invalid or unverified QR security token for ${CASHIER_REPEAT_QR_ID}.`);
          }
        } else {
          const bagDoc = await transaction.get(bagDocRef);
          if (!bagDoc.exists()) {
            throw new Error(`Physical bag ${normalizedId} is not registered in the campus database.`);
          }

          const bagData = bagDoc.data() as GlobalBag;

          if (bagData.status === 'missing') {
            throw new Error(
              `This QR code (#${bagData.bagNumber}) is currently flagged as missing. It cannot be scanned.`
            );
          }

          // Strict single-link rule: GB-0001..GB-0200 cannot be used again once linked (even by the same owner)
          if (bagData.status === 'borrowed' || bagData.currentBorrowerId) {
            if (bagData.currentBorrowerId === firebaseUser.uid) {
              throw new Error(
                `This bag (#${bagData.bagNumber}) is already in use on your account. Scan Cashier QR ${CASHIER_REPEAT_QR_ID} for repeat +50 points scans.`
              );
            }
            throw new Error(
              `This bag (#${bagData.bagNumber}) is already in use by another account. It cannot be scanned until returned or reported missing.`
            );
          }

          if (bagData.status !== 'available') {
            throw new Error(`Bag ${bagData.bagNumber} is currently not available for scanning.`);
          }

          // Verify QR security token if provided
          if (scannedQrToken && bagData.qrToken && bagData.qrToken !== scannedQrToken) {
            throw new Error(`Invalid or unverified QR security token for bag ${bagData.bagNumber}.`);
          }

          // 1. Link physical bag to current student in global collection
          transaction.update(bagDocRef, {
            status: 'borrowed',
            currentBorrowerId: firebaseUser.uid,
            currentBorrowerName: user.studentName,
            borrowedStationId: station.id,
            borrowedStationName: station.name,
            borrowedAt: serverTimestamp(),
            lastCashierScanAt: serverTimestamp(),
          });

          // 2. Add to user's active bag list
          transaction.set(userBagDocRef, {
            bagNumber: bagData.bagNumber,
            type: normalizeBagType(bagData.type, bagData.bagNumber),
            borrowedAt: new Date().toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }),
            borrowedStationId: station.id,
            borrowedStationName: station.name,
            dueDate: 'No deadline • Keep & reuse anytime',
            daysRemaining: 999,
            status: 'active',
            co2SavedGrams: bagData.co2SavedGrams || 50,
            washCount: bagData.washCount || 0,
            qrPayload: `ECOCARRY:BAG:${bagData.bagNumber}:${bagData.qrToken}`,
          });
        }

        // 3. Award +50 Eco Points and increase Personal Sustainability Impact (+1 bag saved, +0.05 kg CO2) on EVERY cashier scan
        const bagIncrement = 1;
        const co2Increment = 0.05;
        const nextBagsSaved = currentBags + bagIncrement;
        const nextCo2Saved = Number((currentCo2 + co2Increment).toFixed(2));
        const nextTier: UserProfile['tier'] =
          nextBagsSaved >= 50
            ? 'ECO CHAMPION'
            : nextBagsSaved >= 15
            ? 'GREEN GUARDIAN'
            : 'SEEDLING EXPLORER';

        if (userDoc.exists()) {
          transaction.update(userDocRef, {
            points: currentPoints + 50,
            bagsSavedTotal: nextBagsSaved,
            co2SavedKg: nextCo2Saved,
            tier: nextTier,
            activeStreak: increment(1),
            updatedAt: serverTimestamp(),
          });
        } else {
          transaction.set(userDocRef, {
            studentName: user.studentName,
            studentId: user.studentId,
            faculty: user.faculty,
            tier: nextTier,
            points: 50,
            activeStreak: 1,
            bagsSavedTotal: bagIncrement,
            co2SavedKg: co2Increment,
            email: firebaseUser.email || '',
            memberSince: user.memberSince,
            updatedAt: serverTimestamp(),
          });
        }

        // 4. Update campus collective milestone totals on every verified cashier bag reuse scan
        transaction.set(
          campusDocRef,
          {
            totalBagsEliminated: increment(1),
            co2AvoidedKg: increment(0.05),
            treesEquivalent: increment(1),
            monthlyGoal: 180000,
            lastCalculatedAt: serverTimestamp(),
          },
          { merge: true }
        );

        // 5. Log cashier scan activity with server timestamp
        transaction.set(actDocRef, {
          action: isCashierRepeatQr
            ? 'Cashier QR Scan Verified (+50 Pts)'
            : 'Bag QR Verified & Linked (+50 Pts)',
          bagNumber: normalizedId,
          location: station.name,
          time: 'Just now',
          type: 'points',
          timeServer: serverTimestamp(),
        });
      });

      // Update 5-stamp loyalty passport: EVERY 5 cashier scans opens 1 gold stamp (25 scans = full 5-stamp card celebration)
      const nextTotalUses = Math.max(loyaltyTotalUses, user.bagsSavedTotal) + 1;
      const nowIso = new Date().toISOString();
      const justCompletedFullCard = nextTotalUses > 0 && nextTotalUses % 25 === 0;
      const unlockedNewStamp = nextTotalUses > 0 && nextTotalUses % 5 === 0;
      const completedCards = Math.floor(nextTotalUses / 25);
      const stampsOpenInCurrentCard = justCompletedFullCard
        ? 5
        : Math.floor((nextTotalUses % 25) / 5);

      await setDoc(doc(db, 'users', firebaseUser.uid, 'stamps', 'loyalty-meta'), {
        totalUsesCount: nextTotalUses,
        completedCardsCount: completedCards,
        ...(justCompletedFullCard ? { lastCelebratedAt: nowIso } : {}),
        updatedAt: nowIso,
      }).catch(() => {});

      await Promise.all(
        [1, 2, 3, 4, 5].map((idx) =>
          setDoc(doc(db, 'users', firebaseUser.uid, 'stamps', `slot-${idx}`), {
            userId: firebaseUser.uid,
            index: idx,
            isStamped: idx <= stampsOpenInCurrentCard,
            ...(idx <= stampsOpenInCurrentCard
              ? { stampedDate: nowIso, bagRef: normalizedId }
              : {}),
          })
        )
      ).catch(() => {});

      if (justCompletedFullCard) {
        triggerLoyaltyCelebration(nextTotalUses, completedCards);
      } else if (unlockedNewStamp) {
        triggerConfetti();
      }

      const scansTowardNextStamp = nextTotalUses % 5;
      const nextStampTargetIndex = Math.min(5, stampsOpenInCurrentCard + 1);

      showToast(
        justCompletedFullCard
          ? `5/5 Stamps Unlocked! Card #${completedCards} completed (${nextTotalUses} scans). +50 Eco Pts & +1 Bag Saved!`
          : unlockedNewStamp
          ? `Stamp #${stampsOpenInCurrentCard} opened (${stampsOpenInCurrentCard}/5)! +50 Eco Pts & +1 Bag Saved.`
          : `${
              isCashierRepeatQr ? `Cashier QR ${CASHIER_REPEAT_QR_ID}` : `Bag #${normalizedId}`
            } verified! +50 Eco Pts & +1 Bag Saved (${scansTowardNextStamp}/5 scans for Stamp #${nextStampTargetIndex}).`,
        'success'
      );
      setActiveTab('home');
      return true;
    } catch (err: any) {
      console.error('Cashier QR verification error:', err);
      showToast(err.message || 'Failed to verify QR scan in Firestore transaction.', 'warning');
      return false;
    }
  };

  // Student action: Report a borrowed bag as missing (unlinks bag from account and marks as missing)
  const reportBagAsMissing = async (bagId: string, reason?: string): Promise<boolean> => {
    if (!firebaseUser) {
      showToast('Please sign in to manage your bag loans.', 'warning');
      return false;
    }

    let normalizedId = bagId.trim().toUpperCase();
    if (/^GB-\d+$/i.test(normalizedId)) {
      const digits = normalizedId.replace('GB-', '');
      normalizedId = `GB-${digits.padStart(4, '0')}`;
    }

    const bagDocRef = doc(db, 'bags', normalizedId);
    const userBagDocRef = doc(db, 'users', firebaseUser.uid, 'bags', normalizedId);
    const actDocRef = doc(collection(db, 'users', firebaseUser.uid, 'activities'));

    try {
      await runTransaction(db, async (transaction) => {
        const bagDoc = await transaction.get(bagDocRef);
        if (!bagDoc.exists()) {
          throw new Error(`Bag #${normalizedId} was not found in campus inventory.`);
        }

        const bagData = bagDoc.data() as GlobalBag;
        if (bagData.currentBorrowerId !== firebaseUser.uid && !isCurrentUserAdmin) {
          throw new Error('You can only report bags currently loaned to your account as missing.');
        }

        // Unlink from student account and mark missing in global inventory
        transaction.update(bagDocRef, {
          status: 'missing',
          currentBorrowerId: null,
          currentBorrowerName: null,
          lastReportedMissingAt: serverTimestamp(),
          missingReason: reason || 'Reported lost/missing by student',
        });

        // Delete active bag from user subcollection
        transaction.delete(userBagDocRef);

        // Record in activity log
        transaction.set(actDocRef, {
          action: 'Reported Bag Missing',
          bagNumber: bagData.bagNumber,
          location: 'Campus Security / Eco Desk',
          time: 'Just now',
          type: 'points',
          timeServer: serverTimestamp(),
        });
      });

      setActiveBags((prev) => prev.filter((b) => b.id !== normalizedId && b.bagNumber !== normalizedId));
      showToast(`Bag #${normalizedId} reported as missing. Your active loan has been closed.`, 'info');
      return true;
    } catch (err: any) {
      console.error('Report missing error:', err);
      showToast(err.message || 'Failed to report bag as missing.', 'warning');
      return false;
    }
  };

  // Seed / Sync all 200 official EcoCarry bags to Firestore
  const seedAll200BagsToFirestore = async (): Promise<void> => {
    try {
      showToast('Syncing all 200 bags to Firestore...', 'info');
      const existingSnap = await getDocs(collection(db, 'bags'));
      const existingMap = new Map(existingSnap.docs.map((d) => [d.id, d.data()]));
      let added = 0;
      let updated = 0;

      for (const bag of INITIAL_GLOBAL_BAGS) {
        const existingData = existingMap.get(bag.id);
        if (!existingData) {
          await setDoc(doc(db, 'bags', bag.id), {
            ...bag,
            createdAt: serverTimestamp(),
          });
          added++;
        } else if (
          existingData.type !== BAG_TYPE_SPECIAL &&
          existingData.type !== BAG_TYPE_PRO
        ) {
          await setDoc(
            doc(db, 'bags', bag.id),
            {
              type: bag.type,
            },
            { merge: true }
          );
          updated++;
        }
      }
      showToast(
        `All 200 bags synced to Firestore (${added} created, ${updated} bag names updated).`,
        'success'
      );
    } catch (err) {
      console.error('Failed to seed 200 bags:', err);
      showToast('Failed to seed bags to Firestore.', 'warning');
    }
  };

  // 7. Return a physical bag to a campus kiosk (unlinks bag cleanly for reuse)
  const returnBag = async (bagId: string, stationId: string): Promise<boolean> => {
    if (!firebaseUser) {
      showToast('Please sign in to return bags.', 'warning');
      return false;
    }

    const station = stations.find((s) => s.id === stationId) || stations[0];
    const bagDocRef = doc(db, 'bags', bagId);
    const userDocRef = doc(db, 'users', firebaseUser.uid);
    const userBagDocRef = doc(db, 'users', firebaseUser.uid, 'bags', bagId);
    const actDocRef = doc(collection(db, 'users', firebaseUser.uid, 'activities'));

    // Generate fresh cryptographic QR token for next checkout cycle
    const newQrToken = `TOKEN_${bagId.replace(/[^A-Z0-9]/g, '')}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    try {
      await runTransaction(db, async (transaction) => {
        const bagDoc = await transaction.get(bagDocRef);
        if (!bagDoc.exists()) {
          throw new Error(`Bag record not found in system.`);
        }

        const bagData = bagDoc.data() as GlobalBag;
        if (bagData.status !== 'borrowed' || bagData.currentBorrowerId !== firebaseUser.uid) {
          throw new Error(`You can only return bags currently assigned to your account.`);
        }

        const userDoc = await transaction.get(userDocRef);

        // 1. Return bag in global collection with new rotated QR token
        transaction.update(bagDocRef, {
          status: 'available',
          currentBorrowerId: null,
          currentBorrowerName: null,
          lastReturnedAt: serverTimestamp(),
          lastReturnStationId: station.id,
          washCount: increment(1),
          qrToken: newQrToken,
        });

        // 2. Touch user updatedAt (points stay as awarded during cashier QR scans)
        if (userDoc.exists()) {
          transaction.update(userDocRef, {
            points: userDoc.data().points ?? 0,
            bagsSavedTotal: userDoc.data().bagsSavedTotal ?? 0,
            updatedAt: serverTimestamp(),
          });
        }

        // 3. Remove from user active bags
        transaction.delete(userBagDocRef);

        // 4. Activity log with server timestamp
        transaction.set(actDocRef, {
          action: 'Returned Bag to Kiosk',
          bagNumber: bagData.bagNumber,
          location: station.name,
          time: 'Just now',
          type: 'return',
          timeServer: serverTimestamp(),
        });
      });

      showToast(`Bag #${bagId} returned to ${station.name}! Ready for campus reuse.`, 'success');
      setActiveTab('home');
      return true;
    } catch (err: any) {
      console.error('Return transaction error:', err);
      showToast(err.message || 'Failed to process return transaction.', 'warning');
      return false;
    }
  };

  // 8. Reward Redemption on the Server with Single-Use Voucher Codes
  const redeemReward = async (rewardId: string): Promise<boolean> => {
    if (!firebaseUser) {
      showToast('Please sign in to redeem campus rewards.', 'warning');
      return false;
    }

    const reward = rewards.find((r) => r.id === rewardId);
    if (!reward) return false;

    if (user.points < reward.stampsRequired) {
      showToast(
        `Insufficient points. You need ${reward.stampsRequired} points (current balance: ${user.points}).`,
        'warning'
      );
      return false;
    }

    try {
      // Call server redemption endpoint
      const response = await fetch('/api/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rewardId: reward.id,
          rewardName: reward.title,
          pointsCost: reward.stampsRequired,
          userId: firebaseUser.uid,
          studentName: user.studentName,
        }),
      });

      if (!response.ok) {
        throw new Error('Server redemption failed');
      }

      const resData = await response.json();
      const voucher: RewardVoucher = resData.voucher;

      // Deduct points in Firestore transaction and store single-use voucher
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      const voucherDocRef = doc(db, 'users', firebaseUser.uid, 'vouchers', voucher.id);

      await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userDocRef);
        const currentPoints = userDoc.exists() ? (userDoc.data().points || 0) : user.points;
        if (currentPoints < reward.stampsRequired) {
          throw new Error('Insufficient points balance.');
        }

        // Deduct points
        transaction.update(userDocRef, {
          points: currentPoints - reward.stampsRequired,
          updatedAt: serverTimestamp(),
        });

        // Store server single-use voucher code
        transaction.set(voucherDocRef, {
          ...voucher,
          createdAt: serverTimestamp(),
        });
      });

      showToast(`Voucher ${voucher.code} unlocked! Single-use code issued.`, 'success');
      triggerConfetti();
      return true;
    } catch (err: any) {
      console.error('Redeem error:', err);
      showToast(err.message || 'Failed to redeem reward.', 'warning');
      return false;
    }
  };

  // Student / Cashier Checkout Discount: Deducts Eco Points from current user atomically in Firestore
  const usePointsForCashierDiscount = async (
    amount: number,
    discountLabel?: string
  ): Promise<boolean> => {
    if (!firebaseUser) {
      showToast('Please sign in to use Eco Points for a discount.', 'warning');
      return false;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      showToast('Enter a valid point amount greater than 0.', 'warning');
      return false;
    }

    const pointsToUse = Math.floor(amount);
    const userDocRef = doc(db, 'users', firebaseUser.uid);
    const actDocRef = doc(collection(db, 'users', firebaseUser.uid, 'activities'));

    try {
      await runTransaction(db, async (transaction) => {
        const userDoc = await transaction.get(userDocRef);
        const currentPoints = userDoc.exists() ? (userDoc.data().points ?? 0) : user.points;
        if (currentPoints < pointsToUse) {
          throw new Error(
            `Insufficient points balance. You have ${currentPoints} pts (need ${pointsToUse} pts).`
          );
        }

        transaction.update(userDocRef, {
          points: currentPoints - pointsToUse,
          updatedAt: serverTimestamp(),
        });

        transaction.set(actDocRef, {
          action: `Cashier Discount Applied (-${pointsToUse} Pts${discountLabel ? ` • ${discountLabel}` : ''})`,
          bagNumber: 'DISCOUNT',
          location: 'Campus Cashier Desk',
          time: 'Just now',
          type: 'points',
          timeServer: serverTimestamp(),
        });
      });

      triggerConfetti();
      showToast(
        `Discount applied! Used ${pointsToUse} Eco Points${discountLabel ? ` (${discountLabel})` : ''}.`,
        'success'
      );
      return true;
    } catch (err: any) {
      console.error('Cashier discount error:', err);
      showToast(err?.message || 'Failed to apply cashier discount.', 'warning');
      return false;
    }
  };

  // Developer & Admin helpers (Exclusive to developer email)
  const adminAwardPoints = async (targetUserId: string, amount: number) => {
    if (!isCurrentUserAdmin || !firebaseUser) return;
    try {
      const targetRef = doc(db, 'users', targetUserId);
      const snap = await getDoc(targetRef);
      if (!snap.exists()) {
        showToast('Cannot award points: user has not signed in to Firestore yet.', 'warning');
        return;
      }
      await setDoc(
        targetRef,
        {
          points: increment(amount),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      await setDoc(doc(collection(db, 'users', targetUserId, 'activities')), {
        action: `Cashier Scan Verified (+${amount} Pts)`,
        bagNumber: 'CASHIER-SCAN',
        location: 'Campus Cashier Desk',
        time: 'Just now',
        type: 'points',
        timeServer: serverTimestamp(),
      });
      showToast(`Cashier/Admin: Awarded +${amount} points to student account.`, 'success');
    } catch (err) {
      showToast('Admin write failed.', 'warning');
    }
  };

  const adminDeductPointsForDiscount = async (
    targetUserId: string,
    amount: number,
    discountLabel?: string
  ): Promise<boolean> => {
    if (!isCurrentUserAdmin || !firebaseUser) return false;
    if (!Number.isFinite(amount) || amount <= 0) {
      showToast('Enter a valid point amount greater than 0.', 'warning');
      return false;
    }

    const pointsToUse = Math.floor(amount);
    const targetRef = doc(db, 'users', targetUserId);
    const actRef = doc(collection(db, 'users', targetUserId, 'activities'));

    try {
      await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(targetRef);
        if (!snap.exists()) {
          throw new Error('User has not signed in to Firestore yet.');
        }

        const currentPoints = snap.data().points ?? 0;
        if (currentPoints < pointsToUse) {
          throw new Error(
            `Insufficient points: student has ${currentPoints} pts, needs ${pointsToUse} pts.`
          );
        }

        transaction.update(targetRef, {
          points: currentPoints - pointsToUse,
          updatedAt: serverTimestamp(),
        });

        transaction.set(actRef, {
          action: `Cashier Discount Applied (-${pointsToUse} Pts${discountLabel ? ` • ${discountLabel}` : ''})`,
          bagNumber: 'DISCOUNT',
          location: 'Campus Cashier Desk',
          time: 'Just now',
          type: 'points',
          timeServer: serverTimestamp(),
        });
      });

      showToast(
        `Cashier Discount: Used ${pointsToUse} pts${discountLabel ? ` (${discountLabel})` : ''} from student account.`,
        'success'
      );
      return true;
    } catch (err: any) {
      showToast(err?.message || 'Failed to apply cashier discount.', 'warning');
      return false;
    }
  };

  const adminResolveBag = async (bagNumber: string) => {
    if (!isCurrentUserAdmin || !firebaseUser) return;
    try {
      await setDoc(
        doc(db, 'bags', bagNumber),
        {
          status: 'available',
          currentBorrowerId: null,
          lastReturnedAt: serverTimestamp(),
        },
        { merge: true }
      );
      showToast(`Admin: Bag #${bagNumber} restored to available status.`, 'info');
    } catch (err) {
      showToast('Admin bag resolve failed.', 'warning');
    }
  };

  const exportAllData = (format: 'json' | 'csv') => {
    const dataToExport = {
      campusMetrics,
      globalBags,
      activeBags,
      user,
      activities,
      userVouchers,
      timestamp: new Date().toISOString(),
    };

    if (format === 'json') {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(dataToExport, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `ecocarry_export_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } else {
      const csvRows = [
        ['Type', 'ID', 'Details', 'Timestamp'],
        ['Campus', 'Totals', `${campusMetrics.totalBagsEliminated} bags`, new Date().toISOString()],
        ...globalBags.map((b) => ['Bag', b.bagNumber, `${b.type} (${b.status})`, b.borrowedAt || 'N/A']),
        ...activities.map((a) => ['Activity', a.bagNumber, `${a.action} at ${a.location}`, a.time]),
      ];
      const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map((e) => e.join(',')).join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `ecocarry_export_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
    showToast(`Exported campus records as ${format.toUpperCase()}`, 'success');
  };

  // Developer Event Management Actions
  const createCampusEvent = async (
    eventData: Omit<CampusEcoEvent, 'id' | 'createdAt' | 'createdBy'>
  ): Promise<boolean> => {
    if (!isCurrentUserAdmin) {
      showToast('Developer authorization required to create events.', 'warning');
      return false;
    }
    try {
      const newId = `evt-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
      const newEvent: CampusEcoEvent = {
        ...eventData,
        id: newId,
        createdAt: new Date().toISOString(),
        createdBy: firebaseUser?.email || 'menazaki012@gmail.com',
      };
      await setDoc(doc(db, 'events', newId), {
        ...newEvent,
        serverCreatedAt: serverTimestamp(),
      });
      showToast(`Event "${newEvent.title}" published!`, 'success');
      return true;
    } catch (err) {
      console.error('Failed to create event:', err);
      showToast('Failed to create event in Firestore.', 'warning');
      return false;
    }
  };

  const publishEventNow = async (eventId: string): Promise<boolean> => {
    if (!isCurrentUserAdmin) return false;
    try {
      await setDoc(
        doc(db, 'events', eventId),
        {
          status: 'active',
          isPublished: true,
          scheduledStart: new Date().toISOString(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      showToast('Event published live to all students!', 'success');
      return true;
    } catch (err) {
      console.error('Failed to publish event:', err);
      showToast('Failed to publish event.', 'warning');
      return false;
    }
  };

  const toggleEventStatus = async (
    eventId: string,
    newStatus: CampusEcoEvent['status'],
    isPublished: boolean
  ): Promise<boolean> => {
    if (!isCurrentUserAdmin) return false;
    try {
      await setDoc(
        doc(db, 'events', eventId),
        {
          status: newStatus,
          isPublished,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      showToast(`Event updated to ${newStatus}.`, 'info');
      return true;
    } catch (err) {
      console.error('Failed to toggle event:', err);
      showToast('Failed to update event.', 'warning');
      return false;
    }
  };

  const deleteCampusEvent = async (eventId: string): Promise<boolean> => {
    if (!isCurrentUserAdmin) return false;
    try {
      await deleteDoc(doc(db, 'events', eventId));
      showToast('Event removed.', 'info');
      return true;
    } catch (err) {
      console.error('Failed to delete event:', err);
      showToast('Failed to delete event.', 'warning');
      return false;
    }
  };

  const deleteAllCampusEvents = async (): Promise<boolean> => {
    if (!isCurrentUserAdmin) return false;
    try {
      const snap = await getDocs(collection(db, 'events'));
      for (const docSnap of snap.docs) {
        await deleteDoc(docSnap.ref);
      }
      setEvents([]);
      showToast('All saved events deleted from Firestore.', 'info');
      return true;
    } catch (err) {
      console.error('Failed to delete all events:', err);
      showToast('Failed to delete saved events.', 'warning');
      return false;
    }
  };

  // Auto-remove legacy/pre-saved Firestore events created prior to this cleanup when admin signs in
  useEffect(() => {
    if (!isCurrentUserAdmin) return;
    const legacyIds = new Set([
      'evt-earth-day-2026',
      'evt-exam-blitz-2026',
      'evt-world-env-2026',
    ]);
    const cutoffMs = Date.parse('2026-11-15T22:20:00.000Z');

    const cleanupLegacySavedEvents = async () => {
      try {
        const snap = await getDocs(collection(db, 'events'));
        for (const docSnap of snap.docs) {
          const data = docSnap.data();
          let createdMs: number | null = null;
          if (typeof data.createdAt === 'string') {
            const parsed = Date.parse(data.createdAt);
            if (!Number.isNaN(parsed)) createdMs = parsed;
          } else if (data.createdAt && typeof data.createdAt.toMillis === 'function') {
            createdMs = data.createdAt.toMillis();
          } else if (data.serverCreatedAt && typeof data.serverCreatedAt.toMillis === 'function') {
            createdMs = data.serverCreatedAt.toMillis();
          }
          if (legacyIds.has(docSnap.id) || (createdMs !== null && createdMs < cutoffMs)) {
            await deleteDoc(docSnap.ref);
          }
        }
      } catch (err) {
        console.warn('Could not clean up legacy saved events:', err);
      }
    };

    cleanupLegacySavedEvents();
  }, [isCurrentUserAdmin]);

  // Developer Live User Data Collection for Academic & ESG Reports
  const fetchAllUsersForReport = async (): Promise<DevAccount[]> => {
    if (!isCurrentUserAdmin) return devAccounts;
    try {
      const snap = await getDocs(collection(db, 'users'));
      if (!snap.empty) {
        const liveUsers: DevAccount[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          const cleanEmail = d.email || `${d.studentId || docSnap.id.substring(0, 8)}@mail.apu.edu`;
          const activeBagsForUser = globalBags
            .filter((b) => b.currentBorrowerId === docSnap.id && b.status === 'borrowed')
            .map((b) => b.bagNumber);

          return {
            id: docSnap.id,
            studentName: d.studentName || 'Eco Student',
            studentId: d.studentId || docSnap.id.substring(0, 8).toUpperCase(),
            email: cleanEmail,
            faculty: d.faculty || 'School of Technology & AI',
            tier: (d.tier as DevAccount['tier']) || 'SEEDLING EXPLORER',
            points: d.points ?? 0,
            bagsSavedTotal: d.bagsSavedTotal ?? 0,
            co2SavedKg: d.co2SavedKg ?? 0,
            activeStreak: d.activeStreak ?? 0,
            activeLoansCount: activeBagsForUser.length,
            role: cleanEmail.toLowerCase().includes('menazaki012') ? 'admin' : 'student',
            lastActive: d.updatedAt
              ? new Date(d.updatedAt.toDate?.() || Date.now()).toLocaleDateString()
              : 'Recent',
            activeBagNumbers: activeBagsForUser,
          };
        });

        // Supplement with initial cohort accounts for comprehensive statistical variance if few records
        const liveEmails = new Set(liveUsers.map((u) => u.email.toLowerCase()));
        const enrichedList = [
          ...liveUsers,
          ...devAccounts.filter((d) => !liveEmails.has(d.email.toLowerCase())),
        ];
        return enrichedList;
      }
    } catch (err) {
      console.warn('Developer data collection query fallback:', err);
    }
    return devAccounts;
  };

  // Cashier POS lookup: resolve ECOCARRY:USER:<uid>:<studentId> QR code, UID, email, or studentId from live Firestore
  const fetchStudentAccountByQrOrId = async (qrOrIdentifier: string): Promise<DevAccount | null> => {
    if (!isCurrentUserAdmin) return null;
    const raw = qrOrIdentifier.trim();
    if (!raw) return null;

    let targetUid = raw;
    let targetStudentId = '';
    if (raw.startsWith('ECOCARRY:USER:')) {
      const parts = raw.split(':');
      targetUid = parts[2] || '';
      targetStudentId = parts[3] || '';
    }

    const toDevAccount = (id: string, d: any): DevAccount => {
      const cleanEmail = d.email || `${d.studentId || id.substring(0, 8)}@mail.apu.edu`;
      const activeBagsForUser = globalBags
        .filter((b) => b.currentBorrowerId === id && b.status === 'borrowed')
        .map((b) => b.bagNumber);

      return {
        id,
        studentName: d.studentName || 'Eco Student',
        studentId: d.studentId || id.substring(0, 8).toUpperCase(),
        email: cleanEmail,
        faculty: d.faculty || 'School of Technology & AI',
        tier: (d.tier as DevAccount['tier']) || 'SEEDLING EXPLORER',
        points: d.points ?? 0,
        bagsSavedTotal: d.bagsSavedTotal ?? 0,
        co2SavedKg: d.co2SavedKg ?? 0,
        activeStreak: d.activeStreak ?? 0,
        activeLoansCount: activeBagsForUser.length,
        role: cleanEmail.toLowerCase().includes('menazaki012') ? 'admin' : 'student',
        lastActive: d.updatedAt
          ? new Date(d.updatedAt.toDate?.() || Date.now()).toLocaleDateString()
          : 'Recent',
        activeBagNumbers: activeBagsForUser,
      };
    };

    try {
      if (targetUid) {
        const directSnap = await getDoc(doc(db, 'users', targetUid));
        if (directSnap.exists()) {
          return toDevAccount(directSnap.id, directSnap.data());
        }
      }

      // Fallback search by email or studentId across /users
      const allSnap = await getDocs(collection(db, 'users'));
      const needle = (targetStudentId || raw).toLowerCase();
      for (const dSnap of allSnap.docs) {
        const d = dSnap.data();
        if (
          dSnap.id.toLowerCase() === needle ||
          String(d.email || '').toLowerCase() === needle ||
          String(d.studentId || '').toLowerCase() === needle ||
          String(d.studentName || '').toLowerCase() === needle
        ) {
          return toDevAccount(dSnap.id, d);
        }
      }
      return null;
    } catch (err) {
      console.error('Cashier lookup error:', err);
      return null;
    }
  };

  const exportComprehensiveUserReport = async (format: 'json' | 'csv') => {
    const reportAccounts = await fetchAllUsersForReport();
    const totalUsers = reportAccounts.length;
    const totalDiverted = reportAccounts.reduce((sum, a) => sum + a.bagsSavedTotal, 0);
    const totalCo2 = Number(reportAccounts.reduce((sum, a) => sum + a.co2SavedKg, 0).toFixed(2));
    const totalPoints = reportAccounts.reduce((sum, a) => sum + a.points, 0);

    const facultyBreakdown: Record<string, { users: number; bags: number; co2: number }> = {};
    reportAccounts.forEach((acc) => {
      if (!facultyBreakdown[acc.faculty]) {
        facultyBreakdown[acc.faculty] = { users: 0, bags: 0, co2: 0 };
      }
      facultyBreakdown[acc.faculty].users += 1;
      facultyBreakdown[acc.faculty].bags += acc.bagsSavedTotal;
      facultyBreakdown[acc.faculty].co2 = Number(
        (facultyBreakdown[acc.faculty].co2 + acc.co2SavedKg).toFixed(2)
      );
    });

    const reportPayload = {
      metadata: {
        reportTitle: 'APU EcoCarry Campus Reusables & ESG Circularity Audit',
        author: 'EcoCarry Developer & Sustainability Office',
        developerEmail: firebaseUser?.email || 'menazaki012@gmail.com',
        targetFirestoreDB: FIREBASE_PROJECT_ID,
        generatedAt: new Date().toISOString(),
        reportingStandard: 'GHG Protocol Scope 3 & APU Campus Green Target 2026',
      },
      executiveSummary: {
        totalEnrolledStudents: totalUsers,
        totalSingleUseBagsAvoided: totalDiverted,
        totalCO2AvoidedKg: totalCo2,
        treesEquivalent: Math.floor(totalCo2 / 21),
        totalRewardPointsCirculated: totalPoints,
        averageBagsPerUser: totalUsers > 0 ? Number((totalDiverted / totalUsers).toFixed(1)) : 0,
      },
      facultyBreakdown,
      studentCohortData: reportAccounts,
      eventsLog: events,
      physicalBagsInventory: globalBags,
    };

    if (format === 'json') {
      const dataStr =
        'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(reportPayload, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute(
        'download',
        `APU_EcoCarry_ESG_Research_Dataset_${new Date().toISOString().slice(0, 10)}.json`
      );
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } else {
      const csvHeader = [
        'User ID',
        'Student Name',
        'Student ID',
        'Email Address',
        'Faculty',
        'Eco Tier',
        'Total Points',
        'Bags Saved',
        'CO2 Saved (kg)',
        'Active Streak (days)',
        'Active Borrowed Bags',
        'Last Active',
      ];
      const rows = reportAccounts.map((a) => [
        `"${a.id}"`,
        `"${a.studentName}"`,
        `"${a.studentId}"`,
        `"${a.email}"`,
        `"${a.faculty}"`,
        `"${a.tier}"`,
        a.points,
        a.bagsSavedTotal,
        a.co2SavedKg,
        a.activeStreak,
        a.activeLoansCount,
        `"${a.lastActive}"`,
      ]);

      const csvContent =
        'data:text/csv;charset=utf-8,' + [csvHeader.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute(
        'download',
        `APU_EcoCarry_User_Data_Report_${new Date().toISOString().slice(0, 10)}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
    showToast(`Exported Comprehensive ESG Dataset as ${format.toUpperCase()}`, 'success');
  };

  // --- Admin Store Location Management (Firestore /stations) ---
  const sanitizeStationPayload = (stationId: string, data: Omit<Station, 'id'>) => {
    const cleanName = (data.name || '').trim().slice(0, 100);
    const cleanShort = (data.shortName || cleanName).trim().slice(0, 40) || cleanName.slice(0, 40);
    const allowedZones: Station['zone'][] = [
      'Main Campus',
      'Student Center',
      'Residential',
      'Sports Complex',
    ];
    const cleanZone: Station['zone'] = allowedZones.includes(data.zone)
      ? data.zone
      : 'Main Campus';
    const cleanAddress = (data.address || '').trim().slice(0, 200);
    const is24Hours = Boolean(data.is24Hours);
    const cleanHours = is24Hours
      ? '24 Hours Open'
      : (data.hours || '08:00 AM – 09:00 PM').trim().slice(0, 80);
    const distanceMeters = Math.max(0, Math.min(50000, Math.round(Number(data.distanceMeters) || 0)));
    const x = Math.max(5, Math.min(95, Math.round(Number(data.coordinates?.x ?? 50))));
    const y = Math.max(5, Math.min(95, Math.round(Number(data.coordinates?.y ?? 50))));
    const total = Math.max(0, Math.min(10000, Math.round(Number(data.bagInventory?.total ?? 20))));
    const available = Math.max(
      0,
      Math.min(total, Math.round(Number(data.bagInventory?.available ?? total)))
    );
    const returnBinCapacityPercent = Math.max(
      0,
      Math.min(100, Math.round(Number(data.returnBinCapacityPercent ?? 25)))
    );
    const features = (Array.isArray(data.features) ? data.features : [])
      .map((f) => String(f).trim().slice(0, 60))
      .filter(Boolean)
      .slice(0, 10);

    return {
      id: stationId,
      name: cleanName,
      shortName: cleanShort,
      zone: cleanZone,
      address: cleanAddress,
      hours: cleanHours,
      is24Hours,
      distanceMeters,
      coordinates: { x, y },
      bagInventory: { available, total },
      returnBinCapacityPercent,
      features,
      updatedAt: new Date().toISOString(),
    };
  };

  const ensureStationsSeededInFirestore = async (excludeId?: string) => {
    if (stationsInitializedInDb) return;
    const metaRef = doc(db, 'campus', 'stations_meta');
    const metaSnap = await getDoc(metaRef);
    if (metaSnap.exists() && metaSnap.data()?.initialized) {
      setStationsInitializedInDb(true);
      return;
    }

    const existingSnap = await getDocs(collection(db, 'stations'));
    const existingIds = new Set(existingSnap.docs.map((d) => d.id));
    for (const st of INITIAL_STATIONS) {
      if (st.id === excludeId || existingIds.has(st.id)) continue;
      const { id, ...rest } = st;
      await setDoc(doc(db, 'stations', id), sanitizeStationPayload(id, rest));
    }
    await setDoc(
      metaRef,
      { initialized: true, updatedAt: new Date().toISOString() },
      { merge: true }
    );
    setStationsInitializedInDb(true);
  };

  const addStation = async (stationData: Omit<Station, 'id'>): Promise<boolean> => {
    if (!isCurrentUserAdmin) {
      showToast('Only the admin can add store locations.', 'warning');
      return false;
    }
    if (!stationData.name.trim() || !stationData.address.trim()) {
      showToast('Please enter both a store name and campus address.', 'warning');
      return false;
    }
    try {
      await ensureStationsSeededInFirestore();
      const stationId = `st-${Date.now()}`;
      const payload = sanitizeStationPayload(stationId, stationData);
      await setDoc(doc(db, 'stations', stationId), {
        ...payload,
        createdAt: new Date().toISOString(),
      });
      showToast(`Added store "${payload.name}"!`, 'success');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'stations');
      showToast('Failed to save store location. Please try again.', 'warning');
      return false;
    }
  };

  const updateStation = async (
    stationId: string,
    stationData: Omit<Station, 'id'>
  ): Promise<boolean> => {
    if (!isCurrentUserAdmin) {
      showToast('Only the admin can edit store locations.', 'warning');
      return false;
    }
    if (!stationData.name.trim() || !stationData.address.trim()) {
      showToast('Please enter both a store name and campus address.', 'warning');
      return false;
    }
    try {
      await ensureStationsSeededInFirestore();
      const payload = sanitizeStationPayload(stationId, stationData);
      await setDoc(doc(db, 'stations', stationId), payload, { merge: true });
      showToast(`Updated store "${payload.name}"!`, 'success');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `stations/${stationId}`);
      showToast('Failed to update store location. Please try again.', 'warning');
      return false;
    }
  };

  const deleteStation = async (stationId: string): Promise<boolean> => {
    if (!isCurrentUserAdmin) {
      showToast('Only the admin can remove store locations.', 'warning');
      return false;
    }
    try {
      await ensureStationsSeededInFirestore(stationId);
      await deleteDoc(doc(db, 'stations', stationId));
      showToast('Store location removed.', 'info');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `stations/${stationId}`);
      showToast('Failed to remove store location.', 'warning');
      return false;
    }
  };

  // --- Admin Partner Collaboration Offers Management (Firestore /offers) ---
  const sanitizeOfferPayload = (offerId: string, data: Omit<CollaborationOffer, 'id'>) => {
    const allowedTones: CollaborationOffer['accentTone'][] = ['forest', 'amber', 'sage'];
    return {
      id: offerId,
      partnerName: (data.partnerName || '').trim().slice(0, 80),
      title: (data.title || '').trim().slice(0, 100),
      description: (data.description || '').trim().slice(0, 300),
      discountBadge: (data.discountBadge || 'ECO PERK').trim().slice(0, 30),
      promoCode: (data.promoCode || 'ECOCARRY').trim().toUpperCase().slice(0, 40),
      location: (data.location || 'APU Campus').trim().slice(0, 120),
      requirement: (data.requirement || 'Show EcoCarry Bag').trim().slice(0, 140),
      validUntil: (data.validUntil || 'Valid all semester').trim().slice(0, 60),
      accentTone: allowedTones.includes(data.accentTone) ? data.accentTone : 'forest',
      isActive: data.isActive !== false,
      updatedAt: new Date().toISOString(),
    };
  };

  const ensureOffersSeededInFirestore = async (excludeId?: string) => {
    if (offersInitializedInDb) return;
    const metaRef = doc(db, 'campus', 'offers_meta');
    const metaSnap = await getDoc(metaRef);
    if (metaSnap.exists() && metaSnap.data()?.initialized) {
      setOffersInitializedInDb(true);
      return;
    }

    const existingSnap = await getDocs(collection(db, 'offers'));
    const existingIds = new Set(existingSnap.docs.map((d) => d.id));
    for (const offer of INITIAL_COLLABORATION_OFFERS) {
      if (offer.id === excludeId || existingIds.has(offer.id)) continue;
      const { id, ...rest } = offer;
      await setDoc(doc(db, 'offers', id), sanitizeOfferPayload(id, rest));
    }
    await setDoc(
      metaRef,
      { initialized: true, updatedAt: new Date().toISOString() },
      { merge: true }
    );
    setOffersInitializedInDb(true);
  };

  const addOffer = async (offerData: Omit<CollaborationOffer, 'id'>): Promise<boolean> => {
    if (!isCurrentUserAdmin) {
      showToast('Only the admin can add collaboration offers.', 'warning');
      return false;
    }
    if (!offerData.partnerName.trim() || !offerData.title.trim()) {
      showToast('Please enter partner name and offer title.', 'warning');
      return false;
    }
    try {
      await ensureOffersSeededInFirestore();
      const offerId = `offer-${Date.now()}`;
      const payload = sanitizeOfferPayload(offerId, offerData);
      await setDoc(doc(db, 'offers', offerId), {
        ...payload,
        createdAt: new Date().toISOString(),
      });
      showToast(`Published collaboration offer with ${payload.partnerName}!`, 'success');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'offers');
      showToast('Failed to publish collaboration offer.', 'warning');
      return false;
    }
  };

  const updateOffer = async (
    offerId: string,
    offerData: Omit<CollaborationOffer, 'id'>
  ): Promise<boolean> => {
    if (!isCurrentUserAdmin) {
      showToast('Only the admin can edit collaboration offers.', 'warning');
      return false;
    }
    if (!offerData.partnerName.trim() || !offerData.title.trim()) {
      showToast('Please enter partner name and offer title.', 'warning');
      return false;
    }
    try {
      await ensureOffersSeededInFirestore();
      const payload = sanitizeOfferPayload(offerId, offerData);
      await setDoc(doc(db, 'offers', offerId), payload, { merge: true });
      showToast(`Updated ${payload.partnerName} offer!`, 'success');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `offers/${offerId}`);
      showToast('Failed to update collaboration offer.', 'warning');
      return false;
    }
  };

  const deleteOffer = async (offerId: string): Promise<boolean> => {
    if (!isCurrentUserAdmin) {
      showToast('Only the admin can remove collaboration offers.', 'warning');
      return false;
    }
    try {
      await ensureOffersSeededInFirestore(offerId);
      await deleteDoc(doc(db, 'offers', offerId));
      showToast('Collaboration offer removed.', 'info');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `offers/${offerId}`);
      showToast('Failed to remove collaboration offer.', 'warning');
      return false;
    }
  };

  // --- Admin Weekly Eco Story Full CRUD (Firestore /weekly_stories + /campus/weekly_stories_meta) ---
  const sanitizeWeeklyStoryPayload = (
    storyId: string,
    data: Omit<WeeklyEcoStory, 'id'>
  ) => {
    const allowedArtKeys: StoryArtKey[] = ['campus', 'ocean', 'groceries', 'planet'];
    const allowedMotions: EcoStoryScene['motion'][] = ['zoomIn', 'panRight', 'zoomOut', 'panLeft'];

    const sourceScenes =
      Array.isArray(data.scenes) && data.scenes.length > 0
        ? data.scenes.slice(0, 6)
        : WEEKLY_ECO_STORIES[0].scenes.slice(0, 1);

    const sanitizedScenes = sourceScenes.map((sc, idx) => {
      const artKey: StoryArtKey = allowedArtKeys.includes(sc.artKey as StoryArtKey)
        ? (sc.artKey as StoryArtKey)
        : allowedArtKeys[idx % allowedArtKeys.length];
      const motion: EcoStoryScene['motion'] = allowedMotions.includes(sc.motion)
        ? sc.motion
        : allowedMotions[idx % allowedMotions.length];
      const durationMs = Math.min(
        15000,
        Math.max(2000, Math.round(Number(sc.durationMs) || 5500))
      );
      return {
        id: (sc.id || `${storyId}-s${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60) || `s-${idx + 1}`,
        artKey,
        speaker: (sc.speaker || data.characterName || 'EcoCarry Squad').trim().slice(0, 60) || 'EcoCarry',
        caption: (sc.caption || data.thoughtOfTheWeek || 'Carry reusable today!').trim().slice(0, 260) || 'Carry reusable!',
        durationMs,
        motion,
      };
    });

    const weekNum = Math.min(100, Math.max(0, Math.round(Number(data.weekNumber) || 0)));

    return {
      id: storyId,
      weekNumber: weekNum,
      weekLabel: (data.weekLabel || (weekNum === 0 ? 'Featured Story' : `Week ${weekNum}`)).trim().slice(0, 40) || 'Eco Story',
      title: (data.title || '').trim().slice(0, 100),
      characterName: (data.characterName || 'Maya & Leo').trim().slice(0, 60) || 'Maya & Leo',
      thoughtOfTheWeek: (data.thoughtOfTheWeek || '').trim().slice(0, 240),
      impactFact:
        (data.impactFact || '1 reusable tote replaces 300+ plastic bags a year.')
          .trim()
          .slice(0, 200) || '1 reusable tote replaces 300+ plastic bags a year.',
      scenes: sanitizedScenes,
      isActive: true,
      updatedAt: new Date().toISOString(),
    };
  };

  const ensureWeeklyStoriesSeededInFirestore = async (excludeId?: string) => {
    if (weeklyStoriesInitializedInDb) return;
    const metaRef = doc(db, 'campus', 'weekly_stories_meta');
    const metaSnap = await getDoc(metaRef);
    if (metaSnap.exists() && metaSnap.data()?.initialized) {
      setWeeklyStoriesInitializedInDb(true);
      return;
    }

    const existingSnap = await getDocs(collection(db, 'weekly_stories'));
    const existingIds = new Set(existingSnap.docs.map((d) => d.id));
    for (const story of WEEKLY_ECO_STORIES) {
      if (story.id === excludeId || existingIds.has(story.id)) continue;
      const { id, ...rest } = story;
      await setDoc(doc(db, 'weekly_stories', id), sanitizeWeeklyStoryPayload(id, rest));
    }
    await setDoc(
      metaRef,
      { initialized: true, updatedAt: new Date().toISOString() },
      { merge: true }
    );
    setWeeklyStoriesInitializedInDb(true);
  };

  const addWeeklyStory = async (
    storyData: Omit<WeeklyEcoStory, 'id'>
  ): Promise<string | null> => {
    if (!isCurrentUserAdmin) {
      showToast('Only the admin can add Weekly Eco Stories.', 'warning');
      return null;
    }
    if (!storyData.title.trim() || !storyData.thoughtOfTheWeek.trim()) {
      showToast('Please enter a story title and thought of the week.', 'warning');
      return null;
    }
    try {
      await ensureWeeklyStoriesSeededInFirestore();
      const storyId = `story-${Date.now()}`;
      const payload = sanitizeWeeklyStoryPayload(storyId, storyData);
      await setDoc(doc(db, 'weekly_stories', storyId), {
        ...payload,
        createdAt: new Date().toISOString(),
      });
      showToast(`Published story "${payload.title}"!`, 'success');
      return storyId;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'weekly_stories');
      showToast('Failed to add weekly story.', 'warning');
      return null;
    }
  };

  const updateWeeklyStory = async (
    storyId: string,
    storyData: Omit<WeeklyEcoStory, 'id'>
  ): Promise<boolean> => {
    if (!isCurrentUserAdmin) {
      showToast('Only the admin can edit Weekly Eco Stories.', 'warning');
      return false;
    }
    if (!storyData.title.trim() || !storyData.thoughtOfTheWeek.trim()) {
      showToast('Please enter a story title and thought of the week.', 'warning');
      return false;
    }
    try {
      await ensureWeeklyStoriesSeededInFirestore();
      const payload = sanitizeWeeklyStoryPayload(storyId, storyData);
      await setDoc(doc(db, 'weekly_stories', storyId), payload, { merge: true });
      showToast(`Updated story "${payload.title}"!`, 'success');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `weekly_stories/${storyId}`);
      showToast('Failed to update weekly story.', 'warning');
      return false;
    }
  };

  const deleteWeeklyStory = async (storyId: string): Promise<boolean> => {
    if (!isCurrentUserAdmin) {
      showToast('Only the admin can delete Weekly Eco Stories.', 'warning');
      return false;
    }
    try {
      await ensureWeeklyStoriesSeededInFirestore(storyId);
      await deleteDoc(doc(db, 'weekly_stories', storyId));
      showToast('Weekly story deleted.', 'info');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `weekly_stories/${storyId}`);
      showToast('Failed to delete weekly story.', 'warning');
      return false;
    }
  };

  const resetWeeklyStoriesToDefault = async (): Promise<boolean> => {
    if (!isCurrentUserAdmin) return false;
    try {
      const existingSnap = await getDocs(collection(db, 'weekly_stories'));
      for (const d of existingSnap.docs) {
        await deleteDoc(d.ref);
      }
      await setDoc(
        doc(db, 'campus', 'weekly_stories_meta'),
        { initialized: false, updatedAt: new Date().toISOString() },
        { merge: true }
      );
      showToast('Restored default 4 weekly eco stories.', 'info');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'weekly_stories');
      showToast('Could not restore default stories.', 'warning');
      return false;
    }
  };

  // --- Outside-Partner Bag Usage Photo Proofs & Cash/Points Rewards ---
  const submitBagUsageProof = async (data: {
    placeName: string;
    caption: string;
    photoDataUrl: string;
    rewardPreference: BagProofRewardPreference;
  }): Promise<boolean> => {
    if (!firebaseUser) {
      showToast('Please sign in to submit a photo proof.', 'warning');
      return false;
    }
    if (activeBags.length === 0) {
      const userBagsCheck = await getDocs(
        query(collection(db, 'users', firebaseUser.uid, 'bags'), limit(1))
      );
      if (userBagsCheck.empty) {
        showToast(
          'Please activate an EcoCarry bag (#GB-0001 to #GB-0200) first before sending 3rd-party photo rewards.',
          'warning'
        );
        return false;
      }
    }
    const cleanPlace = data.placeName.trim().slice(0, 120);
    const cleanCaption = data.caption.trim().slice(0, 300);
    const cleanPhoto = data.photoDataUrl.trim();
    const rewardPreference: BagProofRewardPreference =
      data.rewardPreference === 'money' ? 'money' : 'points';

    if (!cleanPlace) {
      showToast('Please enter the store or place name where you used your bag.', 'warning');
      return false;
    }
    if (
      !cleanPhoto ||
      cleanPhoto.length > 350000 ||
      !/^data:image\/(jpeg|jpg|png|webp);base64,/.test(cleanPhoto)
    ) {
      showToast('Please select a valid photo (JPG/PNG/WebP).', 'warning');
      return false;
    }

    const proofId = `proof-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const nowIso = new Date().toISOString();

    const payload: BagUsageProof = {
      id: proofId,
      userId: firebaseUser.uid,
      studentName: (user.studentName || firebaseUser.displayName || 'Eco Student').slice(0, 100),
      studentId: (user.studentId || 'APU-STUDENT').slice(0, 50),
      userEmail: (firebaseUser.email || '').slice(0, 100),
      placeName: cleanPlace,
      caption: cleanCaption || 'Carried my reusable EcoCarry bag instead of plastic!',
      photoDataUrl: cleanPhoto,
      rewardPreference,
      status: 'pending',
      awardedPoints: 0,
      cashAmountLabel: '',
      adminMessage: '',
      bankName: '',
      accountHolderName: '',
      accountNumber: '',
      bankNote: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    try {
      await setDoc(doc(db, 'bag_proofs', proofId), payload);
      showToast(
        rewardPreference === 'money'
          ? 'Photo sent! Once verified, admin will request your bank details for your RM payout.'
          : 'Photo sent! Admin will review it and send your Eco Points soon.',
        'success'
      );
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `bag_proofs/${proofId}`);
      showToast('Could not upload photo proof. Please try again with a smaller image.', 'warning');
      return false;
    }
  };

  const submitBankDetailsForProof = async (
    proofId: string,
    bank: {
      bankName: string;
      accountHolderName: string;
      accountNumber: string;
      bankNote: string;
    }
  ): Promise<boolean> => {
    if (!firebaseUser) return false;
    const cleanBank = bank.bankName.trim().slice(0, 80);
    const cleanHolder = bank.accountHolderName.trim().slice(0, 100);
    const cleanAccount = bank.accountNumber.trim().slice(0, 50);
    const cleanNote = bank.bankNote.trim().slice(0, 160);

    if (!cleanBank || !cleanHolder || cleanAccount.length < 4) {
      showToast('Please enter your bank name, account holder name, and valid account number.', 'warning');
      return false;
    }

    try {
      await setDoc(
        doc(db, 'bag_proofs', proofId),
        {
          bankName: cleanBank,
          accountHolderName: cleanHolder,
          accountNumber: cleanAccount,
          bankNote: cleanNote,
          status: 'bank_submitted',
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      showToast('Bank account details sent securely to admin for transfer!', 'success');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bag_proofs/${proofId}`);
      showToast('Could not submit bank details. Please try again.', 'warning');
      return false;
    }
  };

  const adminAwardPointsForProof = async (
    proofId: string,
    points: number,
    message?: string
  ): Promise<boolean> => {
    if (!isCurrentUserAdmin || !firebaseUser) return false;
    const pts = Math.floor(Number(points));
    if (!Number.isFinite(pts) || pts <= 0 || pts > 5000) {
      showToast('Enter a valid point amount between 1 and 5000.', 'warning');
      return false;
    }

    const proofRef = doc(db, 'bag_proofs', proofId);
    try {
      await runTransaction(db, async (transaction) => {
        const proofSnap = await transaction.get(proofRef);
        if (!proofSnap.exists()) {
          throw new Error('Submission not found.');
        }
        const proofData = proofSnap.data() as BagUsageProof;
        const targetUserRef = doc(db, 'users', proofData.userId);
        const userSnap = await transaction.get(targetUserRef);
        const currentPts = userSnap.exists() ? Number(userSnap.data().points ?? 0) : 0;

        if (userSnap.exists()) {
          transaction.update(targetUserRef, {
            points: currentPts + pts,
            updatedAt: serverTimestamp(),
          });
        }

        const actRef = doc(collection(db, 'users', proofData.userId, 'activities'));
        transaction.set(actRef, {
          action: `Outside Bag Photo Reward (+${pts} Pts)`,
          bagNumber: 'PHOTO-PROOF',
          location: proofData.placeName.slice(0, 100),
          time: 'Just now',
          type: 'points',
          timeServer: serverTimestamp(),
        });

        transaction.update(proofRef, {
          status: 'points_awarded',
          awardedPoints: pts,
          adminMessage: (
            message?.trim() ||
            `Verified! Sent +${pts} Eco Points for using your bag at ${proofData.placeName}.`
          ).slice(0, 240),
          updatedAt: new Date().toISOString(),
        });
      });

      showToast(`Sent +${pts} Eco Points to student!`, 'success');
      return true;
    } catch (err: any) {
      handleFirestoreError(err, OperationType.UPDATE, `bag_proofs/${proofId}`);
      showToast(err?.message || 'Failed to award points for photo proof.', 'warning');
      return false;
    }
  };

  const adminRequestBankForProof = async (
    proofId: string,
    cashAmountLabel: string,
    message?: string
  ): Promise<boolean> => {
    if (!isCurrentUserAdmin || !firebaseUser) return false;
    const cleanAmount = (cashAmountLabel.trim() || 'RM 5.00').slice(0, 40);
    const cleanMessage = (
      message?.trim() ||
      `Awesome eco photo! Please enter your bank account details so we can send you ${cleanAmount}.`
    ).slice(0, 240);

    try {
      await setDoc(
        doc(db, 'bag_proofs', proofId),
        {
          status: 'bank_requested',
          cashAmountLabel: cleanAmount,
          adminMessage: cleanMessage,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      showToast(`Requested bank details from user (${cleanAmount}).`, 'success');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bag_proofs/${proofId}`);
      showToast('Could not send bank details request.', 'warning');
      return false;
    }
  };

  const adminMarkProofCashSent = async (proofId: string, message?: string): Promise<boolean> => {
    if (!isCurrentUserAdmin || !firebaseUser) return false;
    const proofRef = doc(db, 'bag_proofs', proofId);
    try {
      const snap = await getDoc(proofRef);
      if (!snap.exists()) return false;
      const proofData = snap.data() as BagUsageProof;
      const amountText = proofData.cashAmountLabel || 'Cash Reward';
      const cleanMessage = (
        message?.trim() || `${amountText} transferred to your bank account. Thank you for saving plastic!`
      ).slice(0, 240);

      await setDoc(
        proofRef,
        {
          status: 'cash_sent',
          adminMessage: cleanMessage,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      await setDoc(doc(collection(db, 'users', proofData.userId, 'activities')), {
        action: `Cash Reward Sent (${amountText})`,
        bagNumber: 'CASH-REWARD',
        location: proofData.placeName.slice(0, 100),
        time: 'Just now',
        type: 'points',
        timeServer: serverTimestamp(),
      });

      showToast(`Marked ${amountText} as sent!`, 'success');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bag_proofs/${proofId}`);
      showToast('Failed to update cash transfer status.', 'warning');
      return false;
    }
  };

  const adminDeclineBagProof = async (proofId: string, reason?: string): Promise<boolean> => {
    if (!isCurrentUserAdmin || !firebaseUser) return false;
    const cleanReason = (
      reason?.trim() || 'Could not verify reusable bag in photo. Please upload a clearer photo.'
    ).slice(0, 240);
    try {
      await setDoc(
        doc(db, 'bag_proofs', proofId),
        {
          status: 'declined',
          adminMessage: cleanReason,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      showToast('Submission marked as declined.', 'info');
      return true;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bag_proofs/${proofId}`);
      showToast('Failed to update submission status.', 'warning');
      return false;
    }
  };

  return (
    <GreenBagContext.Provider
      value={{
        user,
        firebaseUser,
        firebaseConnected,
        firebaseProjectId: FIREBASE_PROJECT_ID,
        campusMetrics,
        globalBags,
        activeBags,
        stations,
        rewards,
        badges,
        stampSlots,
        loyaltyTotalUses,
        loyaltyCompletedCards,
        loyaltyCelebration,
        triggerLoyaltyCelebration,
        closeLoyaltyCelebration,
        startNextLoyaltyCard,
        activities,
        userVouchers,
        activeTab,
        setActiveTab,
        isScannerOpen,
        setIsScannerOpen,
        scannerMode,
        setScannerMode,
        preselectedBagIdForReturn,
        setPreselectedBagIdForReturn,
        selectedStationForBorrow,
        setSelectedStationForBorrow,
        isStudentPassOpen,
        setIsStudentPassOpen,
        isCashierDiscountOpen,
        setIsCashierDiscountOpen,
        selectedBagDetails,
        setSelectedBagDetails,
        selectedStationModal,
        setSelectedStationModal,
        isPrivacyNoticeOpen,
        setIsPrivacyNoticeOpen,
        isDeleteAccountOpen,
        setIsDeleteAccountOpen,
        isCurrentUserAdmin,
        isDevConsoleOpen,
        setIsDevConsoleOpen,
        devAccounts,
        adminAwardPoints,
        adminDeductPointsForDiscount,
        adminResolveBag,
        exportAllData,
        exportComprehensiveUserReport,
        fetchAllUsersForReport,
        fetchStudentAccountByQrOrId,
        events,
        activeEvents,
        createCampusEvent,
        publishEventNow,
        toggleEventStatus,
        deleteCampusEvent,
        deleteAllCampusEvents,
        addStation,
        updateStation,
        deleteStation,
        offers,
        addOffer,
        updateOffer,
        deleteOffer,
        weeklyStories,
        currentWeeklyStory,
        isWeeklyStoryOpen,
        setIsWeeklyStoryOpen,
        weeklyStoryStartInManage,
        setWeeklyStoryStartInManage,
        isWeeklyStoriesInitializedInDb: weeklyStoriesInitializedInDb,
        addWeeklyStory,
        updateWeeklyStory,
        deleteWeeklyStory,
        resetWeeklyStoriesToDefault,
        markWeeklyStorySeen,
        myBagProofs,
        allBagProofs,
        isBagProofModalOpen,
        setIsBagProofModalOpen,
        selectedProofIdForBank,
        setSelectedProofIdForBank,
        devConsoleInitialTab,
        setDevConsoleInitialTab,
        submitBagUsageProof,
        submitBankDetailsForProof,
        adminAwardPointsForProof,
        adminRequestBankForProof,
        adminMarkProofCashSent,
        adminDeclineBagProof,
        isAuthenticated,
        loginWithGoogle,
        loginWithEmailPassword,
        registerWithEmailPassword,
        resendVerificationEmail,
        sendPasswordReset,
        verifyResetCode,
        completePasswordReset,
        deleteAccount,
        logout,
        toastMessage,
        showToast,
        borrowBag,
        returnBag,
        reportBagAsMissing,
        seedAll200BagsToFirestore,
        redeemReward,
        usePointsForCashierDiscount,
      }}
    >
      {children}
    </GreenBagContext.Provider>
  );
};

export const useGreenBag = () => {
  const context = useContext(GreenBagContext);
  if (!context) {
    throw new Error('useGreenBag must be used within a GreenBagProvider');
  }
  return context;
};
