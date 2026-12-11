import {
  ActiveBag,
  BagType,
  Station,
  Reward,
  EcoBadge,
  UserProfile,
  CampusMetrics,
  GlobalBag,
  CampusEcoEvent,
  CollaborationOffer,
  WeeklyEcoStory,
  StoryArtKey,
} from '../types/greenbag';
import {
  STORY_CAMPUS_IMG as storyCampusImg,
  STORY_OCEAN_IMG as storyOceanImg,
  STORY_GROCERIES_IMG as storyGroceriesImg,
  STORY_PLANET_IMG as storyPlanetImg,
} from './storyImages';

export const INITIAL_USER: UserProfile = {
  studentName: 'Eco Student',
  studentId: 'APU-2024-0001',
  faculty: 'School of Technology & AI',
  tier: 'SEEDLING EXPLORER',
  points: 0,
  activeStreak: 0,
  bagsSavedTotal: 0,
  co2SavedKg: 0,
  avatarSeed: 'ecouser',
  memberSince: 'March 2024',
};

export const INITIAL_CAMPUS_METRICS: CampusMetrics = {
  totalBagsEliminated: 0,
  monthlyGoal: 180000,
  co2AvoidedKg: 0,
  activeCampusers: 0,
  treesEquivalent: 0,
};

export const INITIAL_ACTIVE_BAGS: ActiveBag[] = [];

export const BAG_TYPE_SPECIAL: BagType = 'EcoCarry Collector’s Edition';
export const BAG_TYPE_PRO: BagType = 'EcoCarry Pro';

export const normalizeBagType = (rawType?: string | null, bagNumber?: string | null): BagType => {
  if (rawType === BAG_TYPE_SPECIAL || rawType === "EcoCarry Collector's Edition") {
    return BAG_TYPE_SPECIAL;
  }
  if (rawType === BAG_TYPE_PRO) {
    return BAG_TYPE_PRO;
  }
  if (bagNumber) {
    const match = bagNumber.match(/(\d+)/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!Number.isNaN(num)) {
        return (num - 1) % 5 === 0 ? BAG_TYPE_SPECIAL : BAG_TYPE_PRO;
      }
    }
  }
  if (rawType === 'Heavy Canvas Tote') {
    return BAG_TYPE_SPECIAL;
  }
  return BAG_TYPE_PRO;
};

const STATIONS_MAP = [
  { id: 'st-1', name: 'APU Central Cafeteria' },
  { id: 'st-2', name: 'Student Activity Centre' },
  { id: 'st-3', name: 'APU Library Ground Floor' },
  { id: 'st-4', name: 'Faculty of Computing & AI Hub' },
  { id: 'st-5', name: 'APU Residences Hall D' },
  { id: 'st-6', name: 'Sports Complex & Arena' },
];

export const CASHIER_REPEAT_QR_ID = 'GB-1111';
export const CASHIER_REPEAT_QR_TOKEN = 'TOKEN-GB-1111-CASHIER';

export const INITIAL_GLOBAL_BAGS: GlobalBag[] = Array.from({ length: 200 }, (_, i) => {
  const num = (i + 1).toString().padStart(4, '0');
  const bagNumber = `GB-${num}`;
  const type: BagType = i % 5 === 0 ? BAG_TYPE_SPECIAL : BAG_TYPE_PRO;
  const station = STATIONS_MAP[i % 6];
  const hexHash = ((i * 9301 + 49297) % 233280).toString(16).toUpperCase();
  return {
    id: bagNumber,
    bagNumber,
    type,
    status: 'available' as const,
    currentBorrowerId: null,
    currentBorrowerName: null,
    borrowedStationId: station.id,
    borrowedStationName: station.name,
    borrowedAt: null,
    lastReturnedAt: null,
    lastReturnStationId: station.id,
    washCount: 0,
    qrToken: `TOKEN-${bagNumber}-${hexHash}`,
    co2SavedGrams: 50,
  };
});


