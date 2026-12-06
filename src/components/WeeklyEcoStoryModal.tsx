import React, { useEffect, useState, useRef } from 'react';
import confetti from 'canvas-confetti';
import { useGreenBag } from '../context/GreenBagContext';
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Leaf,
  Sparkles,
  CheckCircle2,
  Pencil,
  RotateCcw,
} from 'lucide-react';

export const WeeklyEcoStoryModal: React.FC = () => {
  const {
    weeklyStories,
    currentWeeklyStory,
    isWeeklyStoryOpen,
    setIsWeeklyStoryOpen,
    markWeeklyStorySeen,
    isCurrentUserAdmin,
    hasCustomWeeklyStory,
    saveCustomWeeklyStory,
    clearCustomWeeklyStory,
    showToast,
  } = useGreenBag();

  const [selectedStoryId, setSelectedStoryId] = useState<string>(currentWeeklyStory.id);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [progress, setProgress] = useState(0); // 0 to 100
  const [isPaused, setIsPaused] = useState(false);
  const [isVoiceOn, setIsVoiceOn] = useState(false);
  const [pledgeTaken, setPledgeTaken] = useState(false);

  // Admin editor drawer inside modal
  const [isAdminEditOpen, setIsAdminEditOpen] = useState(false);
  const [editWeekLabel, setEditWeekLabel] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editCharacter, setEditCharacter] = useState('');
  const [editThought, setEditThought] = useState('');
  const [editFact, setEditFact] = useState('');
  const [isSavingStory, setIsSavingStory] = useState(false);

  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);

  const activeStory =
    weeklyStories.find((s) => s.id === selectedStoryId) || currentWeeklyStory;
  const scenes = activeStory.scenes;
  const currentScene = scenes[sceneIndex] || scenes[0];

  // Reset to current week story whenever modal opens
  useEffect(() => {
    if (isWeeklyStoryOpen) {
      setSelectedStoryId(currentWeeklyStory.id);
      setSceneIndex(0);
      setProgress(0);
      setIsPaused(false);
      setPledgeTaken(false);
      setIsAdminEditOpen(false);
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [isWeeklyStoryOpen, currentWeeklyStory.id]);

  // Optional Web Speech voiceover per scene when voice is toggled ON
  useEffect(() => {
    if (!isWeeklyStoryOpen || !isVoiceOn || isPaused || isAdminEditOpen) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && currentScene) {
      try {
        window.speechSynthesis.cancel();
        const text = `${currentScene.speaker} says: ${currentScene.caption.replace(/"/g, '')}`;
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.98;
        utter.pitch = 1.05;
        window.speechSynthesis.speak(utter);
      } catch {
        // ignore speech synthesis errors
      }
    }
  }, [isWeeklyStoryOpen, isVoiceOn, isPaused, isAdminEditOpen, sceneIndex, activeStory.id]);

  // Scene timeline progress loop
  useEffect(() => {
    if (!isWeeklyStoryOpen || isPaused || isAdminEditOpen || !currentScene) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    lastTickRef.current = performance.now();
    const duration = currentScene.durationMs || 5500;

    const tick = (now: number) => {
      const dt = now - lastTickRef.current;
      lastTickRef.current = now;

      setProgress((prev) => {
        const next = prev + (dt / duration) * 100;
        if (next >= 100) {
          if (sceneIndex < scenes.length - 1) {
            setSceneIndex((idx) => idx + 1);
            return 0;
          } else {
            // Loop gently or hold at finale
            setIsPaused(true);
            return 100;
          }
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isWeeklyStoryOpen, isPaused, isAdminEditOpen, sceneIndex, scenes.length, currentScene]);

  if (!isWeeklyStoryOpen) return null;

  const handleClose = () => {
    markWeeklyStorySeen();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsWeeklyStoryOpen(false);
  };

  const handlePrevScene = () => {
    if (sceneIndex > 0) {
      setSceneIndex((i) => i - 1);
      setProgress(0);
      setIsPaused(false);
    } else {
      setProgress(0);
    }
  };

  const handleNextScene = () => {
    if (sceneIndex < scenes.length - 1) {
      setSceneIndex((i) => i + 1);
      setProgress(0);
      setIsPaused(false);
    } else {
      handleTakePledge();
    }
  };

  const handleSelectEpisode = (id: string) => {
    setSelectedStoryId(id);
    setSceneIndex(0);
    setProgress(0);
    setIsPaused(false);
    setPledgeTaken(false);
  };

  const handleTakePledge = () => {
    setPledgeTaken(true);
    markWeeklyStorySeen();
    try {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.7 },
        colors: ['#186049', '#4A943E', '#D98327', '#ECE8AF'],
      });
    } catch {
      // ignore
    }
    showToast('Plastic-free pledge active! Carry your EcoCarry bag this week.', 'success');
    setTimeout(() => {
      setIsWeeklyStoryOpen(false);
    }, 850);
  };

  const openAdminCustomize = () => {
    setIsPaused(true);
    setEditWeekLabel(activeStory.weekLabel);
    setEditTitle(activeStory.title);
    setEditCharacter(activeStory.characterName);
    setEditThought(activeStory.thoughtOfTheWeek);
    setEditFact(activeStory.impactFact);
    setIsAdminEditOpen(true);
  };

  const handleSaveCustomStory = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingStory(true);
    const ok = await saveCustomWeeklyStory({
      weekLabel: editWeekLabel,
      title: editTitle,
      characterName: editCharacter,
      thoughtOfTheWeek: editThought,
      impactFact: editFact,
    });
    setIsSavingStory(false);
    if (ok) {
      setIsAdminEditOpen(false);
      setSelectedStoryId('week-custom-featured');
      setSceneIndex(0);
      setProgress(0);
      setIsPaused(false);
    }
  };

  const motionClass =
    currentScene.motion === 'zoomIn'
      ? 'animate-story-zoom-in'
      : currentScene.motion === 'zoomOut'
      ? 'animate-story-zoom-out'
      : currentScene.motion === 'panRight'
      ? 'animate-story-pan-right'
      : 'animate-story-pan-left';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-[420px] h-[90vh] max-h-[760px] rounded-[28px] overflow-hidden bg-[#0e2a20] text-white shadow-2xl border border-white/15 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Animated Video Stage */}
        <div className="relative flex-1 overflow-hidden">
          {/* Animated Scene Artwork */}
          <img
            key={`${activeStory.id}-${currentScene.id}`}
            src={currentScene.image}
            alt={`${activeStory.characterName} — ${currentScene.speaker}`}
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover ${
              isPaused ? '' : motionClass
            }`}
          />

          {/* Subtle Floating Eco Leaves Overlay */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <Leaf
              className="w-5 h-5 text-[#93d8bb]/70 absolute bottom-28 left-8 animate-story-leaf"
              style={{ animationDelay: '0s' }}
            />
            <Leaf
              className="w-4 h-4 text-[#ECE8AF]/70 absolute bottom-40 right-10 animate-story-leaf"
              style={{ animationDelay: '1.6s' }}
            />
            <Sparkles
              className="w-4 h-4 text-[#93d8bb]/60 absolute top-28 right-12 animate-story-leaf"
              style={{ animationDelay: '2.7s' }}
            />
          </div>

          {/* Contrast Scrims (Top + Bottom) */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/90 pointer-events-none" />

          {/* Tap Left / Right Invisible Navigation Zones */}
          <div className="absolute inset-x-0 top-24 bottom-48 flex z-10">
            <button
              type="button"
              onClick={handlePrevScene}
              aria-label="Previous scene"
              className="w-1/3 h-full focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume story' : 'Pause story'}
              className="w-1/3 h-full focus:outline-none"
            />
            <button
              type="button"
              onClick={handleNextScene}
              aria-label="Next scene"
              className="w-1/3 h-full focus:outline-none"
            />
          </div>

          {/* Top Controls & Reels Progress Segments */}
          <div className="relative z-20 p-3.5 space-y-2.5">
            {/* Progress Bars */}
            <div className="grid grid-cols-4 gap-1.5">
              {scenes.map((sc, idx) => {
                const fill =
                  idx < sceneIndex ? 100 : idx === sceneIndex ? progress : 0;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      setSceneIndex(idx);
                      setProgress(0);
                      setIsPaused(false);
                    }}
                    aria-label={`Jump to scene ${idx + 1}`}
                    className="h-1.5 rounded-full bg-white/30 overflow-hidden"
                  >
                    <div
                      className="h-full bg-[#93d8bb] rounded-full transition-none"
                      style={{ width: `${fill}%` }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Header Info & Action Buttons */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-full bg-[#186049] border border-[#93d8bb]/50 flex items-center justify-center shrink-0">
                  <Leaf className="w-4 h-4 text-[#93d8bb]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-[#93d8bb] truncate">
                    {activeStory.weekLabel}
                  </p>
                  <p className="text-xs font-extrabold text-white truncate">
                    {activeStory.title}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {isCurrentUserAdmin && (
                  <button
                    type="button"
                    onClick={openAdminCustomize}
                    title="Customize Weekly Thought"
                    className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
                    aria-label="Edit weekly story"
                  >
                    <Pencil className="w-4 h-4 text-[#ECE8AF]" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsVoiceOn((v) => !v)}
                  title={isVoiceOn ? 'Mute narration' : 'Turn on voice narration'}
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
                  aria-label={isVoiceOn ? 'Mute narration' : 'Enable narration'}
                >
                  {isVoiceOn ? (
                    <Volume2 className="w-4 h-4 text-[#93d8bb]" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-white/80" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsPaused((p) => !p)}
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
                  aria-label={isPaused ? 'Play' : 'Pause'}
                >
                  {isPaused ? (
                    <Play className="w-4 h-4 text-white fill-white" />
                  ) : (
                    <Pause className="w-4 h-4 text-white" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
                  aria-label="Close weekly story"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>

            {/* Episode Switcher Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              {weeklyStories.map((ep) => {
                const selected = ep.id === activeStory.id;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => handleSelectEpisode(ep.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap transition-colors ${
                      selected
                        ? 'bg-[#ECE8AF] text-[#14261C]'
                        : 'bg-black/40 text-white/80 hover:bg-black/60'
                    }`}
                  >
                    {ep.weekNumber === 0 ? 'Featured' : `Week ${ep.weekNumber}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Story Captions, Thought & Controls */}
          <div className="absolute inset-x-0 bottom-0 z-20 p-4 space-y-3">
            {/* Character Dialogue Card */}
            <div className="rounded-2xl bg-black/55 backdrop-blur-md border border-white/15 p-3.5">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-extrabold text-[#93d8bb] uppercase tracking-wider">
                  {currentScene.speaker} · Scene {sceneIndex + 1}/{scenes.length}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrevScene}
                    className="p-1 rounded-full hover:bg-white/15 text-white/80"
                    aria-label="Previous scene"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextScene}
                    className="p-1 rounded-full hover:bg-white/15 text-white/80"
                    aria-label="Next scene"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm font-semibold text-white leading-snug">
                {currentScene.caption}
              </p>
            </div>

            {/* Thought of the Week Box */}
            <div className="rounded-2xl bg-[#186049]/90 border border-[#93d8bb]/30 px-3.5 py-2.5">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#ECE8AF]">
                Thought of the Week
              </p>
              <p className="text-xs text-[#FAF9F5] mt-0.5 leading-snug">
                {activeStory.thoughtOfTheWeek}
              </p>
              <p className="text-[10px] font-semibold text-[#93d8bb] mt-1">
                {activeStory.impactFact}
              </p>
            </div>

            {/* Bottom CTA */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-3 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold text-white transition-colors"
              >
                Skip
              </button>
              <button
                type="button"
                onClick={handleTakePledge}
                className="flex-1 py-3 px-4 rounded-full bg-[#ECE8AF] hover:bg-white text-[#14261C] text-xs font-extrabold flex items-center justify-center gap-2 shadow-lg active:scale-[0.99] transition-all"
              >
                {pledgeTaken ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#186049]" />
                    <span>Plastic-Free Pledge Active!</span>
                  </>
                ) : (
                  <>
                    <Leaf className="w-4 h-4 text-[#186049]" />
                    <span>No Plastic Bags This Week</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Admin Customize Weekly Story & Thought Drawer */}
        {isCurrentUserAdmin && isAdminEditOpen && (
          <div className="absolute inset-0 z-30 bg-[#FAF9F5] text-[#14261C] p-5 overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[#E2DEC2]">
                <div>
                  <h3 className="text-sm font-extrabold">Customize Weekly Eco Thought</h3>
                  <p className="text-[11px] text-[#707974]">
                    Shown automatically when students open the app
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAdminEditOpen(false)}
                  className="p-2 rounded-full text-[#707974] hover:bg-[#def3e3]"
                  aria-label="Close customizer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveCustomStory} className="mt-4 space-y-3">
                <div>
                  <label className="block text-[11px] font-bold mb-1">Week Label</label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={editWeekLabel}
                    onChange={(e) => setEditWeekLabel(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2DEC2] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold mb-1">Story Title *</label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2DEC2] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold mb-1">Characters</label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={editCharacter}
                    onChange={(e) => setEditCharacter(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2DEC2] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold mb-1">Thought of the Week *</label>
                  <textarea
                    required
                    rows={3}
                    maxLength={240}
                    value={editThought}
                    onChange={(e) => setEditThought(e.target.value)}
                    className="w-full p-3 rounded-xl bg-white border border-[#E2DEC2] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold mb-1">Planet Impact Fact</label>
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={editFact}
                    onChange={(e) => setEditFact(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2DEC2] text-xs"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAdminEditOpen(false)}
                    className="flex-1 py-2.5 rounded-full bg-white border border-[#E2DEC2] text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingStory}
                    className="flex-1 py-2.5 rounded-full bg-[#186049] text-white text-xs font-bold"
                  >
                    {isSavingStory ? 'Saving...' : 'Publish Weekly Thought'}
                  </button>
                </div>

                {hasCustomWeeklyStory && (
                  <button
                    type="button"
                    onClick={async () => {
                      await clearCustomWeeklyStory();
                      setIsAdminEditOpen(false);
                    }}
                    className="w-full py-2 rounded-full text-xs font-bold text-[#ba1a1a] hover:bg-[#ffdad6]/50 flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Revert to Auto Weekly Rotation</span>
                  </button>
                )}
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
