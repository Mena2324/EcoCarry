import React, { useState } from 'react';
import { useGreenBag } from '../context/GreenBagContext';
import {
  Users,
  Trophy,
  Flame,
  Award,
  TreePine,
  ShieldCheck,
  CheckCircle,
  Megaphone,
  Calendar,
  Zap,
} from 'lucide-react';
import { INITIAL_LEADERBOARD } from '../data/mockData';

export const CommunityView: React.FC = () => {
  const { badges, campusMetrics, events } = useGreenBag();
  const [activeLeaderboardTab, setActiveLeaderboardTab] = useState<'individual' | 'faculty'>('individual');

  const facultyRankings = [
    { faculty: 'School of Technology & AI', bags: 42100, activeStudents: 1120, rank: 1 },
    { faculty: 'Faculty of Business & Management', bags: 38400, activeStudents: 980, rank: 2 },
    { faculty: 'School of Design & Creative Arts', bags: 29800, activeStudents: 740, rank: 3 },
    { faculty: 'Faculty of Engineering', bags: 22100, activeStudents: 610, rank: 4 },
    { faculty: 'International Relations & Law', bags: 15890, activeStudents: 390, rank: 5 },
  ];

  const visibleEvents = events.filter((e) => e.status !== 'ended');

  return (
    <div className="space-y-6 pb-[calc(7.5rem+env(safe-area-inset-bottom,0px))] pt-2">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-xs font-bold text-[#2E4036] dark:text-[#C3D8C9] uppercase tracking-wider">
            Campus Green Pulse
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#16201B] dark:text-[#F6F1E7] tracking-tight truncate">
            Collective Impact &amp; Ranks
          </h1>
        </div>
        <div className="flex items-center gap-1.5 bg-[#C3D8C9]/55 dark:bg-[#174A32] border border-[#A9C7B3]/70 dark:border-[#2E7050] px-3 py-1.5 rounded-full text-xs font-bold text-[#1F5C3F] dark:text-[#A9C7B3] shadow-tactile-sm shrink-0">
          <Users className="w-4 h-4 text-[#2E7050] dark:text-[#8DBF4C]" />
          <span>{campusMetrics.activeCampusers.toLocaleString()} Active</span>
        </div>
      </div>

      {/* University-wide Impact Metric Hero (Rainforest #1F5C3F + Pandan #8DBF4C / Light sage #C3D8C9) */}
      <div className="rounded-[22px] bg-[#1F5C3F] dark:bg-[#174A32] border border-[#2E7050] text-[#F6F1E7] p-5 shadow-tactile-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#8DBF4C]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] font-bold uppercase tracking-wider bg-white/15 px-2.5 py-1 rounded-full text-[#C3D8C9]">
            All-Time APU Diversion
          </span>
          <span className="text-xs text-[#C3D8C9] font-medium">Updated Live</span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-xs text-[#A9C7B3] font-semibold block">Total Bags Diverted</span>
            <span className="text-3xl font-extrabold text-[#F6F1E7] tracking-tight">
              {campusMetrics.totalBagsEliminated.toLocaleString()}
            </span>
            <span className="text-[10px] text-[#C3D8C9]/80 block mt-1">Single-use bags avoided</span>
          </div>

          <div className="border-l border-white/20 pl-4">
            <span className="text-xs text-[#A9C7B3] font-semibold block">CO₂ Prevented</span>
            <span className="text-2xl font-extrabold text-[#F6F1E7] tracking-tight">
              {campusMetrics.co2AvoidedKg.toLocaleString()} kg
            </span>
            <div className="flex items-center gap-1 text-[11px] text-[#8DBF4C] mt-1 font-semibold">
              <TreePine className="w-3.5 h-3.5" />
              <span>≈ {campusMetrics.treesEquivalent} Trees planted</span>
            </div>
          </div>
        </div>
      </div>

      {/* Campus Eco Campaigns & Events List */}
      {visibleEvents.length > 0 && (
        <div className="rounded-[20px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-4 shadow-tactile-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#1F5C3F] dark:text-[#A9C7B3]" />
              <h2 className="text-base font-extrabold text-[#16201B] dark:text-[#F6F1E7]">Campus Eco Campaigns</h2>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#C3D8C9]/65 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3]">
              Active & Upcoming
            </span>
          </div>

          <div className="space-y-2.5">
            {visibleEvents.map((ev) => {
              const isLive =
                ev.status === 'active' ||
                (ev.isPublished && ev.status !== 'ended') ||
                (ev.status === 'scheduled' &&
                  new Date(ev.scheduledStart) <= new Date() &&
                  new Date(ev.scheduledEnd) >= new Date());

              return (
                <div
                  key={ev.id}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    isLive
                      ? 'bg-[#F6F1E7] dark:bg-[#22342B] border-[#8DBF4C] dark:border-[#8DBF4C]/55 shadow-tactile-sm'
                      : 'bg-[#F6F1E7]/70 dark:bg-[#22342B]/70 border-[#DDD4C1] dark:border-[#2E4238]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                        {isLive ? (
                          <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#C3D8C9]/65 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#8DBF4C]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#8DBF4C] animate-pulse" />
                            LIVE NOW
                          </span>
                        ) : (
                          <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#F6F1E7] dark:bg-[#1D2B24] text-[#55665D] dark:text-[#A9C7B3] border border-[#DDD4C1] dark:border-[#2E4238]">
                            UPCOMING
                          </span>
                        )}
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#EFE7D6] dark:bg-[#233028] text-[#1F5C3F] dark:text-[#A9C7B3]">
                          {ev.badgeText}
                        </span>
                        {ev.multiplier > 1 && (
                          <span className="text-[9px] font-bold text-[#8F6500] dark:text-[#F2C14E] flex items-center gap-0.5">
                            <Zap className="w-3 h-3 fill-[#F2C14E] text-[#F2C14E]" />
                            {ev.multiplier}x Points
                          </span>
                        )}
                      </div>
                      <h3 className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7]">{ev.title}</h3>
                      <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] mt-0.5 leading-relaxed">
                        {ev.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 pt-2 border-t border-[#DDD4C1]/80 dark:border-[#2E4238] flex items-center justify-between text-[10px] text-[#55665D] dark:text-[#A9C7B3]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#1F5C3F] dark:text-[#A9C7B3]" />
                      {new Date(ev.scheduledStart).toLocaleDateString()} – {new Date(ev.scheduledEnd).toLocaleDateString()}
                    </span>
                    <span className="font-semibold text-[#1F5C3F] dark:text-[#8DBF4C]">Bonus: +{ev.bonusPoints} pts</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Campus Leaderboard Section */}
      <div className="rounded-[20px] bg-white/80 dark:bg-[#1D2B24] border border-[#DDD4C1] dark:border-[#2E4238] p-4 shadow-tactile-sm">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#8F6500] dark:text-[#F2C14E]" />
            <h2 className="text-base font-extrabold text-[#16201B] dark:text-[#F6F1E7]">Leaderboard</h2>
          </div>

          {/* Toggle pill */}
          <div className="flex items-center bg-[#C3D8C9]/55 dark:bg-[#174A32] p-0.5 rounded-full border border-[#DDD4C1] dark:border-[#2E4238]">
            <button
              onClick={() => setActiveLeaderboardTab('individual')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                activeLeaderboardTab === 'individual'
                  ? 'bg-[#1F5C3F] text-[#F6F1E7] shadow-sm'
                  : 'text-[#2E4036] dark:text-[#C3D8C9] hover:text-[#1F5C3F] dark:hover:text-[#A9C7B3]'
              }`}
            >
              Students
            </button>
            <button
              onClick={() => setActiveLeaderboardTab('faculty')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                activeLeaderboardTab === 'faculty'
                  ? 'bg-[#1F5C3F] text-[#F6F1E7] shadow-sm'
                  : 'text-[#2E4036] dark:text-[#C3D8C9] hover:text-[#1F5C3F] dark:hover:text-[#A9C7B3]'
              }`}
            >
              Faculties
            </button>
          </div>
        </div>

        {activeLeaderboardTab === 'individual' ? (
          <div className="divide-y divide-[#DDD4C1] dark:divide-[#2E4238]">
            {INITIAL_LEADERBOARD.map((item) => {
              const isCurrentUser = item.name.includes('You');
              return (
                <div
                  key={item.rank}
                  className={`py-3 flex items-center justify-between gap-2 px-2 rounded-xl transition-colors ${
                    isCurrentUser ? 'bg-[#EFE7D6] dark:bg-[#233028] font-bold' : ''
                  }`}
                >
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                        item.rank === 1
                          ? 'bg-[#F2C14E] text-[#16201B]'
                          : item.rank === 2
                          ? 'bg-[#C3D8C9] text-[#16201B]'
                          : item.rank === 3
                          ? 'bg-[#EFE7D6] text-[#16201B] border border-[#DDD4C1]'
                          : 'text-[#55665D] dark:text-[#A9C7B3]'
                      }`}
                    >
                      {item.rank}
                    </span>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-[#16201B] dark:text-[#F6F1E7] block truncate">
                        {item.name}
                      </span>
                      <span className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] block truncate">{item.faculty}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-extrabold text-[#1F5C3F] dark:text-[#8DBF4C] block">
                      {item.bags} bags
                    </span>
                    <span className="text-[10px] text-[#8F6500] dark:text-[#F2C14E] font-semibold flex items-center gap-0.5 justify-end">
                      <Flame className="w-3 h-3 fill-[#F2C14E] text-[#F2C14E]" /> {item.streak}d streak
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="divide-y divide-[#DDD4C1] dark:divide-[#2E4238]">
            {facultyRankings.map((fac) => (
              <div key={fac.rank} className="py-3 flex items-center justify-between px-2">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold ${
                      fac.rank === 1
                        ? 'bg-[#F2C14E] text-[#16201B]'
                        : 'bg-[#C3D8C9]/65 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3]'
                    }`}
                  >
                    #{fac.rank}
                  </span>
                  <div>
                    <span className="text-xs font-bold text-[#16201B] dark:text-[#F6F1E7] block">
                      {fac.faculty}
                    </span>
                    <span className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9]">
                      {fac.activeStudents} active students
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-extrabold text-[#1F5C3F] dark:text-[#8DBF4C] block">
                    {fac.bags.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-[#55665D] dark:text-[#A9C7B3]">bags saved</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sustainability Badges & Achievements */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-[#16201B] dark:text-[#F6F1E7] tracking-tight">
            Sustainability Badges
          </h2>
          <span className="text-xs text-[#1F5C3F] dark:text-[#8DBF4C] font-bold">
            {badges.filter((b) => b.unlocked).length} of {badges.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {badges.map((badge) => (
            <div
              key={badge.id}
              className={`p-3.5 rounded-[20px] border transition-all ${
                badge.unlocked
                  ? 'bg-white/80 dark:bg-[#1D2B24] border-[#DDD4C1] dark:border-[#2E4238] shadow-tactile-sm'
                  : 'bg-white/45 dark:bg-[#1D2B24]/60 border-dashed border-[#DDD4C1] dark:border-[#2E4238] opacity-75'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                    badge.unlocked
                      ? 'bg-[#EFE7D6] dark:bg-[#233028] text-[#8F6500] dark:text-[#F2C14E] border border-[#DDD4C1] dark:border-[#F2C14E]/40'
                      : 'bg-[#C3D8C9]/45 dark:bg-[#174A32]/60 text-[#55665D] dark:text-[#A9C7B3]'
                  }`}
                >
                  <Award className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7]">{badge.name}</h3>
                    {badge.unlocked ? (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#C3D8C9]/65 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#8DBF4C] flex items-center gap-0.5">
                        <CheckCircle className="w-3 h-3" /> Unlocked
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold text-[#55665D] dark:text-[#A9C7B3]">
                        {badge.progress} / {badge.total}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#2E4036] dark:text-[#C3D8C9] mt-0.5">{badge.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hygiene & Sanitization Pledge */}
      <div className="rounded-[20px] bg-[#C3D8C9]/45 dark:bg-[#174A32] border border-[#A9C7B3]/60 dark:border-[#2E7050] p-4 text-xs">
        <div className="flex items-center gap-2 mb-1.5 font-bold text-[#1F5C3F] dark:text-[#A9C7B3]">
          <ShieldCheck className="w-4 h-4 text-[#2E7050] dark:text-[#8DBF4C]" />
          <span>EcoCarry Hygiene Guarantee</span>
        </div>
        <p className="text-[#2E4036] dark:text-[#C3D8C9] text-[11px] leading-relaxed">
          Every bag deposited into an APU return station undergoes automated medical-grade UV-C
          sterilization and weekly certified laundering before returning to circulation.
        </p>
      </div>
    </div>
  );
};