export const INITIAL_STATIONS: Station[] = [
  {
    id: 'st-1',
    name: 'APU Central Cafeteria',
    shortName: 'Central Cafe B1',
    zone: 'Main Campus',
    coordinates: { x: 38, y: 44 },
    bagInventory: {
      available: 18,
      total: 30,
    },
    returnBinCapacityPercent: 42,
    hours: '07:30 AM – 09:30 PM',
    is24Hours: false,
    distanceMeters: 60,
    features: ['UV-C Disinfection Unit', 'High Speed Dispenser', 'Staffed Help'],
    address: 'Block E, Ground Floor, Food Court Entryway',
  },
  {
    id: 'st-2',
    name: 'Student Activity Centre',
    shortName: 'SAC Lobby',
    zone: 'Student Center',
    coordinates: { x: 55, y: 32 },
    bagInventory: {
      available: 12,
      total: 25,
    },
    returnBinCapacityPercent: 78,
    hours: '08:00 AM – 10:00 PM',
    is24Hours: false,
    distanceMeters: 180,
    features: ['Express Drop Bin', 'Thermal Bag Section', 'Instant Receipt'],
    address: 'Student Centre Level 1, Beside Co-op Mart',
  },
  {
    id: 'st-3',
    name: 'APU Library Ground Floor',
    shortName: 'Library Atrium',
    zone: 'Main Campus',
    coordinates: { x: 42, y: 68 },
    bagInventory: {
      available: 24,
      total: 35,
    },
    returnBinCapacityPercent: 20,
    hours: '24 Hours Open',
    is24Hours: true,
    distanceMeters: 240,
    features: ['24/7 Smart Lockers', 'RFID Auto-Check', 'Heavy Tote Focus'],
    address: 'Main Library, Left Turnstile Entrance',
  },
  {
    id: 'st-4',
    name: 'Faculty of Computing & AI Hub',
    shortName: 'Computing Wing',
    zone: 'Main Campus',
    coordinates: { x: 72, y: 48 },
    bagInventory: {
      available: 7,
      total: 20,
    },
    returnBinCapacityPercent: 65,
    hours: '08:00 AM – 08:00 PM',
    is24Hours: false,
    distanceMeters: 310,
    features: ['Compact Bag Kiosk', 'Fast QR Reader'],
    address: 'Tech Atrium, Opposite Lab 4B',
  },
  {
    id: 'st-5',
    name: 'APU Residences Hall D',
    shortName: 'Dorm Block D',
    zone: 'Residential',
    coordinates: { x: 22, y: 24 },
    bagInventory: {
      available: 15,
      total: 20,
    },
    returnBinCapacityPercent: 30,
    hours: '24 Hours Open',
    is24Hours: true,
    distanceMeters: 450,
    features: ['24/7 Resident Access', 'Dual Drop Chute', 'Weekend Restock'],
    address: 'Residence Block D Mailroom Corridor',
  },
  {
    id: 'st-6',
    name: 'Sports Complex & Arena',
    shortName: 'Sports Arena',
    zone: 'Sports Complex',
    coordinates: { x: 80, y: 75 },
    bagInventory: {
      available: 9,
      total: 15,
    },
    returnBinCapacityPercent: 15,
    hours: '07:00 AM – 11:00 PM',
    is24Hours: false,
    distanceMeters: 550,
    features: ['Water-Resistant Bags', 'Locker Room Drop'],
    address: 'Gymnasium Lobby, Next to Smoothie Bar',
  },
];

export const INITIAL_REWARDS: Reward[] = [
  {
    id: 'rew-1',
    title: '50% Off Campus Cafe Oat Latte',
    vendor: 'APU Bean & Leaf Cafe',
    stampsRequired: 5,
    discountText: '50% OFF',
    category: 'Food & Drink',
    expiresInDays: 14,
    isRedeemed: false,
    code: 'APU-LATTE-ECO50',
    description: 'Valid for any regular or large handcrafted espresso drink with oat, soy, or dairy milk.',
    iconName: 'Coffee',
  },
  {
    id: 'rew-2',
    title: '$5 Off Campus Bookstore & Supplies',
    vendor: 'APU University Bookstore',
    stampsRequired: 10,
    discountText: '$5.00 VOUCHER',
    category: 'Campus Store',
    expiresInDays: 30,
    isRedeemed: false,
    code: 'APU-BOOK-STAMP10',
    description: 'Redeem on stationery, textbooks, or official APU merchandise with minimum $10 purchase.',
    iconName: 'BookOpen',
  },
  {
    id: 'rew-3',
    title: 'Free APU Reusable Metal Straw Kit',
    vendor: 'APU Eco Club & Sustainability Office',
    stampsRequired: 8,
    discountText: '100% FREE GIFT',
    category: 'Eco Merchandise',
    expiresInDays: 45,
    isRedeemed: true,
    code: 'APU-STRAW-CLAIMED',
    description: 'Includes 2 titanium straws, cotton cleaner brush, and handmade canvas pouch.',
    iconName: 'Sparkles',
  },
  {
    id: 'rew-4',
    title: 'Free Fresh Bakery Pastry',
    vendor: 'Artisan Corner Bakery',
    stampsRequired: 6,
    discountText: 'FREE PASTRY',
    category: 'Food & Drink',
    expiresInDays: 10,
    isRedeemed: false,
    code: 'APU-BAKE-ECO99',
    description: 'Choice of fresh butter croissant, chocolate twist, or savory spinach roll.',
    iconName: 'Utensils',
  },
];

