import React, { useMemo, useState } from 'react';
import { useGreenBag } from '../context/GreenBagContext';
import { useTheme } from '../context/ThemeContext';
import { Station } from '../types/greenbag';
import {
  MapPin,
  Clock,
  Search,
  Store,
  QrCode,
  Tag,
  Navigation as NavIcon,
  CheckCircle2,
  Sparkles,
  X,
  ShoppingBag,
  Plus,
  Pencil,
  Trash2,
  ShieldCheck,
} from 'lucide-react';

type ZoneFilter = 'All' | 'Main Campus' | 'Student Center' | 'Residential' | 'Sports Complex' | '24/7';

interface StoreFormState {
  name: string;
  shortName: string;
  zone: Station['zone'];
  address: string;
  hours: string;
  is24Hours: boolean;
  distanceMeters: number;
  availableBags: number;
  totalBags: number;
  featuresText: string;
  x: number;
  y: number;
}

const DEFAULT_FORM_STATE: StoreFormState = {
  name: '',
  shortName: '',
  zone: 'Main Campus',
  address: '',
  hours: '08:00 AM – 09:00 PM',
  is24Hours: false,
  distanceMeters: 120,
  availableBags: 15,
  totalBags: 25,
  featuresText: 'Cashier QR +50 Pts, RM1–RM5 Discounts, Bag Pickup & Drop',
  x: 50,
  y: 50,
};

