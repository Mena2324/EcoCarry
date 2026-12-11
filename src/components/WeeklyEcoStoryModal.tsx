import React, { useEffect, useState, useRef } from 'react';
import confetti from 'canvas-confetti';
import { useGreenBag } from '../context/GreenBagContext';
import { EcoStoryScene, StoryArtKey, WeeklyEcoStory } from '../types/greenbag';
import { STORY_ART_OPTIONS, getStoryArtByKey } from '../data/mockData';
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
  Plus,
  Trash2,
  ArrowLeft,
} from 'lucide-react';

interface StorySceneDraft {
  id: string;
  artKey: StoryArtKey;
  speaker: string;
  caption: string;
  durationMs: number;
  motion: EcoStoryScene['motion'];
}

interface StoryFormDraft {
  weekNumber: number;
  weekLabel: string;
  title: string;
  characterName: string;
  thoughtOfTheWeek: string;
  impactFact: string;
  scenes: StorySceneDraft[];
}

const createEmptyScene = (idx: number, defaultSpeaker = 'EcoCarry Squad'): StorySceneDraft => {
  const keys: StoryArtKey[] = ['campus', 'ocean', 'groceries', 'planet'];
  const motions: EcoStoryScene['motion'][] = ['zoomIn', 'panRight', 'zoomOut', 'panLeft'];
  return {
    id: `scene-${Date.now().toString(36)}-${idx}`,
    artKey: keys[idx % keys.length],
    speaker: defaultSpeaker,
    caption: '',
    durationMs: 5500,
    motion: motions[idx % motions.length],
  };
};

const createEmptyStoryForm = (nextWeekNo: number): StoryFormDraft => ({
  weekNumber: nextWeekNo,
  weekLabel: nextWeekNo === 0 ? 'Featured · Eco Story' : `Week ${nextWeekNo} · Eco Story`,
  title: '',
  characterName: 'Maya & Leo',
  thoughtOfTheWeek: '',
  impactFact: '1 reusable cotton bag replaces over 300 single-use plastic bags every year.',
  scenes: [
    {
      id: `scene-${Date.now().toString(36)}-1`,
      artKey: 'campus',
      speaker: 'Maya & Leo',
      caption: '',
      durationMs: 5500,
      motion: 'zoomIn',
    },
  ],
});