export const INITIAL_BADGES: EcoBadge[] = [
  {
    id: 'badge-1',
    name: 'Zero Waste Pioneer',
    description: 'Complete your first 5 verified bag returns',
    icon: 'Leaf',
    unlocked: false,
    progress: 0,
    total: 5,
  },
  {
    id: 'badge-2',
    name: 'Eco Champion',
    description: 'Save over 40 single-use plastic bags from campus waste',
    icon: 'Award',
    unlocked: false,
    progress: 0,
    total: 40,
  },
  {
    id: 'badge-3',
    name: 'Daily Green Habit',
    description: 'Maintain consecutive days of zero single-use bags on campus',
    icon: 'Flame',
    unlocked: false,
    progress: 0,
    total: 7,
  },
  {
    id: 'badge-4',
    name: 'Century Hero',
    description: 'Divert 100 bags and save 4.5kg of carbon footprint',
    icon: 'ShieldCheck',
    unlocked: false,
    progress: 0,
    total: 100,
  },
  {
    id: 'badge-5',
    name: 'Campus Recycler Ambassador',
    description: 'Return bags to 5 different stations across APU campus',
    icon: 'MapPin',
    unlocked: false,
    progress: 0,
    total: 5,
  },
];

export const INITIAL_LEADERBOARD = [
  { rank: 1, name: 'Aisha Al-Nuaimi', faculty: 'Computing & Tech', bags: 68, streak: 19, avatar: 'aisha' },
  { rank: 2, name: 'Kenji Sato', faculty: 'Design & Media', bags: 61, streak: 14, avatar: 'kenji' },
  { rank: 3, name: 'David Lim', faculty: 'Business Admin', bags: 39, streak: 11, avatar: 'david' },
  { rank: 4, name: 'Priya Sharma', faculty: 'Engineering', bags: 36, streak: 6, avatar: 'priya' },
  { rank: 5, name: 'Lucas Rossi', faculty: 'International Relations', bags: 31, streak: 4, avatar: 'lucas' },
  { rank: 6, name: 'Mena Zaki (You)', faculty: 'Technology & AI', bags: 0, streak: 0, avatar: 'mena' },
];

export const RECENT_ACTIVITY_LOGS: {
  id: string;
  action: string;
  bagNumber: string;
  location: string;
  time: string;
  type: 'borrow' | 'return' | 'points';
}[] = [];

export interface DevAccount {
  id: string;
  studentName: string;
  studentId: string;
  email: string;
  faculty: string;
  tier: 'ECO CHAMPION' | 'GREEN GUARDIAN' | 'SEEDLING EXPLORER';
  points: number;
  activeStreak: number;
  bagsSavedTotal: number;
  co2SavedKg: number;
  activeLoansCount: number;
  role: 'student' | 'staff' | 'admin';
  lastActive: string;
  activeBagNumbers: string[];
}