export const StoresView: React.FC = () => {
  const {
    stations,
    isCurrentUserAdmin,
    addStation,
    updateStation,
    deleteStation,
    setSelectedStationForBorrow,
    setPreselectedBagIdForReturn,
    setScannerMode,
    setIsScannerOpen,
    setIsCashierDiscountOpen,
  } = useGreenBag();
  const { isDark } = useTheme();

  const [searchQuery, setSearchQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>('All');
  const [activePinId, setActivePinId] = useState<string>(stations[0]?.id ?? '');
  const [selectedStore, setSelectedStore] = useState<Station | null>(null);

  // Admin Add / Edit / Delete modal state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingStationId, setEditingStationId] = useState<string | null>(null);
  const [formState, setFormState] = useState<StoreFormState>(DEFAULT_FORM_STATE);
  const [isSaving, setIsSaving] = useState(false);
  const [storePendingDelete, setStorePendingDelete] = useState<Station | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const zones: ZoneFilter[] = [
    'All',
    'Main Campus',
    'Student Center',
    'Residential',
    'Sports Complex',
    '24/7',
  ];

  const zoneOptions: Station['zone'][] = [
    'Main Campus',
    'Student Center',
    'Residential',
    'Sports Complex',
  ];

  const filteredStations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stations.filter((st) => {
      const matchesZone =
        zoneFilter === 'All'
          ? true
          : zoneFilter === '24/7'
          ? st.is24Hours
          : st.zone === zoneFilter;

      const matchesSearch =
        !q ||
        st.name.toLowerCase().includes(q) ||
        st.shortName.toLowerCase().includes(q) ||
        st.address.toLowerCase().includes(q) ||
        st.zone.toLowerCase().includes(q) ||
        st.features.some((f) => f.toLowerCase().includes(q));

      return matchesZone && matchesSearch;
    });
  }, [stations, searchQuery, zoneFilter]);

  const highlightedStation =
    stations.find((s) => s.id === activePinId) || filteredStations[0] || stations[0] || null;

  const handleScanAtStore = (stationId: string) => {
    setPreselectedBagIdForReturn(null);
    setSelectedStationForBorrow(stationId);
    setScannerMode('borrow');
    setIsScannerOpen(true);
    setSelectedStore(null);
  };

  const handleDiscountAtStore = () => {
    setSelectedStore(null);
    setIsCashierDiscountOpen(true);
  };

  const openAddModal = () => {
    setEditingStationId(null);
    setFormState(DEFAULT_FORM_STATE);
    setIsEditorOpen(true);
  };

  const openEditModal = (st: Station) => {
    setSelectedStore(null);
    setEditingStationId(st.id);
    setFormState({
      name: st.name,
      shortName: st.shortName,
      zone: st.zone,
      address: st.address,
      hours: st.hours,
      is24Hours: st.is24Hours,
      distanceMeters: st.distanceMeters,
      availableBags: st.bagInventory.available,
      totalBags: st.bagInventory.total,
      featuresText: st.features.join(', '),
      x: st.coordinates.x,
      y: st.coordinates.y,
    });
    setIsEditorOpen(true);
  };

  const handleMapPickerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const yPct = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setFormState((prev) => ({
      ...prev,
      x: Math.max(8, Math.min(92, xPct)),
      y: Math.max(10, Math.min(90, yPct)),
    }));
  };

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.address.trim()) return;

    setIsSaving(true);
    const parsedFeatures = formState.featuresText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);

    const payload: Omit<Station, 'id'> = {
      name: formState.name.trim(),
      shortName: (formState.shortName.trim() || formState.name.trim()).slice(0, 40),
      zone: formState.zone,
      address: formState.address.trim(),
      hours: formState.is24Hours ? '24 Hours Open' : formState.hours.trim() || '08:00 AM – 09:00 PM',
      is24Hours: formState.is24Hours,
      distanceMeters: Math.max(0, Number(formState.distanceMeters) || 0),
      coordinates: { x: formState.x, y: formState.y },
      bagInventory: {
        available: Math.max(0, Number(formState.availableBags) || 0),
        total: Math.max(
          Math.max(0, Number(formState.availableBags) || 0),
          Number(formState.totalBags) || 0
        ),
      },
      returnBinCapacityPercent: 25,
      features: parsedFeatures,
    };

    const ok = editingStationId
      ? await updateStation(editingStationId, payload)
      : await addStation(payload);

    setIsSaving(false);
    if (ok) {
      setIsEditorOpen(false);
      setEditingStationId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!storePendingDelete) return;
    setIsDeleting(true);
    const idToDelete = storePendingDelete.id;
    const ok = await deleteStation(idToDelete);
    setIsDeleting(false);
    if (ok) {
      if (selectedStore?.id === idToDelete) setSelectedStore(null);
      setStorePendingDelete(null);
    }
  };

  return (
    <div className="space-y-5 pb-[calc(7.5rem+env(safe-area-inset-bottom,0px))] pt-2">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="min-w-0">
          <span className="text-xs font-bold text-[#2E4036] dark:text-[#C3D8C9] uppercase tracking-wider">
            Where to Use EcoCarry
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#16201B] dark:text-[#F6F1E7] tracking-tight">
            Store Locations
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isCurrentUserAdmin && (
            <button
              type="button"
              onClick={openAddModal}
              className="flex items-center gap-1.5 bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] px-3.5 py-2 rounded-full text-xs font-bold shadow-tactile-sm active:scale-95 transition-all"
            >
              <Plus className="w-3.5 h-3.5 text-[#C3D8C9]" />
              <span>Add Store</span>
            </button>
          )}
          <div className="flex items-center gap-1.5 bg-[#C3D8C9]/55 dark:bg-[#174A32] border border-[#A9C7B3]/70 dark:border-[#2E7050] px-3 py-1.5 rounded-full text-xs font-bold text-[#1F5C3F] dark:text-[#A9C7B3] shadow-tactile-sm">
            <Store className="w-3.5 h-3.5" />
            <span>{stations.length}</span>
          </div>
        </div>
      </div>

      {/* Admin Controls Banner (Admin Only) */}
      {isCurrentUserAdmin && (
        <div className="rounded-[18px] bg-[#C3D8C9]/55 dark:bg-[#174A32] border border-[#A9C7B3]/70 dark:border-[#2E7050] px-4 py-3 flex items-center justify-between gap-3 shadow-tactile-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#1F5C3F] text-[#F6F1E7] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#C3D8C9]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3]">Admin Store Manager Active</p>
              <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] leading-snug">
                Add, edit, or remove stores here — changes sync live to all student phones.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Info Banner */}
      <div className="rounded-[20px] bg-[#EFE7D6] dark:bg-[#233028] border border-[#DDD4C1] dark:border-[#F2C14E]/35 p-4 shadow-tactile-sm flex items-start gap-3">
        <div className="w-9 h-9 rounded-full bg-[#1F5C3F] text-[#F6F1E7] flex items-center justify-center shrink-0 mt-0.5">
          <Sparkles className="w-4 h-4 text-[#8DBF4C]" />
        </div>
        <div>
          <h2 className="text-xs font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3]">
            Participating Campus Stores &amp; Eco Stations
          </h2>
          <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] mt-0.5 leading-relaxed">
            Scan the Cashier QR to earn <strong>+50 Eco Pts</strong>, redeem <strong>Cashier Discounts</strong> (50–250 Pts), or borrow and return reusable EcoCarry bags at any location below.
          </p>
        </div>
      </div>

      {/* Interactive Campus Store Map */}
      <div className="rounded-[22px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-4 shadow-tactile-md">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#1F5C3F] dark:text-[#A9C7B3]" />
            <h2 className="text-sm font-extrabold text-[#16201B] dark:text-[#F6F1E7]">APU Campus Store Map</h2>
          </div>
          <span className="text-[11px] font-semibold text-[#55665D] dark:text-[#A9C7B3]">
            {stations.length > 0 ? 'Tap a pin to inspect' : 'No stores pinned yet'}
          </span>
        </div>

        <div className="relative w-full h-56 rounded-2xl bg-[#C3D8C9]/55 dark:bg-[#16201B] border border-[#A9C7B3]/70 dark:border-[#2E4238] overflow-hidden select-none">
          {/* Stylized Campus Map Pathways & Buildings */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <rect x="4" y="6" width="38" height="32" rx="6" fill={isDark ? '#1D2B24' : '#A9C7B3'} />
            <rect x="52" y="10" width="42" height="28" rx="6" fill={isDark ? '#1D2B24' : '#A9C7B3'} />
            <rect x="10" y="54" width="46" height="36" rx="6" fill={isDark ? '#1D2B24' : '#A9C7B3'} />
            <rect x="64" y="56" width="30" height="34" rx="6" fill={isDark ? '#1D2B24' : '#A9C7B3'} />
            <path
              d="M0 46 Q 48 42, 100 48"
              stroke={isDark ? '#16201B' : '#F6F1E7'}
              strokeWidth="4.5"
              fill="none"
              strokeLinecap="round"
            />
            <path d="M48 0 L 48 100" stroke={isDark ? '#16201B' : '#F6F1E7'} strokeWidth="4" fill="none" />
          </svg>

          {/* Subtle Zone Watermarks */}
          <span className="absolute top-2.5 left-3 text-[9px] font-bold uppercase tracking-wider text-[#1F5C3F]/55 dark:text-[#A9C7B3]/50 pointer-events-none">
            Residential
          </span>
          <span className="absolute top-2.5 right-3 text-[9px] font-bold uppercase tracking-wider text-[#1F5C3F]/55 dark:text-[#A9C7B3]/50 pointer-events-none">
            Student Center
          </span>
          <span className="absolute bottom-2.5 left-3 text-[9px] font-bold uppercase tracking-wider text-[#1F5C3F]/55 dark:text-[#A9C7B3]/50 pointer-events-none">
            Main Campus
          </span>
          <span className="absolute bottom-2.5 right-3 text-[9px] font-bold uppercase tracking-wider text-[#1F5C3F]/55 dark:text-[#A9C7B3]/50 pointer-events-none">
            Sports Arena
          </span>

          {/* Interactive Store Pins */}
          {stations.map((st) => {
            const isSelected = highlightedStation?.id === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setActivePinId(st.id)}
                style={{ left: `${st.coordinates.x}%`, top: `${st.coordinates.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-200 flex flex-col items-center group ${
                  isSelected ? 'z-20 scale-110' : 'z-10 hover:scale-105'
                }`}
                aria-label={`Select ${st.name}`}
              >
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center shadow-md border-2 transition-colors ${
                    isSelected
                      ? 'bg-[#F2C14E] border-[#F6F1E7] text-[#16201B] ring-4 ring-[#F2C14E]/30'
                      : 'bg-[#1F5C3F] border-[#F6F1E7] text-[#F6F1E7] group-hover:bg-[#174A32]'
                  }`}
                >
                  <Store className="w-3.5 h-3.5" />
                </span>
                <span
                  className={`mt-1 px-1.5 py-0.5 rounded-md text-[9px] font-extrabold whitespace-nowrap shadow-sm ${
                    isSelected
                      ? 'bg-[#16201B] dark:bg-[#F2C14E] text-[#F6F1E7] dark:text-[#16201B]'
                      : 'bg-[#F6F1E7]/95 dark:bg-[#1D2B24]/95 text-[#16201B] dark:text-[#F6F1E7] border border-[#DDD4C1] dark:border-[#2E4238]'
                  }`}
                >
                  {st.shortName}
                </span>
              </button>
            );
          })}
        </div>

        {/* Highlighted Pin Preview Bar */}
        {highlightedStation && (
          <div className="mt-3 p-3 rounded-2xl bg-[#C3D8C9]/55 dark:bg-[#174A32] border border-[#A9C7B3]/70 dark:border-[#2E7050] flex items-center justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7] truncate">
                  {highlightedStation.name}
                </span>
                {highlightedStation.is24Hours && (
                  <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full bg-[#1F5C3F] text-[#F6F1E7] shrink-0">
                    24/7
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] truncate mt-0.5">
                {highlightedStation.address}
              </p>
              <div className="flex items-center flex-wrap gap-x-3 gap-y-0.5 mt-1 text-[10px] font-semibold text-[#1F5C3F] dark:text-[#A9C7B3]">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 shrink-0" /> {highlightedStation.hours}
                </span>
                <span className="flex items-center gap-1">
                  <NavIcon className="w-3 h-3 shrink-0" /> {highlightedStation.distanceMeters}m away
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedStore(highlightedStation)}
              className="px-3 py-2 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-[11px] font-bold shrink-0 shadow-tactile-sm transition-colors"
            >
              View Store
            </button>
          </div>
        )}
      </div>

      {/* Search & Zone Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#55665D] dark:text-[#A9C7B3] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search store name, block, or floor..."
            className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white/90 dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] outline-none text-xs font-medium text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70 shadow-tactile-sm"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {zones.map((zone) => {
            const active = zoneFilter === zone;
            return (
              <button
                key={zone}
                type="button"
                onClick={() => setZoneFilter(zone)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                  active
                    ? 'bg-[#1F5C3F] text-[#F6F1E7] border-[#1F5C3F] shadow-tactile-sm'
                    : 'bg-white/80 dark:bg-[#1D2B24] text-[#2E4036] dark:text-[#C3D8C9] border-[#DDD4C1] dark:border-[#2E4238] hover:border-[#1F5C3F]/50 dark:hover:border-[#A9C7B3]/50'
                }`}
              >
                {zone}
              </button>
            );
          })}
        </div>
      </div>

      {/* Participating Store Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#16201B] dark:text-[#F6F1E7] tracking-tight">
            All Participating Locations ({filteredStations.length})
          </h2>
          {isCurrentUserAdmin && (
            <button
              type="button"
              onClick={openAddModal}
              className="text-xs font-bold text-[#1F5C3F] dark:text-[#A9C7B3] hover:underline flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> New Store
            </button>
          )}
        </div>

        {filteredStations.length === 0 ? (
          <div className="p-8 text-center rounded-[20px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] shadow-tactile-sm">
            <Store className="w-8 h-8 text-[#55665D] dark:text-[#A9C7B3] mx-auto mb-2" />
            <p className="text-xs font-bold text-[#16201B] dark:text-[#F6F1E7]">
              {stations.length === 0 ? 'No store locations added yet' : 'No matching store locations'}
            </p>
            <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] mt-1">
              {stations.length === 0 && isCurrentUserAdmin
                ? 'Tap Add Store to publish your first participating campus store.'
                : 'Try another keyword or reset the zone filter.'}
            </p>
            {stations.length === 0 && isCurrentUserAdmin ? (
              <button
                type="button"
                onClick={openAddModal}
                className="mt-3 px-4 py-2 rounded-full bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Add First Store
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setZoneFilter('All');
                }}
                className="mt-3 px-4 py-1.5 rounded-full bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold"
              >
                Show All Stores
              </button>
            )}
          </div>
        ) : (
          filteredStations.map((st) => {
            const bagPercent = Math.round(
              (st.bagInventory.available / Math.max(1, st.bagInventory.total)) * 100
            );
            return (
              <div
                key={st.id}
                className="rounded-[20px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-4 shadow-tactile-sm hover:border-[#1F5C3F]/50 dark:hover:border-[#A9C7B3]/50 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-extrabold text-[#16201B] dark:text-[#F6F1E7]">{st.name}</h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#C3D8C9]/55 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3]">
                        {st.zone}
                      </span>
                      {st.is24Hours && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1F5C3F] text-[#F6F1E7]">
                          24/7
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-1 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#A9C7B3] shrink-0 mt-0.5" />
                      <span>{st.address}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3] bg-[#EFE7D6] dark:bg-[#233028] border border-[#DDD4C1] dark:border-[#2E4238] px-2.5 py-1 rounded-full">
                      {st.distanceMeters}m
                    </span>
                    {isCurrentUserAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditModal(st)}
                          title="Edit store location"
                          className="p-2 rounded-full bg-[#C3D8C9]/65 dark:bg-[#174A32] hover:bg-[#1F5C3F] text-[#1F5C3F] dark:text-[#A9C7B3] hover:text-[#F6F1E7] transition-colors"
                          aria-label={`Edit ${st.name}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setStorePendingDelete(st)}
                          title="Remove store location"
                          className="p-2 rounded-full bg-[#ffdad6]/70 dark:bg-[#3A1617] hover:bg-[#ba1a1a] text-[#ba1a1a] dark:text-[#FFB4AB] hover:text-white transition-colors"
                          aria-label={`Remove ${st.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Hours & Supported App Actions */}
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 text-[#2E4036] dark:text-[#C3D8C9] font-semibold bg-[#F6F1E7] dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] px-2.5 py-1 rounded-full">
                    <Clock className="w-3 h-3 text-[#1F5C3F] dark:text-[#A9C7B3]" />
                    {st.hours}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#1F5C3F] dark:text-[#8DBF4C] font-bold bg-[#C3D8C9]/45 dark:bg-[#174A32] px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3 h-3 text-[#2E7050] dark:text-[#8DBF4C]" />
                    Cashier QR &amp; Discounts
                  </span>
                </div>

                {/* Features & Bag Availability */}
                <div className="mt-3 pt-3 border-t border-[#DDD4C1]/80 dark:border-[#2E4238]">
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="font-semibold text-[#2E4036] dark:text-[#C3D8C9] flex items-center gap-1">
                      <ShoppingBag className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#A9C7B3]" />
                      EcoCarry Bags Available
                    </span>
                    <span className="font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3]">
                      {st.bagInventory.available} / {st.bagInventory.total} ready
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#C3D8C9]/45 dark:bg-[#16201B] overflow-hidden border border-[#DDD4C1] dark:border-[#2E4238]">
                    <div
                      className="h-full rounded-full bg-[#2E7050] dark:bg-[#8DBF4C] transition-all duration-500"
                      style={{ width: `${Math.min(100, bagPercent)}%` }}
                    />
                  </div>

                  {st.features.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {st.features.map((feat) => (
                        <span
                          key={feat}
                          className="text-[10px] font-semibold text-[#2E4036] dark:text-[#C3D8C9] bg-[#EFE7D6]/75 dark:bg-[#233028] border border-[#DDD4C1] dark:border-[#2E4238] px-2 py-0.5 rounded-md"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quick Store Action Buttons */}
                <div className="mt-3.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleScanAtStore(st.id)}
                    className="py-2.5 px-3 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold flex items-center justify-center gap-1.5 shadow-tactile-sm active:scale-[0.99] transition-all"
                  >
                    <QrCode className="w-3.5 h-3.5 text-[#C3D8C9]" />
                    <span>Scan Cashier QR</span>
                  </button>
                  {/* Bunga Raya Red #D7263D for Discount / Deal CTA */}
                  <button
                    type="button"
                    onClick={handleDiscountAtStore}
                    className="py-2.5 px-3 rounded-full bg-[#F6F1E7] dark:bg-[#22342B] hover:bg-[#D7263D]/10 dark:hover:bg-[#3A1617] text-[#D7263D] dark:text-[#FF7D8E] border border-[#DDD4C1] dark:border-[#2E4238] hover:border-[#D7263D]/60 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>Use Discount</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Store Detail Modal */}
      {selectedStore && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#16201B]/65 backdrop-blur-xs p-3 sm:p-4"
          onClick={() => setSelectedStore(null)}
        >
          <div
            className="w-full max-w-md max-h-[88dvh] overflow-y-auto rounded-[26px] bg-[#F6F1E7] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#C3D8C9]/65 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3]">
                  {selectedStore.zone}
                </span>
                <h3 className="text-lg font-extrabold text-[#16201B] dark:text-[#F6F1E7] mt-1">
                  {selectedStore.name}
                </h3>
                <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#1F5C3F] dark:text-[#A9C7B3]" />
                  {selectedStore.address}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStore(null)}
                className="p-1.5 rounded-full text-[#55665D] dark:text-[#C3D8C9] hover:text-[#16201B] dark:hover:text-[#F6F1E7] hover:bg-[#C3D8C9]/55 dark:hover:bg-[#174A32]"
                aria-label="Close store details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-2xl bg-[#EFE7D6] dark:bg-[#233028] border border-[#DDD4C1] dark:border-[#2E4238]">
                <span className="text-[10px] font-bold uppercase text-[#2E4036] dark:text-[#C3D8C9]">Opening Hours</span>
                <p className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7] mt-0.5">{selectedStore.hours}</p>
              </div>
              <div className="p-3 rounded-2xl bg-[#C3D8C9]/55 dark:bg-[#174A32] border border-[#A9C7B3]/70 dark:border-[#2E7050]">
                <span className="text-[10px] font-bold uppercase text-[#2E4036] dark:text-[#C3D8C9]">Bags Ready</span>
                <p className="text-xs font-extrabold text-[#1F5C3F] dark:text-[#8DBF4C] mt-0.5">
                  {selectedStore.bagInventory.available} / {selectedStore.bagInventory.total} Available
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white/90 dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] space-y-2">
              <h4 className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7]">Available at this Store</h4>
              <ul className="space-y-1.5 text-xs text-[#2E4036] dark:text-[#C3D8C9]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7050] dark:text-[#8DBF4C] shrink-0" />
                  <span>Scan Cashier QR (GB-1111) to earn +50 Eco Points</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7050] dark:text-[#8DBF4C] shrink-0" />
                  <span>Redeem Eco Points for RM1 / RM2 / RM5 checkout discounts</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7050] dark:text-[#8DBF4C] shrink-0" />
                  <span>Borrow &amp; return EcoCarry reusable bags</span>
                </li>
              </ul>
            </div>

            {isCurrentUserAdmin && (
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#DDD4C1] dark:border-[#2E4238]">
                <button
                  type="button"
                  onClick={() => openEditModal(selectedStore)}
                  className="py-2 rounded-full bg-[#C3D8C9]/65 dark:bg-[#174A32] hover:bg-[#1F5C3F] text-[#1F5C3F] dark:text-[#A9C7B3] hover:text-[#F6F1E7] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Store</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedStore;
                    setSelectedStore(null);
                    setStorePendingDelete(target);
                  }}
                  className="py-2 rounded-full bg-[#ffdad6] dark:bg-[#3A1617] hover:bg-[#ba1a1a] text-[#ba1a1a] dark:text-[#FFB4AB] hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Store</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleScanAtStore(selectedStore.id)}
                className="py-3 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] text-[#F6F1E7] text-xs font-bold flex items-center justify-center gap-1.5 shadow-tactile-sm"
              >
                <QrCode className="w-4 h-4 text-[#C3D8C9]" />
                <span>Scan Cashier QR</span>
              </button>
              <button
                type="button"
                onClick={handleDiscountAtStore}
                className="py-3 rounded-full bg-[#D7263D] hover:bg-[#b51d31] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-tactile-sm"
              >
                <Tag className="w-4 h-4" />
                <span>Cashier Discount</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Add / Edit Store Modal */}
      {isCurrentUserAdmin && isEditorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#16201B]/65 backdrop-blur-xs p-2 sm:p-4"
          onClick={() => !isSaving && setIsEditorOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-[26px] bg-[#F6F1E7] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#DDD4C1] dark:border-[#2E4238]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#1F5C3F] text-[#F6F1E7] flex items-center justify-center">
                  <Store className="w-4 h-4 text-[#C3D8C9]" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#16201B] dark:text-[#F6F1E7]">
                    {editingStationId ? 'Edit Store Location' : 'Add Participating Store'}
                  </h3>
                  <p className="text-[10px] text-[#55665D] dark:text-[#A9C7B3]">
                    Saves directly to Firestore for all EcoCarry users
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isSaving && setIsEditorOpen(false)}
                className="p-1.5 rounded-full text-[#55665D] dark:text-[#C3D8C9] hover:text-[#16201B] dark:hover:text-[#F6F1E7] hover:bg-[#C3D8C9]/55 dark:hover:bg-[#174A32]"
                aria-label="Close editor"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStore} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                  Store Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="e.g. APU Bean & Leaf Cafe"
                  className="w-full h-11 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] outline-none text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                    Short Map Label
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={formState.shortName}
                    onChange={(e) => setFormState({ ...formState, shortName: e.target.value })}
                    placeholder="e.g. Bean Cafe"
                    className="w-full h-11 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] outline-none text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                    Campus Zone
                  </label>
                  <select
                    value={formState.zone}
                    onChange={(e) =>
                      setFormState({ ...formState, zone: e.target.value as Station['zone'] })
                    }
                    className="w-full h-11 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] outline-none text-xs font-semibold text-[#16201B] dark:text-[#F6F1E7]"
                  >
                    {zoneOptions.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                  Exact Location / Floor / Block *
                </label>
                <input
                  type="text"
                  required
                  maxLength={200}
                  value={formState.address}
                  onChange={(e) => setFormState({ ...formState, address: e.target.value })}
                  placeholder="e.g. Block B, Level 3, Next to Main Cashier"
                  className="w-full h-11 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] outline-none text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]/70"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 items-end">
                <div>
                  <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                    Opening Hours
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    disabled={formState.is24Hours}
                    value={formState.is24Hours ? '24 Hours Open' : formState.hours}
                    onChange={(e) => setFormState({ ...formState, hours: e.target.value })}
                    placeholder="08:00 AM – 09:00 PM"
                    className="w-full h-11 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] disabled:bg-[#EFE7D6]/60 dark:disabled:bg-[#233028]/60 outline-none text-xs text-[#16201B] dark:text-[#F6F1E7]"
                  />
                </div>
                <label className="h-11 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formState.is24Hours}
                    onChange={(e) =>
                      setFormState({ ...formState, is24Hours: e.target.checked })
                    }
                    className="accent-[#1F5C3F] w-4 h-4"
                  />
                  <span className="text-xs font-bold text-[#16201B] dark:text-[#F6F1E7]">Open 24/7</span>
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                    Distance (m)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50000}
                    value={formState.distanceMeters}
                    onChange={(e) =>
                      setFormState({ ...formState, distanceMeters: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] outline-none text-xs text-[#16201B] dark:text-[#F6F1E7]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                    Bags Ready
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={formState.availableBags}
                    onChange={(e) =>
                      setFormState({ ...formState, availableBags: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] outline-none text-xs text-[#16201B] dark:text-[#F6F1E7]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                    Bag Capacity
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={formState.totalBags}
                    onChange={(e) =>
                      setFormState({ ...formState, totalBags: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] outline-none text-xs text-[#16201B] dark:text-[#F6F1E7]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7] mb-1">
                  Store Tags / Services (comma separated)
                </label>
                <input
                  type="text"
                  value={formState.featuresText}
                  onChange={(e) => setFormState({ ...formState, featuresText: e.target.value })}
                  placeholder="Cashier QR +50 Pts, RM1-RM5 Discounts, Express Drop"
                  className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] focus:border-[#1F5C3F] dark:focus:border-[#A9C7B3] outline-none text-xs text-[#16201B] dark:text-[#F6F1E7]"
                />
              </div>

              {/* Interactive Tap-to-Place Map Pin Picker */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-[#16201B] dark:text-[#F6F1E7]">
                    Map Pin Position (Tap map to move)
                  </label>
                  <span className="text-[10px] font-semibold text-[#1F5C3F] dark:text-[#A9C7B3]">
                    X: {formState.x}% • Y: {formState.y}%
                  </span>
                </div>
                <div
                  onClick={handleMapPickerClick}
                  className="relative w-full h-36 rounded-2xl bg-[#C3D8C9]/55 dark:bg-[#16201B] border-2 border-dashed border-[#A9C7B3] dark:border-[#2E7050] overflow-hidden cursor-crosshair select-none"
                >
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                  >
                    <rect x="4" y="6" width="38" height="32" rx="6" fill={isDark ? '#1D2B24' : '#A9C7B3'} />
                    <rect x="52" y="10" width="42" height="28" rx="6" fill={isDark ? '#1D2B24' : '#A9C7B3'} />
                    <rect x="10" y="54" width="46" height="36" rx="6" fill={isDark ? '#1D2B24' : '#A9C7B3'} />
                    <rect x="64" y="56" width="30" height="34" rx="6" fill={isDark ? '#1D2B24' : '#A9C7B3'} />
                    <path d="M0 46 Q 48 42, 100 48" stroke={isDark ? '#16201B' : '#F6F1E7'} strokeWidth="4.5" fill="none" />
                    <path d="M48 0 L 48 100" stroke={isDark ? '#16201B' : '#F6F1E7'} strokeWidth="4" fill="none" />
                  </svg>
                  <span className="absolute top-1.5 left-2 text-[8px] font-bold uppercase text-[#1F5C3F]/55 dark:text-[#A9C7B3]/50 pointer-events-none">
                    Residential
                  </span>
                  <span className="absolute top-1.5 right-2 text-[8px] font-bold uppercase text-[#1F5C3F]/55 dark:text-[#A9C7B3]/50 pointer-events-none">
                    Student Center
                  </span>
                  <span className="absolute bottom-1.5 left-2 text-[8px] font-bold uppercase text-[#1F5C3F]/55 dark:text-[#A9C7B3]/50 pointer-events-none">
                    Main Campus
                  </span>
                  <span className="absolute bottom-1.5 right-2 text-[8px] font-bold uppercase text-[#1F5C3F]/55 dark:text-[#A9C7B3]/50 pointer-events-none">
                    Sports Arena
                  </span>

                  <div
                    style={{ left: `${formState.x}%`, top: `${formState.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#F2C14E] border-2 border-[#F6F1E7] text-[#16201B] flex items-center justify-center shadow-md ring-4 ring-[#F2C14E]/30">
                      <Store className="w-3.5 h-3.5" />
                    </span>
                    <span className="mt-0.5 px-1.5 py-0.5 rounded bg-[#16201B] text-[#F6F1E7] text-[8px] font-bold whitespace-nowrap">
                      {formState.shortName || formState.name || 'New Store'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setIsEditorOpen(false)}
                  className="flex-1 py-3 rounded-full bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-bold text-[#2E4036] dark:text-[#C3D8C9] hover:bg-[#EFE7D6] dark:hover:bg-[#174A32]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 py-3 rounded-full bg-[#1F5C3F] hover:bg-[#174A32] dark:bg-[#2E7050] dark:hover:bg-[#1F5C3F] disabled:opacity-50 text-[#F6F1E7] text-xs font-bold shadow-tactile-sm"
                >
                  {isSaving
                    ? 'Saving...'
                    : editingStationId
                    ? 'Save Changes'
                    : 'Add Store Location'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Delete Confirmation Modal */}
      {isCurrentUserAdmin && storePendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#16201B]/65 backdrop-blur-xs p-4"
          onClick={() => !isDeleting && setStorePendingDelete(null)}
        >
          <div
            className="w-full max-w-sm rounded-[24px] bg-[#F6F1E7] dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#ffdad6] dark:bg-[#3A1617] text-[#ba1a1a] dark:text-[#FFB4AB] flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#16201B] dark:text-[#F6F1E7]">Remove Store Location?</h3>
                <p className="text-xs text-[#2E4036] dark:text-[#C3D8C9] mt-0.5">
                  <strong>{storePendingDelete.name}</strong> will be removed for all users immediately.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setStorePendingDelete(null)}
                className="flex-1 py-2.5 rounded-full bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-bold text-[#2E4036] dark:text-[#C3D8C9]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-full bg-[#ba1a1a] hover:bg-[#93000a] disabled:opacity-50 text-white text-xs font-bold"
              >
                {isDeleting ? 'Removing...' : 'Remove Store'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