export const WeeklyEcoStoryModal: React.FC = () => {
  const {
    weeklyStories,
    currentWeeklyStory,
    isWeeklyStoryOpen,
    setIsWeeklyStoryOpen,
    weeklyStoryStartInManage,
    setWeeklyStoryStartInManage,
    markWeeklyStorySeen,
    isCurrentUserAdmin,
    isWeeklyStoriesInitializedInDb,
    addWeeklyStory,
    updateWeeklyStory,
    deleteWeeklyStory,
    resetWeeklyStoriesToDefault,
    showToast,
  } = useGreenBag();

  const [selectedStoryId, setSelectedStoryId] = useState<string>(
    currentWeeklyStory?.id || ''
  );
  const [sceneIndex, setSceneIndex] = useState(0);
  const [progress, setProgress] = useState(0); // 0 to 100
  const [isPaused, setIsPaused] = useState(false);
  const [isVoiceOn, setIsVoiceOn] = useState(false);
  const [pledgeTaken, setPledgeTaken] = useState(false);

  // Admin full manager drawer (list all / add / edit / delete)
  const [isAdminEditOpen, setIsAdminEditOpen] = useState(false);
  const [adminView, setAdminView] = useState<'list' | 'form'>('list');
  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);
  const [formDraft, setFormDraft] = useState<StoryFormDraft>(() =>
    createEmptyStoryForm(1)
  );
  const [isSavingStory, setIsSavingStory] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);

  const activeStory: WeeklyEcoStory | null =
    weeklyStories.find((s) => s.id === selectedStoryId) ||
    currentWeeklyStory ||
    weeklyStories[0] ||
    null;

  const scenes = activeStory?.scenes || [];
  const currentScene = scenes[sceneIndex] || scenes[0];

  // Reset modal state whenever opened or closed
  useEffect(() => {
    if (isWeeklyStoryOpen) {
      setSelectedStoryId(currentWeeklyStory?.id || weeklyStories[0]?.id || '');
      setSceneIndex(0);
      setProgress(0);
      setPledgeTaken(false);

      if (isCurrentUserAdmin && (weeklyStoryStartInManage || weeklyStories.length === 0)) {
        setIsPaused(true);
        setIsAdminEditOpen(true);
        if (weeklyStories.length === 0) {
          setEditingStoryId(null);
          setFormDraft(createEmptyStoryForm(1));
          setAdminView('form');
        } else {
          setAdminView('list');
        }
      } else {
        setIsPaused(false);
        setIsAdminEditOpen(false);
        setAdminView('list');
      }
      if (weeklyStoryStartInManage) {
        setWeeklyStoryStartInManage(false);
      }
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [isWeeklyStoryOpen]);

  // Keep selectedStoryId valid if episodes list updates after delete/add
  useEffect(() => {
    if (!isWeeklyStoryOpen) return;
    if (weeklyStories.length === 0) {
      if (isCurrentUserAdmin) {
        setIsAdminEditOpen(true);
        setIsPaused(true);
      }
      return;
    }
    if (!weeklyStories.some((s) => s.id === selectedStoryId)) {
      setSelectedStoryId(weeklyStories[0].id);
      setSceneIndex(0);
      setProgress(0);
    }
  }, [weeklyStories, selectedStoryId, isWeeklyStoryOpen, isCurrentUserAdmin]);

  // Optional Web Speech voiceover per scene when voice is toggled ON
  useEffect(() => {
    if (!isWeeklyStoryOpen || !isVoiceOn || isPaused || isAdminEditOpen || !activeStory) {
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
  }, [isWeeklyStoryOpen, isVoiceOn, isPaused, isAdminEditOpen, sceneIndex, activeStory?.id]);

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
  if (!activeStory && !isCurrentUserAdmin) return null;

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
        colors: ['#1F5C3F', '#8DBF4C', '#F2C14E', '#D7263D', '#EFE7D6'],
      });
    } catch {
      // ignore
    }
    showToast('Plastic-free pledge active! Carry your EcoCarry bag this week.', 'success');
    setTimeout(() => {
      setIsWeeklyStoryOpen(false);
    }, 850);
  };

  const openAdminManager = () => {
    setIsPaused(true);
    setAdminView('list');
    setIsAdminEditOpen(true);
  };

  const startAddStory = () => {
    const highestWeek = weeklyStories.reduce(
      (max, st) => Math.max(max, st.weekNumber || 0),
      0
    );
    setEditingStoryId(null);
    setFormDraft(createEmptyStoryForm(Math.min(100, highestWeek + 1)));
    setAdminView('form');
  };

  const startEditStory = (story: WeeklyEcoStory) => {
    setEditingStoryId(story.id);
    setFormDraft({
      weekNumber: story.weekNumber ?? 1,
      weekLabel: story.weekLabel,
      title: story.title,
      characterName: story.characterName,
      thoughtOfTheWeek: story.thoughtOfTheWeek,
      impactFact: story.impactFact,
      scenes: (story.scenes || []).slice(0, 6).map((sc, idx) => ({
        id: sc.id || `${story.id}-s${idx + 1}`,
        artKey: sc.artKey || 'campus',
        speaker: sc.speaker,
        caption: sc.caption,
        durationMs: sc.durationMs || 5500,
        motion: sc.motion || 'zoomIn',
      })),
    });
    setAdminView('form');
  };

  const handleSaveStoryForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDraft.title.trim() || !formDraft.thoughtOfTheWeek.trim()) {
      showToast('Please enter a story title and thought of the week.', 'warning');
      return;
    }

    setIsSavingStory(true);
    const preparedScenes: EcoStoryScene[] = formDraft.scenes.map((sc, idx) => ({
      id: sc.id || `s-${idx + 1}`,
      artKey: sc.artKey,
      image: getStoryArtByKey(sc.artKey),
      speaker: sc.speaker.trim() || formDraft.characterName.trim() || 'EcoCarry Squad',
      caption: sc.caption.trim() || formDraft.thoughtOfTheWeek.trim(),
      durationMs: sc.durationMs || 5500,
      motion: sc.motion,
    }));

    const payload: Omit<WeeklyEcoStory, 'id'> = {
      weekNumber: Number(formDraft.weekNumber) || 0,
      weekLabel:
        formDraft.weekLabel.trim() ||
        (Number(formDraft.weekNumber) === 0
          ? 'Featured Story'
          : `Week ${formDraft.weekNumber}`),
      title: formDraft.title.trim(),
      characterName: formDraft.characterName.trim() || 'Maya & Leo',
      thoughtOfTheWeek: formDraft.thoughtOfTheWeek.trim(),
      impactFact:
        formDraft.impactFact.trim() ||
        '1 reusable cotton bag replaces over 300 single-use plastic bags every year.',
      scenes: preparedScenes,
      isActive: true,
    };

    if (editingStoryId) {
      const ok = await updateWeeklyStory(editingStoryId, payload);
      setIsSavingStory(false);
      if (ok) {
        setSelectedStoryId(editingStoryId);
        setSceneIndex(0);
        setProgress(0);
        setAdminView('list');
      }
    } else {
      const createdId = await addWeeklyStory(payload);
      setIsSavingStory(false);
      if (createdId) {
        setSelectedStoryId(createdId);
        setSceneIndex(0);
        setProgress(0);
        setAdminView('list');
      }
    }
  };

  const handleDeleteStory = async (storyId: string) => {
    setDeletingId(storyId);
    await deleteWeeklyStory(storyId);
    setDeletingId(null);
  };

  const updateSceneDraft = (idx: number, patch: Partial<StorySceneDraft>) => {
    setFormDraft((prev) => ({
      ...prev,
      scenes: prev.scenes.map((sc, i) => (i === idx ? { ...sc, ...patch } : sc)),
    }));
  };

  const addSceneToDraft = () => {
    if (formDraft.scenes.length >= 4) return;
    setFormDraft((prev) => ({
      ...prev,
      scenes: [
        ...prev.scenes,
        createEmptyScene(prev.scenes.length, prev.characterName || 'EcoCarry Squad'),
      ],
    }));
  };

  const removeSceneFromDraft = (idx: number) => {
    if (formDraft.scenes.length <= 1) return;
    setFormDraft((prev) => ({
      ...prev,
      scenes: prev.scenes.filter((_, i) => i !== idx),
    }));
  };

  const motionClass =
    currentScene?.motion === 'zoomIn'
      ? 'animate-story-zoom-in'
      : currentScene?.motion === 'zoomOut'
      ? 'animate-story-zoom-out'
      : currentScene?.motion === 'panRight'
      ? 'animate-story-pan-right'
      : 'animate-story-pan-left';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:p-4"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-[420px] h-[86dvh] sm:h-[90dvh] max-h-[760px] rounded-[28px] overflow-hidden bg-[#174A32] text-[#F6F1E7] shadow-2xl border border-white/15 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Animated Video Stage (shown whenever an active story exists) */}
        {activeStory && currentScene && (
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
                className="w-5 h-5 text-[#C3D8C9]/75 absolute bottom-28 left-8 animate-story-leaf"
                style={{ animationDelay: '0s' }}
              />
              <Leaf
                className="w-4 h-4 text-[#F2C14E]/75 absolute bottom-40 right-10 animate-story-leaf"
                style={{ animationDelay: '1.6s' }}
              />
              <Sparkles
                className="w-4 h-4 text-[#8DBF4C]/70 absolute top-28 right-12 animate-story-leaf"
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
              <div
                className="grid gap-1.5"
                style={{
                  gridTemplateColumns: `repeat(${Math.max(1, scenes.length)}, minmax(0, 1fr))`,
                }}
              >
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
                        className="h-full bg-[#8DBF4C] rounded-full transition-none"
                        style={{ width: `${fill}%` }}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Header Info & Action Buttons */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-[#1F5C3F] border border-[#C3D8C9]/55 flex items-center justify-center shrink-0">
                    <Leaf className="w-4 h-4 text-[#C3D8C9]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-[#C3D8C9] truncate">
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
                      onClick={openAdminManager}
                      title="Manage Weekly Stories (Add, Edit, Delete)"
                      className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
                      aria-label="Manage weekly stories"
                    >
                      <Pencil className="w-4 h-4 text-[#F2C14E]" />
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
                      <Volume2 className="w-4 h-4 text-[#C3D8C9]" />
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
                          ? 'bg-[#F2C14E] text-[#16201B]'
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
            <div className="absolute inset-x-0 bottom-0 z-20 p-3.5 sm:p-4 space-y-2.5 sm:space-y-3">
              {/* Character Dialogue Card */}
              <div className="rounded-2xl bg-black/55 backdrop-blur-md border border-white/15 p-3.5">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-extrabold text-[#A9C7B3] uppercase tracking-wider">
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
              <div className="rounded-2xl bg-[#1F5C3F]/92 border border-[#A9C7B3]/35 px-3.5 py-2.5">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#F2C14E]">
                  Thought of the Week
                </p>
                <p className="text-xs text-[#F6F1E7] mt-0.5 leading-snug">
                  {activeStory.thoughtOfTheWeek}
                </p>
                <p className="text-[10px] font-semibold text-[#C3D8C9] mt-1">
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
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleTakePledge}
                  className="flex-1 py-3 px-4 rounded-full bg-[#F2C14E] hover:bg-[#F6F1E7] text-[#16201B] text-xs font-extrabold flex items-center justify-center gap-2 shadow-lg active:scale-[0.99] transition-all"
                >
                  {pledgeTaken ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#1F5C3F]" />
                      <span>Plastic-Free Pledge Active!</span>
                    </>
                  ) : (
                    <>
                      <Leaf className="w-4 h-4 text-[#1F5C3F]" />
                      <span>No Plastic Bags This Week</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Admin Full Manager: Add, Edit, Delete Weekly Eco Stories */}
        {isCurrentUserAdmin && isAdminEditOpen && (
          <div className="absolute inset-0 z-30 bg-[#F6F1E7] dark:bg-[#1D2B24] text-[#16201B] dark:text-[#F6F1E7] flex flex-col">
            {/* Manager Header */}
            <div className="p-4 border-b border-[#DDD4C1] dark:border-[#2E4238] bg-[#C3D8C9]/55 dark:bg-[#174A32] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {adminView === 'form' && weeklyStories.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setAdminView('list')}
                    className="w-9 h-9 rounded-full bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] flex items-center justify-center text-[#16201B] dark:text-[#F6F1E7] hover:bg-[#C3D8C9]/45 dark:hover:bg-[#1F5C3F] shrink-0"
                    aria-label="Back to story list"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold truncate">
                    {adminView === 'list'
                      ? 'Manage Weekly Eco Stories'
                      : editingStoryId
                      ? 'Edit Story Episode'
                      : 'Add New Story Episode'}
                  </h3>
                  <p className="text-[11px] text-[#55665D] dark:text-[#A9C7B3] truncate">
                    {adminView === 'list'
                      ? `${weeklyStories.length} story episode${weeklyStories.length === 1 ? '' : 's'} shown on Home`
                      : 'Configure story text, thought, and animated scenes'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {adminView === 'list' && (
                  <button
                    type="button"
                    onClick={startAddStory}
                    className="px-3 py-2 rounded-full bg-[#1F5C3F] dark:bg-[#2E7050] hover:bg-[#174A32] text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#C3D8C9]" />
                    <span>Add</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (weeklyStories.length === 0) {
                      handleClose();
                    } else {
                      setIsAdminEditOpen(false);
                      setIsPaused(false);
                    }
                  }}
                  className="w-9 h-9 rounded-full text-[#55665D] dark:text-[#A9C7B3] hover:bg-[#C3D8C9]/55 dark:hover:bg-[#1F5C3F] flex items-center justify-center"
                  aria-label="Close story manager"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Manager Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {adminView === 'list' ? (
                <>
                  {weeklyStories.length === 0 ? (
                    <div className="p-6 text-center rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] space-y-3">
                      <Leaf className="w-8 h-8 text-[#1F5C3F] dark:text-[#A9C7B3] mx-auto" />
                      <div>
                        <p className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7]">
                          No weekly eco stories published
                        </p>
                        <p className="text-[11px] text-[#55665D] dark:text-[#A9C7B3] mt-1">
                          Add a new story episode or restore the 4 built-in stories.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={startAddStory}
                        className="px-4 py-2.5 rounded-full bg-[#1F5C3F] dark:bg-[#2E7050] text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create First Story</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {weeklyStories.map((st) => (
                        <div
                          key={st.id}
                          className="rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] p-3 flex items-center gap-3 shadow-xs"
                        >
                          <img
                            src={st.scenes[0]?.image || getStoryArtByKey('campus')}
                            alt={st.title}
                            className="w-12 h-14 rounded-xl object-cover border border-[#DDD4C1] dark:border-[#2E4238] shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3] truncate">
                              {st.weekNumber === 0 ? 'Featured' : `Week ${st.weekNumber}`} · {st.scenes.length} scene{st.scenes.length === 1 ? '' : 's'}
                            </p>
                            <p className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7] truncate">
                              {st.title}
                            </p>
                            <p className="text-[11px] text-[#55665D] dark:text-[#A9C7B3] truncate">
                              {st.thoughtOfTheWeek}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEditStory(st)}
                              className="w-9 h-9 rounded-full bg-[#C3D8C9]/55 dark:bg-[#174A32] hover:bg-[#1F5C3F] text-[#1F5C3F] dark:text-[#A9C7B3] hover:text-white flex items-center justify-center transition-colors"
                              aria-label={`Edit ${st.title}`}
                              title="Edit story"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === st.id}
                              onClick={() => handleDeleteStory(st.id)}
                              className="w-9 h-9 rounded-full bg-[#ffdad6]/70 dark:bg-[#3A1617] hover:bg-[#ba1a1a] text-[#ba1a1a] dark:text-[#FFB4AB] hover:text-white flex items-center justify-center transition-colors disabled:opacity-50"
                              aria-label={`Delete ${st.title}`}
                              title="Delete story"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {isWeeklyStoriesInitializedInDb && (
                    <button
                      type="button"
                      onClick={resetWeeklyStoriesToDefault}
                      className="w-full py-2.5 rounded-full text-xs font-bold text-[#1F5C3F] dark:text-[#A9C7B3] bg-[#C3D8C9]/55 dark:bg-[#174A32] hover:bg-[#C3D8C9] dark:hover:bg-[#1F5C3F] flex items-center justify-center gap-1.5 mt-2"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restore Default 4 Weekly Stories</span>
                    </button>
                  )}
                </>
              ) : (
                <form onSubmit={handleSaveStoryForm} className="space-y-3 pb-4">
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">
                        Week # (0=Feat)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        required
                        value={formDraft.weekNumber}
                        onChange={(e) =>
                          setFormDraft((prev) => ({
                            ...prev,
                            weekNumber: Number(e.target.value),
                          }))
                        }
                        className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7]"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[11px] font-bold mb-1">
                        Week Label *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={40}
                        value={formDraft.weekLabel}
                        onChange={(e) =>
                          setFormDraft((prev) => ({
                            ...prev,
                            weekLabel: e.target.value,
                          }))
                        }
                        placeholder="e.g. Week 1 · Ocean Guardians"
                        className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold mb-1">Story Title *</label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={formDraft.title}
                      onChange={(e) =>
                        setFormDraft((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="e.g. One Refused Plastic Bag Saves a Reef"
                      className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold mb-1">Characters *</label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={formDraft.characterName}
                      onChange={(e) =>
                        setFormDraft((prev) => ({
                          ...prev,
                          characterName: e.target.value,
                        }))
                      }
                      placeholder="e.g. Maya & Leo"
                      className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold mb-1">
                      Thought of the Week *
                    </label>
                    <textarea
                      required
                      rows={2}
                      maxLength={240}
                      value={formDraft.thoughtOfTheWeek}
                      onChange={(e) =>
                        setFormDraft((prev) => ({
                          ...prev,
                          thoughtOfTheWeek: e.target.value,
                        }))
                      }
                      placeholder="Key message shown at the bottom of the story..."
                      className="w-full p-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold mb-1">
                      Planet Impact Fact *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={200}
                      value={formDraft.impactFact}
                      onChange={(e) =>
                        setFormDraft((prev) => ({ ...prev, impactFact: e.target.value }))
                      }
                      className="w-full h-10 px-3 rounded-xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7]"
                    />
                  </div>

                  {/* Animated Story Scenes Editor */}
                  <div className="pt-2 border-t border-[#DDD4C1] dark:border-[#2E4238] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#16201B] dark:text-[#F6F1E7]">
                        Story Scenes ({formDraft.scenes.length}/4)
                      </span>
                      {formDraft.scenes.length < 4 && (
                        <button
                          type="button"
                          onClick={addSceneToDraft}
                          className="px-2.5 py-1 rounded-full bg-[#C3D8C9]/55 dark:bg-[#174A32] text-[#1F5C3F] dark:text-[#A9C7B3] text-[11px] font-bold flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> Add Scene
                        </button>
                      )}
                    </div>

                    {formDraft.scenes.map((sc, idx) => (
                      <div
                        key={sc.id}
                        className="rounded-2xl bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-extrabold text-[#1F5C3F] dark:text-[#A9C7B3]">
                            Scene {idx + 1}
                          </span>
                          {formDraft.scenes.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeSceneFromDraft(idx)}
                              className="text-[11px] font-bold text-[#ba1a1a] dark:text-[#FFB4AB] hover:underline flex items-center gap-0.5"
                            >
                              <Trash2 className="w-3 h-3" /> Remove
                            </button>
                          )}
                        </div>

                        {/* Art selector */}
                        <div className="grid grid-cols-4 gap-1.5">
                          {STORY_ART_OPTIONS.map((opt) => {
                            const selected = sc.artKey === opt.key;
                            return (
                              <button
                                key={opt.key}
                                type="button"
                                onClick={() => updateSceneDraft(idx, { artKey: opt.key })}
                                className={`rounded-xl overflow-hidden border-2 transition-all ${
                                  selected
                                    ? 'border-[#1F5C3F] dark:border-[#A9C7B3] ring-2 ring-[#8DBF4C]/45'
                                    : 'border-[#DDD4C1] dark:border-[#2E4238] opacity-75 hover:opacity-100'
                                }`}
                                title={opt.label}
                              >
                                <img
                                  src={opt.image}
                                  alt={opt.label}
                                  className="w-full h-10 object-cover"
                                />
                              </button>
                            );
                          })}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            required
                            maxLength={60}
                            value={sc.speaker}
                            onChange={(e) =>
                              updateSceneDraft(idx, { speaker: e.target.value })
                            }
                            placeholder="Speaker name"
                            className="h-9 px-2.5 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]"
                          />
                          <select
                            value={sc.motion}
                            onChange={(e) =>
                              updateSceneDraft(idx, {
                                motion: e.target.value as EcoStoryScene['motion'],
                              })
                            }
                            className="h-9 px-2 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-semibold text-[#16201B] dark:text-[#F6F1E7]"
                          >
                            <option value="zoomIn">Zoom In</option>
                            <option value="panRight">Pan Right</option>
                            <option value="zoomOut">Zoom Out</option>
                            <option value="panLeft">Pan Left</option>
                          </select>
                        </div>

                        <textarea
                          required
                          rows={2}
                          maxLength={260}
                          value={sc.caption}
                          onChange={(e) =>
                            updateSceneDraft(idx, { caption: e.target.value })
                          }
                          placeholder="Dialogue or scene caption..."
                          className="w-full p-2.5 rounded-xl bg-[#F6F1E7] dark:bg-[#16201B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs text-[#16201B] dark:text-[#F6F1E7] placeholder:text-[#55665D] dark:placeholder:text-[#A9C7B3]"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        weeklyStories.length === 0 ? handleClose() : setAdminView('list')
                      }
                      className="flex-1 py-2.5 rounded-full bg-white dark:bg-[#22342B] border border-[#DDD4C1] dark:border-[#2E4238] text-xs font-bold text-[#16201B] dark:text-[#F6F1E7]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingStory}
                      className="flex-1 py-2.5 rounded-full bg-[#1F5C3F] dark:bg-[#2E7050] hover:bg-[#174A32] text-white text-xs font-bold"
                    >
                      {isSavingStory
                        ? 'Saving...'
                        : editingStoryId
                        ? 'Save Story'
                        : 'Publish Story'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