export const INITIAL_DEV_ACCOUNTS: DevAccount[] = [
  {
    id: 'usr-mena-1',
    studentName: 'Mena Zaki',
    studentId: 'APU-2024-8912',
    email: 'menazaki012@gmail.com',
    faculty: 'School of Technology & AI',
    tier: 'SEEDLING EXPLORER',
    points: 0,
    activeStreak: 0,
    bagsSavedTotal: 0,
    co2SavedKg: 0,
    activeLoansCount: 0,
    role: 'admin',
    lastActive: 'Just now',
    activeBagNumbers: [],
  },
  {
    id: 'usr-kenji-2',
    studentName: 'Kenji Sato',
    studentId: 'APU-2023-4109',
    email: 'kenji.sato@mail.apu.edu.my',
    faculty: 'School of Design & Creative Arts',
    tier: 'ECO CHAMPION',
    points: 620,
    activeStreak: 14,
    bagsSavedTotal: 61,
    co2SavedKg: 2.74,
    activeLoansCount: 1,
    role: 'student',
    lastActive: '2 hours ago',
    activeBagNumbers: ['GB-2041'],
  },
  {
    id: 'usr-aisha-3',
    studentName: 'Aisha Al-Nuaimi',
    studentId: 'APU-2022-7714',
    email: 'aisha.nuaimi@mail.apu.edu.my',
    faculty: 'School of Technology & AI',
    tier: 'ECO CHAMPION',
    points: 750,
    activeStreak: 19,
    bagsSavedTotal: 68,
    co2SavedKg: 3.12,
    activeLoansCount: 2,
    role: 'student',
    lastActive: '5 hours ago',
    activeBagNumbers: ['GB-3310', 'GB-5521'],
  },
  {
    id: 'usr-david-4',
    studentName: 'David Lim',
    studentId: 'APU-2024-3019',
    email: 'david.lim@mail.apu.edu.my',
    faculty: 'Faculty of Business & Management',
    tier: 'GREEN GUARDIAN',
    points: 390,
    activeStreak: 11,
    bagsSavedTotal: 39,
    co2SavedKg: 1.62,
    activeLoansCount: 1,
    role: 'student',
    lastActive: 'Yesterday',
    activeBagNumbers: ['GB-1890'],
  },
  {
    id: 'usr-priya-5',
    studentName: 'Priya Sharma',
    studentId: 'APU-2023-8821',
    email: 'priya.sharma@mail.apu.edu.my',
    faculty: 'Faculty of Engineering',
    tier: 'GREEN GUARDIAN',
    points: 360,
    activeStreak: 6,
    bagsSavedTotal: 36,
    co2SavedKg: 1.48,
    activeLoansCount: 0,
    role: 'student',
    lastActive: '3 days ago',
    activeBagNumbers: [],
  },
  {
    id: 'usr-sarah-6',
    studentName: 'Dr. Sarah Chen',
    studentId: 'STAFF-APU-018',
    email: 'sarah.chen@apu.edu.my',
    faculty: 'APU Sustainability Office',
    tier: 'ECO CHAMPION',
    points: 920,
    activeStreak: 32,
    bagsSavedTotal: 94,
    co2SavedKg: 4.25,
    activeLoansCount: 1,
    role: 'staff',
    lastActive: 'Today, 9:00 AM',
    activeBagNumbers: ['GB-9002'],
  },
];

export const INITIAL_CAMPUS_EVENTS: CampusEcoEvent[] = [];

export const INITIAL_COLLABORATION_OFFERS: CollaborationOffer[] = [
  {
    id: 'offer-tealive',
    partnerName: 'Tealive APU',
    title: '15% Off Any Handcrafted Drink',
    description:
      'Skip the plastic carrier bag at checkout! Show your EcoCarry app or bring a reusable tote to enjoy 15% off your favourite boba or tea.',
    discountBadge: '15% OFF',
    promoCode: 'TEALIVE-ECO15',
    location: 'Student Activity Centre, Level 1',
    requirement: 'Show EcoCarry bag or active member pass',
    validUntil: 'Valid all semester',
    accentTone: 'forest',
    isActive: true,
  },
  {
    id: 'offer-beanleaf',
    partnerName: 'APU Bean & Leaf Cafe',
    title: 'Free Oat Milk Upsize',
    description:
      'Order any iced coffee with zero single-use plastic bags and receive a complimentary drink size upgrade on campus.',
    discountBadge: 'FREE UPSIZE',
    promoCode: 'BEAN-UPGRADE',
    location: 'Block E, Central Cafeteria',
    requirement: 'Scan Cashier QR (GB-1111) today',
    validUntil: 'Mon – Fri · 8am – 6pm',
    accentTone: 'amber',
    isActive: true,
  },
  {
    id: 'offer-bookxcess',
    partnerName: 'BookXcess Campus Pop-Up',
    title: 'RM5 Off Books & Stationery',
    description:
      'Carry your books home in an EcoCarry canvas tote and unlock RM5 instant savings on purchases of RM25 or more.',
    discountBadge: 'RM5 OFF',
    promoCode: 'READ-GREEN5',
    location: 'Library Ground Floor Atrium',
    requirement: 'Bring any EcoCarry tote (min. RM25 spend)',
    validUntil: 'Ends Dec 31, 2026',
    accentTone: 'sage',
    isActive: true,
  },
  {
    id: 'offer-juiceworks',
    partnerName: 'JuiceWorks Campus Kiosk',
    title: 'RM2 Off Fresh Fruit Smoothies',
    description:
      'Refuse plastic takeout bags and celebrate zero-waste campus lunches with RM2 off every tropical smoothie.',
    discountBadge: 'RM2 OFF',
    promoCode: 'JUICE-ECO2',
    location: 'Sports Complex & Arena Lobby',
    requirement: '50+ Eco Pts or active EcoCarry tote',
    validUntil: 'Valid daily',
    accentTone: 'forest',
    isActive: true,
  },
];

export const STORY_ART_OPTIONS: Array<{
  key: StoryArtKey;
  label: string;
  image: string;
}> = [
  { key: 'campus', label: 'Campus Cafe & Totes', image: storyCampusImg },
  { key: 'ocean', label: 'Coral Reef & Sea Turtle', image: storyOceanImg },
  { key: 'groceries', label: 'Zero-Plastic Groceries', image: storyGroceriesImg },
  { key: 'planet', label: 'Green Planet & Skyline', image: storyPlanetImg },
];

export const getStoryArtByKey = (artKey?: StoryArtKey | string): string => {
  const found = STORY_ART_OPTIONS.find((item) => item.key === artKey);
  return found ? found.image : storyCampusImg;
};

export const WEEKLY_ECO_STORIES: WeeklyEcoStory[] = [
  {
    id: 'week-1',
    weekNumber: 1,
    weekLabel: 'Week 1 · Ocean Guardians',
    characterName: 'Maya, Leo & Reef the Turtle',
    title: 'One Refused Plastic Bag Saves a Reef',
    thoughtOfTheWeek:
      'Every time you say "No plastic bag, I brought my EcoCarry!", one less drifting bag ever reaches our oceans.',
    impactFact: '1 reusable cotton bag replaces over 300 single-use plastic bags every year.',
    scenes: [
      {
        id: 'w1-s1',
        artKey: 'campus',
        image: storyCampusImg,
        speaker: 'Maya',
        caption: '"No plastic bag needed, thanks! Leo and I brought our EcoCarry canvas totes today."',
        durationMs: 5500,
        motion: 'zoomIn',
      },
      {
        id: 'w1-s2',
        artKey: 'ocean',
        image: storyOceanImg,
        speaker: 'Reef the Sea Turtle',
        caption: '"Because students choose reusable bags, our coral reefs stay clear, safe, and full of life!"',
        durationMs: 5500,
        motion: 'panRight',
      },
      {
        id: 'w1-s3',
        artKey: 'groceries',
        image: storyGroceriesImg,
        speaker: 'Leo & Friends',
        caption: '"Zero flimsy bags tearing on the walk back — our campus lunches and books stay secure."',
        durationMs: 5500,
        motion: 'zoomOut',
      },
      {
        id: 'w1-s4',
        artKey: 'planet',
        image: storyPlanetImg,
        speaker: 'EcoCarry Squad',
        caption: '"Small daily habits build greener cities. Keep carrying reusable — the planet is cheering for you!"',
        durationMs: 6000,
        motion: 'panLeft',
      },
    ],
  },
  {
    id: 'week-2',
    weekNumber: 2,
    weekLabel: 'Week 2 · Campus Habit Makers',
    characterName: 'Leo & Campus Barista Sam',
    title: 'How 5 Seconds at Checkout Protects Tomorrow',
    thoughtOfTheWeek:
      'A plastic bag is used for 12 minutes, yet lingers for 500 years. Your reusable tote changes that story in 5 seconds.',
    impactFact: 'Refusing 4 plastic bags a week saves over 2.4 kg of CO₂ emissions per student.',
    scenes: [
      {
        id: 'w2-s1',
        artKey: 'campus',
        image: storyCampusImg,
        speaker: 'Barista Sam',
        caption: '"Love seeing your EcoCarry tote! Here are your bonus +50 Eco Points for skipping plastic."',
        durationMs: 5500,
        motion: 'panRight',
      },
      {
        id: 'w2-s2',
        artKey: 'groceries',
        image: storyGroceriesImg,
        speaker: 'Maya & Priya',
        caption: '"One bag, five friends, zero trash bins overflowing after lunch rush on campus."',
        durationMs: 5500,
        motion: 'zoomIn',
      },
      {
        id: 'w2-s3',
        artKey: 'ocean',
        image: storyOceanImg,
        speaker: 'Ocean Currents',
        caption: '"What never gets thrown away never washes into rivers or harms coastal wildlife."',
        durationMs: 5500,
        motion: 'panLeft',
      },
      {
        id: 'w2-s4',
        artKey: 'planet',
        image: storyPlanetImg,
        speaker: 'EcoCarry Squad',
        caption: '"Every scan you make grows a cleaner skyline. Ready to earn another stamp this week?"',
        durationMs: 6000,
        motion: 'zoomOut',
      },
    ],
  },
  {
    id: 'week-3',
    weekNumber: 3,
    weekLabel: 'Week 3 · Collective Power',
    characterName: 'The EcoCarry Campus Crew',
    title: 'What Happens When One Campus Unites?',
    thoughtOfTheWeek:
      'You never have to be perfect at sustainability—just consistent with the bag already in your backpack.',
    impactFact: 'When 500 students refuse plastic bags together, 15,000+ bags stay out of landfills monthly.',
    scenes: [
      {
        id: 'w3-s1',
        artKey: 'groceries',
        image: storyGroceriesImg,
        speaker: 'Kenji & Friends',
        caption: '"We challenged our whole study group to carry reusable totes all week—it caught on fast!"',
        durationMs: 5500,
        motion: 'zoomOut',
      },
      {
        id: 'w3-s2',
        artKey: 'campus',
        image: storyCampusImg,
        speaker: 'Maya',
        caption: '"Even our favourite campus cafes teamed up with EcoCarry discounts to celebrate zero waste!"',
        durationMs: 5500,
        motion: 'zoomIn',
      },
      {
        id: 'w3-s3',
        artKey: 'ocean',
        image: storyOceanImg,
        speaker: 'Reef the Sea Turtle',
        caption: '"Clear waters, thriving reefs, and healthier oceans start right at your local checkout counter."',
        durationMs: 5500,
        motion: 'panRight',
      },
      {
        id: 'w3-s4',
        artKey: 'planet',
        image: storyPlanetImg,
        speaker: 'EcoCarry Squad',
        caption: '"Together we turn everyday errands into real climate action. Let’s keep the streak alive!"',
        durationMs: 6000,
        motion: 'panLeft',
      },
    ],
  },
  {
    id: 'week-4',
    weekNumber: 4,
    weekLabel: 'Week 4 · Future Skies',
    characterName: 'Maya, Leo & Green Pioneers',
    title: 'Leaving Only Footprints, Never Plastic',
    thoughtOfTheWeek:
      'The greenest bag is the one you already carry—every refill and reuse writes a kinder future for Earth.',
    impactFact: 'Reusing your canvas tote just 5 times cuts plastic waste dramatically across campus.',
    scenes: [
      {
        id: 'w4-s1',
        artKey: 'planet',
        image: storyPlanetImg,
        speaker: 'Maya',
        caption: '"Imagine a campus and city where clean air, green parks, and zero-plastic stores are the norm."',
        durationMs: 5500,
        motion: 'zoomIn',
      },
      {
        id: 'w4-s2',
        artKey: 'campus',
        image: storyCampusImg,
        speaker: 'Leo',
        caption: '"It starts with the simplest choice right here: holding up our reusable bag at the register."',
        durationMs: 5500,
        motion: 'panLeft',
      },
      {
        id: 'w4-s3',
        artKey: 'groceries',
        image: storyGroceriesImg,
        speaker: 'Campus Friends',
        caption: '"Bring your tote, earn Eco Points, unlock partner cafe perks, and inspire someone nearby."',
        durationMs: 5500,
        motion: 'panRight',
      },
      {
        id: 'w4-s4',
        artKey: 'ocean',
        image: storyOceanImg,
        speaker: 'Reef the Sea Turtle',
        caption: '"Thank you for protecting our home by choosing EcoCarry every single week!"',
        durationMs: 6000,
        motion: 'zoomOut',
      },
    ],
  },
];
