import { useEffect, useMemo, useState } from 'react';
import { AdvancedSettingsDrawer } from './components/AdvancedSettingsDrawer';
import {
  FocusRecitationMode,
  FocusSessionContent,
} from './components/FocusRecitationMode';
import { GuidedOnboarding } from './components/GuidedOnboarding';
import { LogSessionModal } from './components/LogSessionModal';
import { DailyFocusSlot } from './components/MinimalHomeView';
import { MistakeLogPanel } from './components/MistakeLogPanel';
import { MutunImportModal } from './components/MutunImportModal';
import { MutunLibraryView } from './components/MutunLibraryView';
import { MutunMasteryPanel } from './components/MutunMasteryPanel';
import { MutunStackingCard } from './components/MutunStackingCard';
import { NabawiDailyRoutine } from './components/NabawiDailyRoutine';
import { NabawiSetupWizard } from './components/NabawiSetupWizard';
import { QuickSetupModal } from './components/QuickSetupModal';
import { QuranFarReviewCard } from './components/QuranFarReviewCard';
import { QuranNearReviewCard } from './components/QuranNearReviewCard';
import { QuranNewMemCard } from './components/QuranNewMemCard';
import { QuranSelectorBar } from './components/QuranSelectorBar';
import { RecentSessionsSection } from './components/RecentSessionsSection';
import { RecitationLogPage } from './components/RecitationLogPage';
import { SetupRequiredModal } from './components/SetupRequiredModal';
import { StageExamModal } from './components/StageExamModal';
import { StatsHeader } from './components/StatsHeader';
import {
  StructuredDashboard,
  StructuredPlanCard,
} from './components/StructuredDashboard';
import { TopNav } from './components/TopNav';
import { WelcomeScreen } from './components/WelcomeScreen';
import {
  INITIAL_MUTUN_DATA,
  INITIAL_QURAN_DATA,
  INITIAL_QURAN_INTERACTIVE,
  INITIAL_SESSIONS,
} from './data/mockData';
import {
  MUTUN_LIBRARY,
  getUnitRatingKey,
  resolveMatnContent,
} from './data/mutunLibrary';
import {
  AvailableStageExam,
  CIRCLE_PERIODS,
  DEFAULT_NABAWI_SETUP,
  calculateMutunPlacement,
  getAvailableStageExams,
} from './data/nabawiMethodology';
import { SURAH_MULK_PAGES } from './data/surahMulkData';
import {
  SurahSummary,
  fetchAllSurahs,
  fetchPageUthmani,
  fetchSurahUthmani,
} from './services/quranApi';
import {
  DAILY_NEW_LINES_COUNT,
  INITIAL_MUTUN_INTERACTIVE,
  STACK_TARGET_REPS,
} from './data/tuhfatData';
import { ParsedImportResult } from './utils/mutunParser';
import {
  AppMode,
  BlurLevel,
  CirclePeriodId,
  DailyRecitationSession,
  LearnerLevel,
  MatnDefinition,
  computeRecitationQuality,
  MistakeLogEntry,
  MutunInteractiveState,
  MutunMasteryMode,
  MutunPortionConfig,
  MutunPriorMemorizedConfig,
  MutunSubTab,
  NabawiProgramPath,
  NabawiSetupConfig,
  QualityRating,
  QuranInteractiveState,
  QuranPageContent,
  QuranPortionConfig,
  QuranSubTab,
  QuranVerse,
  SOURCE_LABELS,
  SelfRating,
  SessionRecord,
  StageExamRecord,
  TrackData,
  selfRatingToQuality,
  toArabicDigits,
} from './types';

const STORAGE_KEY = 'al-muthabbit-state-v3';

const DEFAULT_QURAN_PORTION: QuranPortionConfig = {
  mode: 'pages',
  pagesPerDay: 1,
  startPage: 562,
  surahNumber: 67,
  fromAyah: 1,
  toAyah: 12,
  scatteredSurahNumbers: [67],
  activeScatteredIndex: 0,
};

const DEFAULT_MUTUN_PORTION: MutunPortionConfig = {
  mode: 'lines',
  linesPerDay: 3,
  pagesPerDay: 1,
  selectedChapterIds: ['noon-sakinah'],
};

const DEFAULT_MUTUN_PRIOR: MutunPriorMemorizedConfig = {
  mode: 'by_matn',
  memorizedMatnIds: [],
  memorizedLevelIds: [],
  memorizedPagesCount: 0,
  memorizedLinesCount: 0,
  memorizedChapterIds: [],
};

function applyMutunPriorToChapterCounts(
  existingMap: Record<string, number>,
  matnId: string,
  chapters: { id: string; lines: { number: number }[] }[],
  format: 'poetry' | 'prose',
  prior: MutunPriorMemorizedConfig
): Record<string, number> {
  if (chapters.length === 0) return existingMap;
  const next = { ...existingMap };
  const unitsPerPage = format === 'poetry' ? 8 : 4;

  if (prior.mode === 'by_chapters') {
    for (const ch of chapters) {
      next[ch.id] = prior.memorizedChapterIds.includes(ch.id)
        ? ch.lines.length
        : 0;
    }
    return next;
  }

  if (prior.mode === 'by_lines' || prior.mode === 'by_pages') {
    let remaining =
      prior.mode === 'by_pages'
        ? Math.max(0, prior.memorizedPagesCount * unitsPerPage)
        : Math.max(0, prior.memorizedLinesCount);

    for (const ch of chapters) {
      if (ch.lines.length === 0) continue;
      const take = Math.min(ch.lines.length, remaining);
      next[ch.id] = take;
      remaining -= take;
    }
    return next;
  }

  // by_matn or by_level: if the active Matn is listed as memorized, mark its chapters complete
  if (prior.memorizedMatnIds.includes(matnId)) {
    for (const ch of chapters) {
      next[ch.id] = ch.lines.length;
    }
  }
  return next;
}

interface PersistedState {
  mode: AppMode;
  quran: TrackData;
  quranInteractive: QuranInteractiveState;
  mutun: TrackData;
  mutunInteractive: MutunInteractiveState;
  sessions: SessionRecord[];
  nabawiSetup?: NabawiSetupConfig;
  windowSize?: number;
  cycleDays?: number;
  dailyFocusDone?: Record<DailyFocusSlot, boolean>;
  quranPortion?: QuranPortionConfig;
  mutunPortion?: MutunPortionConfig;
  mutunPriorMemorized?: MutunPriorMemorizedConfig;
  dailyRecitationSessions?: DailyRecitationSession[];
  hasCompletedInitialSetup?: boolean;
  learnerLevel?: LearnerLevel;
}

const INITIAL_RECITATION_SESSIONS: DailyRecitationSession[] = [
  {
    id: 'rec-seed-1',
    mode: 'quran',
    track: 'new_mem',
    title: 'سُورَةُ المُلْكِ',
    rangeLabel: 'صفحة ٥٦٢ · آيات ١ – ١٢',
    durationMinutes: 18,
    listenerMode: 'sheikh',
    dateISO: new Date().toISOString(),
    dateLabel: 'اليوم · صباحاً',
    errors: [
      {
        id: 'err-seed-1',
        type: 'tashkeel',
        location: 'آية ٥',
        snippet: 'ضبط حركة آخر كلمة في الوصل',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'err-seed-2',
        type: 'hesitation',
        location: 'آية ٩',
        snippet: 'تردد بسيط قبل بداية الآية ثم تذكّر صحيح',
        createdAt: new Date().toISOString(),
      },
    ],
    qualityScore: 94,
    qualityGrade: 'متقن جداً',
    note: 'تلاوة هادئة ومستقرة مع حاجة لمراجعة الوصل في الآية ٥.',
  },
  {
    id: 'rec-seed-2',
    mode: 'mutun',
    track: 'near_review',
    title: 'تحفة الأطفال',
    rangeLabel: 'باب أحكام النون الساكنة والتنوين',
    durationMinutes: 12,
    listenerMode: 'self',
    dateISO: new Date(Date.now() - 86400000).toISOString(),
    dateLabel: 'أمس',
    errors: [
      {
        id: 'err-seed-3',
        type: 'forgotten_verse',
        location: 'بيت ١٤',
        snippet: 'الحاجة للنظر إلى صدر البيت عند الإظهار',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
    qualityScore: 90,
    qualityGrade: 'جيد جداً',
  },
];

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (
        parsed?.quran?.newMemorization &&
        parsed?.quranInteractive?.mistakeLog &&
        parsed?.mutun?.newMemorization &&
        parsed?.mutunInteractive?.memorizedCountByChapter
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial mock data
  }
  return {
    mode: 'quran',
    quran: INITIAL_QURAN_DATA,
    quranInteractive: INITIAL_QURAN_INTERACTIVE,
    mutun: INITIAL_MUTUN_DATA,
    mutunInteractive: INITIAL_MUTUN_INTERACTIVE,
    sessions: INITIAL_SESSIONS,
    nabawiSetup: DEFAULT_NABAWI_SETUP,
  };
}

function upsertMistakeEntry(
  list: MistakeLogEntry[],
  verse: QuranVerse,
  rating: 'hesitation' | 'mistake',
  source: MistakeLogEntry['source'],
  nextCueLabel?: string
): MistakeLogEntry[] {
  const existingIdx = list.findIndex(
    (e) =>
      e.pageNumber === verse.pageNumber &&
      e.verseNumber === verse.number &&
      e.source === source &&
      !e.resolved
  );
  if (existingIdx >= 0) {
    const updated = [...list];
    updated[existingIdx] = {
      ...updated[existingIdx],
      rating,
      nextCueLabel: nextCueLabel ?? updated[existingIdx].nextCueLabel,
      createdAtLabel: 'اليوم · الآن',
    };
    return updated;
  }
  const newEntry: MistakeLogEntry = {
    id: `ml-${verse.pageNumber}-${verse.number}-${source}-${Date.now()}`,
    pageNumber: verse.pageNumber,
    surahName: verse.surahName,
    verseNumber: verse.number,
    verseText: verse.text,
    rating,
    source,
    sourceLabel: SOURCE_LABELS[source],
    createdAtLabel: 'اليوم · الآن',
    nextCueLabel,
    resolved: false,
  };
  return [newEntry, ...list];
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [quranSubTab, setQuranSubTab] = useState<QuranSubTab>('dashboard');
  const [mutunSubTab, setMutunSubTab] = useState<MutunSubTab>('library');
  const [mutunMasteryInitialMode, setMutunMasteryInitialMode] =
    useState<MutunMasteryMode>('hemistich');
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [importModalMatn, setImportModalMatn] = useState<MatnDefinition | null>(null);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [activeStageExam, setActiveStageExam] = useState<AvailableStageExam | null>(
    null
  );
  // Guided entry & structured dashboard states
  const [entryView, setEntryView] = useState<
    'welcome' | 'onboarding' | 'dashboard' | 'recitation'
  >(() => (state.hasCompletedInitialSetup ? 'dashboard' : 'welcome'));
  const [defaultLibraryTab, setDefaultLibraryTab] = useState<'quran' | 'mutun'>('quran');
  const [showFullDashboard, setShowFullDashboard] = useState(false);
  const [quickSetupOpen, setQuickSetupOpen] = useState(false);
  const [setupAlertOpen, setSetupAlertOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [focusSlot, setFocusSlot] = useState<DailyFocusSlot | null>(null);
  const [focusKindOverride, setFocusKindOverride] = useState<'quran' | 'mutun' | null>(
    null
  );
  const [focusPageNumber, setFocusPageNumber] = useState<number | null>(null);
  const [focusQuranPage, setFocusQuranPage] = useState<QuranPageContent | null>(null);
  const [focusLoading, setFocusLoading] = useState(false);
  const [focusError, setFocusError] = useState<string | null>(null);
  const [focusReps, setFocusReps] = useState(0);
  const [minimalToast, setMinimalToast] = useState<string | null>(null);

  // Live Al-Quran Cloud API state
  const [surahList, setSurahList] = useState<SurahSummary[]>([]);
  const [surahListLoading, setSurahListLoading] = useState(false);
  const [surahListError, setSurahListError] = useState<string | null>(null);
  const [activeSurahNumber, setActiveSurahNumber] = useState<number | null>(67);
  const [activeSurahPageNumbers, setActiveSurahPageNumbers] = useState<number[]>([
    562, 563, 564,
  ]);
  const [loadedQuranPage, setLoadedQuranPage] = useState<QuranPageContent>(
    () =>
      SURAH_MULK_PAGES[state.quranInteractive.currentPageNumber] ??
      SURAH_MULK_PAGES[562]
  );
  const [quranLoading, setQuranLoading] = useState(false);
  const [quranError, setQuranError] = useState<string | null>(null);
  const [quranFromCache, setQuranFromCache] = useState(false);
  const [quranFromFallback, setQuranFromFallback] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Load 114 Surahs list on boot (uses localStorage cache after first load)
  const loadSurahIndex = async (force = false) => {
    setSurahListLoading(true);
    setSurahListError(null);
    try {
      const res = await fetchAllSurahs(force);
      setSurahList(res.data);
    } catch {
      setSurahListError('تعذر جلب فهرس السور. تحقق من اتصالك بالإنترنت ثم أعد المحاولة.');
    } finally {
      setSurahListLoading(false);
    }
  };

  useEffect(() => {
    void loadSurahIndex();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch initial active page if it is not one of the bundled Surah Al-Mulk pages
  useEffect(() => {
    const pNum = state.quranInteractive.currentPageNumber;
    if (!SURAH_MULK_PAGES[pNum]) {
      void loadQuranPage(pNum);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadQuranPage = async (pageNumber: number) => {
    const safePage = Math.max(1, Math.min(604, pageNumber));
    setQuranLoading(true);
    setQuranError(null);
    try {
      const res = await fetchPageUthmani(safePage);
      setLoadedQuranPage(res.data);
      setQuranFromCache(res.fromCache);
      setQuranFromFallback(Boolean(res.fromFallback));
      if (res.data.verses[0]?.surahNumber) {
        const firstSurahNum = res.data.verses[0].surahNumber;
        if (firstSurahNum !== activeSurahNumber) {
          setActiveSurahNumber(firstSurahNum);
          setActiveSurahPageNumbers([]);
        }
      }
      setState((prev) => ({
        ...prev,
        quranInteractive: {
          ...prev.quranInteractive,
          currentPageNumber: safePage,
          lastSlideNotice: null,
        },
      }));
    } catch {
      setQuranError('تعذر جلب الصفحة المطلوبة من خادم القرآن الكريم.');
    } finally {
      setQuranLoading(false);
    }
  };

  const loadQuranSurah = async (surahNumber: number) => {
    setQuranLoading(true);
    setQuranError(null);
    try {
      const res = await fetchSurahUthmani(surahNumber);
      const firstPageNum = res.data.pageNumbers[0];
      const firstPageContent = res.data.pagesByNumber[firstPageNum];
      setActiveSurahNumber(surahNumber);
      setActiveSurahPageNumbers(res.data.pageNumbers);
      setLoadedQuranPage(firstPageContent);
      setQuranFromCache(res.fromCache);
      setQuranFromFallback(Boolean(res.fromFallback));
      setState((prev) => ({
        ...prev,
        quranInteractive: {
          ...prev.quranInteractive,
          currentPageNumber: firstPageNum,
          lastSlideNotice: null,
        },
      }));
    } catch {
      setQuranError('تعذر تحميل السورة المطلوبة. تحقق من الاتصال بالإنترنت وحاول مرة أخرى.');
    } finally {
      setQuranLoading(false);
    }
  };

  const activeData = state.mode === 'quran' ? state.quran : state.mutun;
  const nabawiSetup = state.nabawiSetup ?? DEFAULT_NABAWI_SETUP;
  const availableStageExams = useMemo(
    () => getAvailableStageExams(nabawiSetup),
    [nabawiSetup]
  );
  const qi = state.quranInteractive;
  const mi = state.mutunInteractive;
  const activeQuranPage = loadedQuranPage;
  const activeMatnId = mi.activeMatnId ?? 'tuhfat-al-atfal';
  const activeMatn =
    MUTUN_LIBRARY.find((m) => m.id === activeMatnId) ??
    MUTUN_LIBRARY.find((m) => m.id === 'tuhfat-al-atfal')!;
  const activeMatnContent = useMemo(
    () => resolveMatnContent(activeMatn, mi.customMutunData),
    [activeMatn, mi.customMutunData]
  );
  const activeMutunChapter =
    activeMatnContent.chapters.find((c) => c.id === mi.activeChapterId) ??
    activeMatnContent.chapters[0];
  const activeDailyMinutes = useMemo(
    () =>
      CIRCLE_PERIODS.reduce(
        (sum, p) =>
          sum +
          (nabawiSetup.circleTasks[p.id].enabled
            ? nabawiSetup.circleTasks[p.id].minutes
            : 0),
        0
      ),
    [nabawiSetup]
  );
  const activeDisplayData = useMemo(() => {
    const withMinutes = { ...activeData, dailyTargetMinutes: activeDailyMinutes };
    if (state.mode !== 'mutun') return withMinutes;
    const totalMem = activeMatnContent.chapters.reduce(
      (s, c) => s + Math.min(c.lines.length, mi.memorizedCountByChapter[c.id] ?? 0),
      0
    );
    return {
      ...withMinutes,
      memorizedCount: totalMem,
      memorizedTotal: Math.max(1, activeMatnContent.totalUnits),
      memorizedUnit: activeMatnContent.format === 'poetry' ? 'بيت' : 'فقرة',
      memorizedContext: `${activeMatn.title} · ${activeMatn.levelLabel}`,
    };
  }, [
    state.mode,
    activeData,
    activeDailyMinutes,
    activeMatn,
    activeMatnContent,
    mi.memorizedCountByChapter,
  ]);

  const activeMistakeCount = useMemo(
    () => qi.mistakeLog.filter((e) => !e.resolved).length,
    [qi.mistakeLog]
  );

  // Progress calculations (for StatsHeader)
  const { dailyProgressPercent, completedTracksCount } = useMemo(() => {
    if (state.mode === 'quran') {
      const versesDone = activeQuranPage.verses.filter((v) => {
        const key = `${activeQuranPage.pageNumber}:${v.surahNumber}:${v.number}`;
        const legacyKey = `${activeQuranPage.pageNumber}:${v.number}`;
        return (qi.verseRepetitions[key] ?? qi.verseRepetitions[legacyKey] ?? 0) >= 5;
      }).length;
      const pReps = Math.min(5, qi.pageRepetitions[activeQuranPage.pageNumber] ?? 0);
      const t1 = qi.completedQueueNumbers.includes(activeQuranPage.pageNumber)
        ? 100
        : Math.round(
            ((versesDone / Math.max(1, activeQuranPage.verses.length)) * 0.6 +
              (pReps / 5) * 0.4) *
              100
          );
      const nearDone = activeData.nearReview.items.filter((i) => i.reviewedToday).length;
      const t2 = activeData.nearReview.items.length
        ? Math.round((nearDone / activeData.nearReview.items.length) * 100)
        : 0;
      const farDone = activeData.farReview.segments.filter((s) => s.completed).length;
      const t3 = activeData.farReview.segments.length
        ? Math.round((farDone / activeData.farReview.segments.length) * 100)
        : 0;

      return {
        dailyProgressPercent: Math.round((t1 + t2 + t3) / 3),
        completedTracksCount: [t1 === 100, t2 === 100, t3 === 100].filter(Boolean).length,
      };
    }

    // Mutun progress across active Matn stack reps, unit ratings, and total memorized units
    const stackReps = Math.min(
      STACK_TARGET_REPS,
      mi.stackRepetitionsByChapter[activeMutunChapter?.id ?? ''] ?? 0
    );
    const t1 = Math.round((stackReps / STACK_TARGET_REPS) * 100);
    const chLines = activeMutunChapter?.lines ?? [];
    const ratedInChapter = chLines.filter((l) => {
      const key = getUnitRatingKey(activeMatn.id, activeMutunChapter.id, l.number);
      const rating =
        mi.unitRatings?.[key] ??
        (activeMatn.id === 'tuhfat-al-atfal'
          ? mi.hemistichRatings[l.number]
          : undefined);
      return rating === 'mastered';
    }).length;
    const t2 = chLines.length
      ? Math.round((ratedInChapter / chLines.length) * 100)
      : 0;
    const totalMem = activeMatnContent.chapters.reduce(
      (s, c) => s + Math.min(c.lines.length, mi.memorizedCountByChapter[c.id] ?? 0),
      0
    );
    const t3 = Math.round(
      (totalMem / Math.max(1, activeMatnContent.totalUnits)) * 100
    );

    return {
      dailyProgressPercent: Math.round((t1 + t2 + t3) / 3),
      completedTracksCount: [t1 === 100, t2 === 100, t3 === 100].filter(Boolean).length,
    };
  }, [state.mode, activeData, activeQuranPage, qi, activeMatn, activeMatnContent, activeMutunChapter, mi]);

  // --- QURAN INTERACTIVE HANDLERS ---
  const handleChangeBlurLevel = (blurLevel: BlurLevel) => {
    setState((prev) => ({
      ...prev,
      quranInteractive: { ...prev.quranInteractive, blurLevel },
    }));
  };

  const handleIncrementPageReps = () => {
    setState((prev) => {
      const num = prev.quranInteractive.currentPageNumber;
      const cur = prev.quranInteractive.pageRepetitions[num] ?? 0;
      return {
        ...prev,
        quranInteractive: {
          ...prev.quranInteractive,
          pageRepetitions: {
            ...prev.quranInteractive.pageRepetitions,
            [num]: Math.min(5, cur + 1),
          },
        },
      };
    });
  };

  const handleResetPageReps = () => {
    setState((prev) => {
      const num = prev.quranInteractive.currentPageNumber;
      return {
        ...prev,
        quranInteractive: {
          ...prev.quranInteractive,
          pageRepetitions: {
            ...prev.quranInteractive.pageRepetitions,
            [num]: 0,
          },
        },
      };
    });
  };

  const handleIncrementVerseRep = (pageNumber: number, verseNumber: number) => {
    const matchedVerse = activeQuranPage.verses.find(
      (v) => v.pageNumber === pageNumber && v.number === verseNumber
    );
    const key = matchedVerse
      ? `${pageNumber}:${matchedVerse.surahNumber}:${verseNumber}`
      : `${pageNumber}:${verseNumber}`;
    setState((prev) => {
      const cur =
        prev.quranInteractive.verseRepetitions[key] ??
        prev.quranInteractive.verseRepetitions[`${pageNumber}:${verseNumber}`] ??
        0;
      return {
        ...prev,
        quranInteractive: {
          ...prev.quranInteractive,
          verseRepetitions: {
            ...prev.quranInteractive.verseRepetitions,
            [key]: cur >= 5 ? 0 : cur + 1,
          },
        },
      };
    });
  };

  const handleRateQuranVerse = (
    verse: QuranVerse,
    rating: SelfRating,
    source: 'new_mem' | 'linking_quiz',
    nextCue?: string,
    quizPairId?: string
  ) => {
    const key = `${verse.pageNumber}:${verse.surahNumber}:${verse.number}`;
    setState((prev) => {
      const nextVerseRatings = {
        ...prev.quranInteractive.verseRatings,
        [key]: rating,
      };
      const nextLinking = quizPairId
        ? { ...prev.quranInteractive.linkingQuizPassed, [quizPairId]: rating }
        : prev.quranInteractive.linkingQuizPassed;

      let nextLog = prev.quranInteractive.mistakeLog;
      let scoreDelta = 0;

      if (rating === 'hesitation' || rating === 'mistake') {
        nextLog = upsertMistakeEntry(nextLog, verse, rating, source, nextCue);
        scoreDelta = rating === 'mistake' ? -1 : 0;
      } else {
        // Mastered: resolve matching open mistake log item if any
        nextLog = nextLog.map((e) =>
          e.pageNumber === verse.pageNumber &&
          e.verseNumber === verse.number &&
          e.source === source &&
          !e.resolved
            ? { ...e, resolved: true }
            : e
        );
        scoreDelta = 1;
      }

      return {
        ...prev,
        quran: {
          ...prev.quran,
          consolidationScore: Math.max(
            50,
            Math.min(100, prev.quran.consolidationScore + scoreDelta)
          ),
        },
        quranInteractive: {
          ...prev.quranInteractive,
          verseRatings: nextVerseRatings,
          linkingQuizPassed: nextLinking,
          mistakeLog: nextLog,
        },
      };
    });
  };

  const handleCompleteQuranPage = () => {
    const pageObj = loadedQuranPage;
    const pNum = pageObj.pageNumber;
    const nextPageNum = pNum < 604 ? pNum + 1 : 604;

    setState((prev) => {
      const alreadyInWindow = prev.quran.nearReview.items.some(
        (i) => i.unitNumber === pNum
      );

      let nextItems = [...prev.quran.nearReview.items].map((item) => ({
        ...item,
        isNewlyAdded: false,
      }));
      let nextArchive = [...prev.quranInteractive.archivePages];
      let notice = '';
      let nextMemorizedCount = prev.quran.memorizedCount;

      if (!alreadyInWindow) {
        const maxWindow = prev.windowSize ?? 10;
        if (nextItems.length >= maxWindow) {
          const oldest = nextItems.shift()!;
          nextArchive = [
            {
              id: `arch-${oldest.unitNumber}-${Date.now()}`,
              pageNumber: oldest.unitNumber,
              surahName: oldest.title.split('·')[1]?.trim() ?? 'سورة قرآنية',
              ayahRangeLabel: oldest.subtitle,
              archivedDateLabel: 'اليوم · انتقلت تلقائياً',
              lastSelfRating: oldest.lastSelfRating ?? 'mastered',
              reason: `خرجت من نافذة المراجعة القريبة بعد اعتماد ص ${toArabicDigits(pNum)}`,
            },
            ...nextArchive,
          ];
          notice = `تم اعتماد الصفحة ${toArabicDigits(pNum)} (${pageObj.surahName}) وإضافتها إلى المراجعة القريبة، ونُقلت الصفحة ${toArabicDigits(oldest.unitNumber)} تلقائياً إلى المحفوظ القديم.`;
        } else {
          notice = `تم اعتماد الصفحة ${toArabicDigits(pNum)} (${pageObj.surahName}) وإضافتها إلى المراجعة القريبة.`;
        }

        nextItems.push({
          id: `p-${pNum}`,
          unitNumber: pNum,
          shortLabel: toArabicDigits(pNum),
          title: `صفحة ${toArabicDigits(pNum)} · ${pageObj.surahName}`,
          subtitle: `${pageObj.ayahRangeLabel} · الجزء ${toArabicDigits(pageObj.juzNumber)}`,
          reviewedToday: true,
          lastQuality: 'mastered',
          lastSelfRating: 'mastered',
          daysSinceLastReview: 0,
          isNewlyAdded: true,
        });
        nextMemorizedCount += 1;
      } else {
        nextItems = nextItems.map((item) =>
          item.unitNumber === pNum
            ? { ...item, reviewedToday: true, isNewlyAdded: true }
            : item
        );
        notice = `تم تحديث اعتماد الصفحة ${toArabicDigits(pNum)} في نافذة المراجعة القريبة.`;
      }

      const completedQueueNumbers = prev.quranInteractive.completedQueueNumbers.includes(pNum)
        ? prev.quranInteractive.completedQueueNumbers
        : [...prev.quranInteractive.completedQueueNumbers, pNum];

      const newSession: SessionRecord = {
        id: `s-${Date.now()}`,
        mode: 'quran',
        track: 'new_mem',
        title: `اعتماد الصفحة ${toArabicDigits(pNum)} (${pageObj.surahName})`,
        durationMinutes: 25,
        quality: 'mastered',
        dateLabel: 'اليوم · الآن',
        note: 'أُدرجت في المراجعة القريبة بعد إتمام التكرار والربط.',
      };

      return {
        ...prev,
        sessions: [newSession, ...prev.sessions],
        quran: {
          ...prev.quran,
          memorizedCount: nextMemorizedCount,
          nearReview: {
            ...prev.quran.nearReview,
            items: nextItems,
          },
        },
        quranInteractive: {
          ...prev.quranInteractive,
          currentPageNumber: nextPageNum,
          completedQueueNumbers,
          archivePages: nextArchive,
          lastSlideNotice: notice,
        },
      };
    });

    if (nextPageNum !== pNum) {
      void loadQuranPage(nextPageNum);
    }
  };

  const handleRateNearReviewPage = (pageNumber: number, rating: SelfRating) => {
    setState((prev) => {
      const scoreDelta =
        rating === 'mastered' ? 1 : rating === 'mistake' ? -1 : 0;
      return {
        ...prev,
        quran: {
          ...prev.quran,
          consolidationScore: Math.max(
            50,
            Math.min(100, prev.quran.consolidationScore + scoreDelta)
          ),
          nearReview: {
            ...prev.quran.nearReview,
            items: prev.quran.nearReview.items.map((item) =>
              item.unitNumber === pageNumber
                ? {
                    ...item,
                    reviewedToday: true,
                    lastSelfRating: rating,
                    lastQuality: selfRatingToQuality(rating),
                    daysSinceLastReview: 0,
                  }
                : item
            ),
          },
        },
      };
    });
  };

  const handleFlagNearReviewVerse = (
    verse: QuranVerse,
    rating: 'hesitation' | 'mistake'
  ) => {
    setState((prev) => ({
      ...prev,
      quranInteractive: {
        ...prev.quranInteractive,
        mistakeLog: upsertMistakeEntry(
          prev.quranInteractive.mistakeLog,
          verse,
          rating,
          'near_review'
        ),
      },
    }));
  };

  const handleRateArchivePage = (pageNumber: number, rating: SelfRating) => {
    setState((prev) => ({
      ...prev,
      quranInteractive: {
        ...prev.quranInteractive,
        archivePages: prev.quranInteractive.archivePages.map((ap) =>
          ap.pageNumber === pageNumber ? { ...ap, lastSelfRating: rating } : ap
        ),
      },
    }));
  };

  const handleResolveMistake = (id: string) => {
    setState((prev) => ({
      ...prev,
      quran: {
        ...prev.quran,
        consolidationScore: Math.min(100, prev.quran.consolidationScore + 1),
      },
      quranInteractive: {
        ...prev.quranInteractive,
        mistakeLog: prev.quranInteractive.mistakeLog.map((e) =>
          e.id === id ? { ...e, resolved: true } : e
        ),
      },
    }));
  };

  const handleReopenMistake = (id: string) => {
    setState((prev) => ({
      ...prev,
      quranInteractive: {
        ...prev.quranInteractive,
        mistakeLog: prev.quranInteractive.mistakeLog.map((e) =>
          e.id === id ? { ...e, resolved: false } : e
        ),
      },
    }));
  };

  const handleDeleteMistake = (id: string) => {
    setState((prev) => ({
      ...prev,
      quranInteractive: {
        ...prev.quranInteractive,
        mistakeLog: prev.quranInteractive.mistakeLog.filter((e) => e.id !== id),
      },
    }));
  };

  // --- MUTUN INTERACTIVE HANDLERS (Full 5-level Library) ---
  const handleSelectMatnForStudy = (matnId: string) => {
    const target = MUTUN_LIBRARY.find((m) => m.id === matnId);
    if (!target) return;
    const resolved = resolveMatnContent(target, state.mutunInteractive.customMutunData);
    if (!resolved.hasPlayableContent) {
      setImportModalMatn(target);
      return;
    }
    const rememberedChId = state.mutunInteractive.activeChapterIdByMatn?.[matnId];
    const nextChapter =
      resolved.chapters.find((c) => c.id === rememberedChId) ?? resolved.chapters[0];
    setState((prev) => ({
      ...prev,
      mutunInteractive: {
        ...prev.mutunInteractive,
        activeMatnId: matnId,
        activeChapterId: nextChapter.id,
        activeChapterIdByMatn: {
          ...(prev.mutunInteractive.activeChapterIdByMatn ?? {}),
          [matnId]: nextChapter.id,
        },
        lastActionNotice: null,
      },
    }));
    setMutunSubTab('stacking');
  };

  const handleImportMatn = (
    matnId: string,
    result: ParsedImportResult,
    importMode: 'replace' | 'append'
  ) => {
    const target = MUTUN_LIBRARY.find((m) => m.id === matnId);
    if (!target) return;

    setState((prev) => {
      const existingResolved = resolveMatnContent(
        target,
        prev.mutunInteractive.customMutunData
      );
      let nextChapters = result.chapters;

      if (importMode === 'append' && existingResolved.hasPlayableContent) {
        const lastNum = existingResolved.chapters.reduce(
          (max, ch) =>
            Math.max(max, ...ch.lines.map((l) => l.number), 0),
          0
        );
        const lastOrder = existingResolved.chapters.length;
        let running = lastNum;
        const shifted = result.chapters.map((ch, idx) => ({
          ...ch,
          order: lastOrder + idx + 1,
          lines: ch.lines.map((l) => ({ ...l, number: ++running })),
        }));
        nextChapters = [...existingResolved.chapters, ...shifted];
      }

      const nextChapterId = nextChapters[0]?.id ?? prev.mutunInteractive.activeChapterId;
      const totalImportedUnits = nextChapters.reduce((s, ch) => s + ch.lines.length, 0);

      return {
        ...prev,
        mutunInteractive: {
          ...prev.mutunInteractive,
          activeMatnId: matnId,
          activeChapterId: nextChapterId,
          activeChapterIdByMatn: {
            ...(prev.mutunInteractive.activeChapterIdByMatn ?? {}),
            [matnId]: nextChapterId,
          },
          customMutunData: {
            ...(prev.mutunInteractive.customMutunData ?? {}),
            [matnId]: {
              chapters: nextChapters,
              format: result.format,
              importedAt: new Date().toISOString(),
            },
          },
          lastActionNotice: `تم استيراد متن «${target.title}» بنجاح (${toArabicDigits(nextChapters.length)} أبواب · ${toArabicDigits(totalImportedUnits)} ${result.format === 'poetry' ? 'أبيات' : 'فقرات'}) وتفعيله في خوارزمية التجميع التراكمي.`,
        },
      };
    });

    setImportModalMatn(null);
    setMutunSubTab('stacking');
  };

  const handleRestoreMatnDefault = (matnId: string) => {
    const target = MUTUN_LIBRARY.find((m) => m.id === matnId);
    if (!target) return;
    setState((prev) => {
      const nextCustom = { ...(prev.mutunInteractive.customMutunData ?? {}) };
      delete nextCustom[matnId];
      const nextCh = target.chapters[0]?.id ?? 'noon-sakinah';
      return {
        ...prev,
        mutunInteractive: {
          ...prev.mutunInteractive,
          activeChapterId:
            prev.mutunInteractive.activeMatnId === matnId
              ? nextCh
              : prev.mutunInteractive.activeChapterId,
          customMutunData: nextCustom,
          lastActionNotice: `تمت استعادة النسخة الافتراضية لمتن «${target.title}».`,
        },
      };
    });
    setImportModalMatn(null);
    if (target.outlineOnly) {
      setMutunSubTab('library');
    }
  };

  const handleSelectMutunChapter = (chapterId: string) => {
    setState((prev) => {
      const mId = prev.mutunInteractive.activeMatnId ?? 'tuhfat-al-atfal';
      return {
        ...prev,
        mutunInteractive: {
          ...prev.mutunInteractive,
          activeChapterId: chapterId,
          activeChapterIdByMatn: {
            ...(prev.mutunInteractive.activeChapterIdByMatn ?? {}),
            [mId]: chapterId,
          },
          lastActionNotice: null,
        },
      };
    });
  };

  const handleIncrementMutunStackRep = () => {
    setState((prev) => {
      const chId = prev.mutunInteractive.activeChapterId;
      const current = prev.mutunInteractive.stackRepetitionsByChapter[chId] ?? 0;
      return {
        ...prev,
        mutunInteractive: {
          ...prev.mutunInteractive,
          stackRepetitionsByChapter: {
            ...prev.mutunInteractive.stackRepetitionsByChapter,
            [chId]: Math.min(STACK_TARGET_REPS, current + 1),
          },
        },
      };
    });
  };

  const handleResetMutunStackRep = () => {
    setState((prev) => {
      const chId = prev.mutunInteractive.activeChapterId;
      return {
        ...prev,
        mutunInteractive: {
          ...prev.mutunInteractive,
          stackRepetitionsByChapter: {
            ...prev.mutunInteractive.stackRepetitionsByChapter,
            [chId]: 0,
          },
        },
      };
    });
  };

  const handleCompleteMutunBatch = (
    customCount?: number,
    chapterIdsToComplete?: string[]
  ) => {
    setState((prev) => {
      const mId = prev.mutunInteractive.activeMatnId ?? 'tuhfat-al-atfal';
      const matn = MUTUN_LIBRARY.find((m) => m.id === mId) ?? MUTUN_LIBRARY[3];
      const resolved = resolveMatnContent(matn, prev.mutunInteractive.customMutunData);

      if (chapterIdsToComplete && chapterIdsToComplete.length > 0) {
        const nextMap = { ...prev.mutunInteractive.memorizedCountByChapter };
        const nextReps = { ...prev.mutunInteractive.stackRepetitionsByChapter };
        let totalAdded = 0;
        const unitPlural = resolved.format === 'poetry' ? 'أبيات' : 'فقرات';

        for (const id of chapterIdsToComplete) {
          const targetCh = resolved.chapters.find((c) => c.id === id);
          if (!targetCh || targetCh.lines.length === 0) continue;
          const prevC = nextMap[targetCh.id] ?? 0;
          const delta = Math.max(0, targetCh.lines.length - prevC);
          nextMap[targetCh.id] = targetCh.lines.length;
          nextReps[targetCh.id] = 0;
          totalAdded += delta;
        }

        if (totalAdded <= 0) return prev;
        const totalMem = resolved.chapters.reduce(
          (sum, c) => sum + Math.min(c.lines.length, nextMap[c.id] ?? 0),
          0
        );
        const newSession: SessionRecord = {
          id: `s-${Date.now()}`,
          mode: 'mutun',
          track: 'new_mem',
          title: `${matn.title} · إتمام ${toArabicDigits(chapterIdsToComplete.length)} ${
            chapterIdsToComplete.length > 1 ? 'أبواب' : 'باب'
          } (+${toArabicDigits(totalAdded)} ${unitPlural})`,
          durationMinutes: 25,
          quality: 'mastered',
          dateLabel: 'اليوم · الآن',
          note: `إجمالي المحفوظ في المتن: ${toArabicDigits(totalMem)}`,
        };

        return {
          ...prev,
          sessions: [newSession, ...prev.sessions],
          mutun: {
            ...prev.mutun,
            memorizedCount: totalMem,
            consolidationScore: Math.min(100, prev.mutun.consolidationScore + 1),
          },
          mutunInteractive: {
            ...prev.mutunInteractive,
            memorizedCountByChapter: nextMap,
            stackRepetitionsByChapter: nextReps,
            lastActionNotice: `مبارك! تم اعتماد ${toArabicDigits(
              chapterIdsToComplete.length
            )} ${chapterIdsToComplete.length > 1 ? 'أبواب كاملة' : 'باب كامل'} من «${
              matn.title
            }».`,
          },
        };
      }

      const ch =
        resolved.chapters.find((c) => c.id === prev.mutunInteractive.activeChapterId) ??
        resolved.chapters[0];
      if (!ch || ch.lines.length === 0) return prev;

      const batchSize =
        typeof customCount === 'number' && customCount > 0
          ? customCount
          : DAILY_NEW_LINES_COUNT;
      const prevMem = prev.mutunInteractive.memorizedCountByChapter[ch.id] ?? 0;
      const added = Math.min(batchSize, ch.lines.length - prevMem);
      if (added <= 0) return prev;

      const nextMem = prevMem + added;
      const nextMap = {
        ...prev.mutunInteractive.memorizedCountByChapter,
        [ch.id]: nextMem,
      };
      const totalMem = resolved.chapters.reduce(
        (sum, c) => sum + Math.min(c.lines.length, nextMap[c.id] ?? 0),
        0
      );
      const isNowComplete = nextMem >= ch.lines.length;
      const unitPlural = resolved.format === 'poetry' ? 'أبيات' : 'فقرات';
      const notice = isNowComplete
        ? `مبارك! أتممت جميع ${unitPlural} «${ch.title}» (${toArabicDigits(ch.lines.length)} ${unitPlural}). فُتح الآن الاختبار الشامل للباب.`
        : `تم اعتماد ${toArabicDigits(added)} ${unitPlural} جديدة من «${ch.title}». ستُضم غداً مع المحفوظ سابقاً (${toArabicDigits(nextMem)} ${unitPlural}) في كتلة واحدة.`;

      const newSession: SessionRecord = {
        id: `s-${Date.now()}`,
        mode: 'mutun',
        track: 'new_mem',
        title: `${matn.title} · ${ch.title} (+${toArabicDigits(added)} ${unitPlural})`,
        durationMinutes: 18,
        quality: 'mastered',
        dateLabel: 'اليوم · الآن',
        note: `إجمالي المحفوظ في الباب: ${toArabicDigits(nextMem)} من ${toArabicDigits(ch.lines.length)}`,
      };

      return {
        ...prev,
        sessions: [newSession, ...prev.sessions],
        mutun: {
          ...prev.mutun,
          memorizedCount: totalMem,
          consolidationScore: Math.min(100, prev.mutun.consolidationScore + 1),
        },
        mutunInteractive: {
          ...prev.mutunInteractive,
          memorizedCountByChapter: nextMap,
          stackRepetitionsByChapter: {
            ...prev.mutunInteractive.stackRepetitionsByChapter,
            [ch.id]: 0,
          },
          lastActionNotice: notice,
        },
      };
    });
  };

  const handleRateHemistich = (
    lineNumber: number,
    rating: 'mastered' | 'needs_review'
  ) => {
    setState((prev) => {
      const mId = prev.mutunInteractive.activeMatnId ?? 'tuhfat-al-atfal';
      const chId = prev.mutunInteractive.activeChapterId;
      const unitKey = getUnitRatingKey(mId, chId, lineNumber);
      return {
        ...prev,
        mutun: {
          ...prev.mutun,
          consolidationScore: Math.max(
            50,
            Math.min(100, prev.mutun.consolidationScore + (rating === 'mastered' ? 1 : -1))
          ),
        },
        mutunInteractive: {
          ...prev.mutunInteractive,
          hemistichRatings:
            mId === 'tuhfat-al-atfal'
              ? {
                  ...prev.mutunInteractive.hemistichRatings,
                  [lineNumber]: rating,
                }
              : prev.mutunInteractive.hemistichRatings,
          unitRatings: {
            ...(prev.mutunInteractive.unitRatings ?? {}),
            [unitKey]: rating,
          },
        },
      };
    });
  };

  const handleToggleChecklistItem = (chapterId: string, itemId: string) => {
    setState((prev) => {
      const existing = prev.mutunInteractive.chapterChecklist[chapterId] ?? {};
      return {
        ...prev,
        mutunInteractive: {
          ...prev.mutunInteractive,
          chapterChecklist: {
            ...prev.mutunInteractive.chapterChecklist,
            [chapterId]: {
              ...existing,
              [itemId]: !existing[itemId],
            },
          },
        },
      };
    });
  };

  const handleCertifyChapter = (chapterId: string) => {
    setState((prev) => ({
      ...prev,
      mutun: {
        ...prev.mutun,
        consolidationScore: Math.min(100, prev.mutun.consolidationScore + 2),
      },
      mutunInteractive: {
        ...prev.mutunInteractive,
        certifiedChapters: {
          ...prev.mutunInteractive.certifiedChapters,
          [chapterId]: true,
        },
      },
    }));
  };

  const handleMarkAllNear = (reviewed: boolean) => {
    setState((prev) => ({
      ...prev,
      [prev.mode]: {
        ...prev[prev.mode],
        nearReview: {
          ...prev[prev.mode].nearReview,
          items: prev[prev.mode].nearReview.items.map((item) => ({
            ...item,
            reviewedToday: reviewed,
            lastSelfRating: reviewed ? 'mastered' : item.lastSelfRating,
            lastQuality: reviewed ? 'mastered' : item.lastQuality,
          })),
        },
      },
    }));
  };

  const handleToggleFarSegment = (segmentId: string) => {
    setState((prev) => ({
      ...prev,
      [prev.mode]: {
        ...prev[prev.mode],
        farReview: {
          ...prev[prev.mode].farReview,
          segments: prev[prev.mode].farReview.segments.map((seg) =>
            seg.id === segmentId ? { ...seg, completed: !seg.completed } : seg
          ),
        },
      },
    }));
  };

  const handleMarkAllFar = (completed: boolean) => {
    setState((prev) => ({
      ...prev,
      [prev.mode]: {
        ...prev[prev.mode],
        farReview: {
          ...prev[prev.mode].farReview,
          segments: prev[prev.mode].farReview.segments.map((seg) => ({
            ...seg,
            completed,
          })),
        },
      },
    }));
  };

  const handleAddSession = (payload: Omit<SessionRecord, 'id' | 'dateLabel'>) => {
    const newSession: SessionRecord = {
      ...payload,
      id: `s-${Date.now()}`,
      dateLabel: 'اليوم · الآن',
    };
    setState((prev) => {
      const targetTrack = prev[payload.mode];
      const delta =
        payload.quality === 'mastered' ? 1 : payload.quality === 'needs_review' ? -1 : 0;
      return {
        ...prev,
        sessions: [newSession, ...prev.sessions],
        [payload.mode]: {
          ...targetTrack,
          consolidationScore: Math.max(
            50,
            Math.min(100, targetTrack.consolidationScore + delta)
          ),
        },
      };
    });
  };

  const handleDeleteSession = (id: string) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== id),
    }));
  };

  const handleSaveNabawiSetup = (config: NabawiSetupConfig) => {
    setState((prev) => {
      const nextMode: AppMode =
        config.programPath === 'quran'
          ? 'quran'
          : config.programPath === 'mutun'
          ? 'mutun'
          : prev.mode;
      const placement = calculateMutunPlacement(config.memorizedMatnIds);
      const recommended = MUTUN_LIBRARY.find(
        (m) => m.id === placement.recommendedMatnId
      );
      const recommendedContent = recommended
        ? resolveMatnContent(recommended, prev.mutunInteractive.customMutunData)
        : null;

      const shouldSwitchMatn =
        recommended && recommendedContent?.hasPlayableContent;

      return {
        ...prev,
        mode: nextMode,
        nabawiSetup: config,
        hasCompletedInitialSetup: true,
        mutunInteractive: shouldSwitchMatn
          ? {
              ...prev.mutunInteractive,
              activeMatnId: recommended.id,
              activeChapterId: recommendedContent.chapters[0].id,
              activeChapterIdByMatn: {
                ...(prev.mutunInteractive.activeChapterIdByMatn ?? {}),
                [recommended.id]: recommendedContent.chapters[0].id,
              },
            }
          : prev.mutunInteractive,
      };
    });
    setWizardOpen(false);
  };

  const handleToggleCircleDone = (periodId: CirclePeriodId) => {
    setState((prev) => {
      const cur = prev.nabawiSetup ?? DEFAULT_NABAWI_SETUP;
      return {
        ...prev,
        nabawiSetup: {
          ...cur,
          circleTasks: {
            ...cur.circleTasks,
            [periodId]: {
              ...cur.circleTasks[periodId],
              completedToday: !cur.circleTasks[periodId].completedToday,
            },
          },
        },
      };
    });
  };

  const handleJumpToPeriod = (periodId: CirclePeriodId) => {
    const path = nabawiSetup.programPath;
    if (path === 'mutun') {
      if (periodId === 'fajr' || periodId === 'duha') {
        setMutunSubTab('stacking');
      } else if (periodId === 'asr') {
        setMutunMasteryInitialMode('hemistich');
        setMutunSubTab('mastery');
      } else {
        setMutunSubTab('library');
      }
      setState((prev) => ({ ...prev, mode: 'mutun' }));
      setTimeout(() => {
        document.getElementById('mutun-tracks-heading')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 60);
      return;
    }

    setState((prev) => ({ ...prev, mode: 'quran' }));
    setQuranSubTab('dashboard');
    const targetId =
      periodId === 'fajr' || periodId === 'duha'
        ? 'quran-track-new'
        : periodId === 'asr'
        ? 'quran-track-near'
        : 'quran-track-far';
    setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
  };

  const handleCompleteStageExam = (record: StageExamRecord) => {
    setState((prev) => {
      const cur = prev.nabawiSetup ?? DEFAULT_NABAWI_SETUP;
      const filtered = cur.passedStageExams.filter((r) => r.id !== record.id);
      const newSession: SessionRecord = {
        id: `s-exam-${Date.now()}`,
        mode: record.kind === 'quran_5juz' ? 'quran' : 'mutun',
        track: 'far_review',
        title: record.title,
        durationMinutes: 25,
        quality: record.scorePercent >= 75 ? 'mastered' : 'needs_review',
        dateLabel: 'اليوم · الآن',
        note: `درجة الاختبار المرحلي: ${toArabicDigits(record.scorePercent)}٪`,
      };
      return {
        ...prev,
        sessions: [newSession, ...prev.sessions],
        nabawiSetup: {
          ...cur,
          passedStageExams: [record, ...filtered],
        },
      };
    });
    setActiveStageExam(null);
  };

  const handleResetDemo = () => {
    setState({
      mode: state.mode,
      quran: INITIAL_QURAN_DATA,
      quranInteractive: INITIAL_QURAN_INTERACTIVE,
      mutun: INITIAL_MUTUN_DATA,
      mutunInteractive: INITIAL_MUTUN_INTERACTIVE,
      sessions: INITIAL_SESSIONS,
      nabawiSetup: DEFAULT_NABAWI_SETUP,
      windowSize: 10,
      cycleDays: 14,
      dailyFocusDone: { new: false, link: false, review: false },
      quranPortion: DEFAULT_QURAN_PORTION,
      mutunPortion: DEFAULT_MUTUN_PORTION,
      mutunPriorMemorized: DEFAULT_MUTUN_PRIOR,
      hasCompletedInitialSetup: false,
      learnerLevel: 'intermediate',
    });
    setEntryView('welcome');
    setShowFullDashboard(false);
    setQuranSubTab('dashboard');
    setMutunSubTab('library');
    setLoadedQuranPage(SURAH_MULK_PAGES[562]);
    setActiveSurahNumber(67);
    setActiveSurahPageNumbers([562, 563, 564]);
    setQuranError(null);
    setQuranFromCache(false);
    setQuranFromFallback(false);
    setMinimalToast('تمت استعادة البيانات الافتراضية.');
  };

  // --- Calm Minimal Mode Helpers ---
  const windowSize = state.windowSize ?? 10;
  const cycleDays = state.cycleDays ?? 14;
  const dailyFocusDone = state.dailyFocusDone ?? {
    new: false,
    link: false,
    review: false,
  };
  const quranPortion = state.quranPortion ?? {
    ...DEFAULT_QURAN_PORTION,
    startPage: activeQuranPage.pageNumber,
    surahNumber: activeSurahNumber ?? 67,
  };
  const mutunPortion = state.mutunPortion ?? {
    ...DEFAULT_MUTUN_PORTION,
    selectedChapterIds: [activeMutunChapter.id],
  };
  const mutunPriorMemorized: MutunPriorMemorizedConfig =
    state.mutunPriorMemorized ?? {
      ...DEFAULT_MUTUN_PRIOR,
      memorizedMatnIds: nabawiSetup.memorizedMatnIds,
    };

  const nearWindowItems = state.quran.nearReview.items;
  const firstNearPage = nearWindowItems[0]?.unitNumber ?? 552;
  const lastNearPage =
    nearWindowItems[nearWindowItems.length - 1]?.unitNumber ?? 561;

  const isMutunOnly = nabawiSetup.programPath === 'mutun';
  const mutunIsPoetry = activeMatnContent.format === 'poetry';
  const mutunUnitsPerPage = mutunIsPoetry ? 8 : 4;
  const mutunDailyCount =
    mutunPortion.mode === 'pages'
      ? mutunPortion.pagesPerDay * mutunUnitsPerPage
      : mutunPortion.mode === 'lines'
      ? mutunPortion.linesPerDay
      : DAILY_NEW_LINES_COUNT;

  const resolveSurahLabel = (num: number) =>
    surahList.find((s) => s.number === num)?.name ??
    (num === 67 ? 'سورة الملك' : `سورة ${toArabicDigits(num)}`);

  const getQuranNewCardCopy = (): { subtitle: string; detail: string } => {
    if (quranPortion.mode === 'ayahs') {
      return {
        subtitle: `${resolveSurahLabel(quranPortion.surahNumber)} · آيات ${toArabicDigits(
          quranPortion.fromAyah
        )} – ${toArabicDigits(quranPortion.toAyah)}`,
        detail: `${toArabicDigits(
          Math.max(1, quranPortion.toAyah - quranPortion.fromAyah + 1)
        )} آية يومياً`,
      };
    }
    if (quranPortion.mode === 'surah') {
      return {
        subtitle: `${resolveSurahLabel(quranPortion.surahNumber)} كاملةً`,
        detail: `حفظ السورة وتثبيتها متصلةً`,
      };
    }
    if (quranPortion.mode === 'scattered_surahs') {
      const list = quranPortion.scatteredSurahNumbers.length
        ? quranPortion.scatteredSurahNumbers
        : [quranPortion.surahNumber];
      const idx = quranPortion.activeScatteredIndex % list.length;
      const currentNum = list[idx];
      return {
        subtitle: resolveSurahLabel(currentNum),
        detail: `سور متفرقة · ${toArabicDigits(idx + 1)} من ${toArabicDigits(list.length)}`,
      };
    }
    const startP = quranPortion.startPage;
    const endP = Math.min(604, startP + Math.max(1, quranPortion.pagesPerDay) - 1);
    return {
      subtitle:
        endP > startP
          ? `صفحات ${toArabicDigits(startP)} – ${toArabicDigits(endP)}`
          : `صفحة ${toArabicDigits(startP)}`,
      detail: `${toArabicDigits(quranPortion.pagesPerDay)} ${
        quranPortion.pagesPerDay === 1 ? 'صفحة' : 'صفحات'
      } يومياً`,
    };
  };

  const getMutunNewCardCopy = (): { subtitle: string; detail: string } => {
    if (mutunPortion.mode === 'chapters') {
      const chosen = activeMatnContent.chapters.filter((ch) =>
        mutunPortion.selectedChapterIds.includes(ch.id)
      );
      const firstTitle = chosen[0]?.title ?? activeMutunChapter.title;
      return {
        subtitle: `${activeMatn.title} · ${firstTitle}`,
        detail:
          chosen.length > 1
            ? `${toArabicDigits(chosen.length)} أبواب محددة`
            : 'باب كامل',
      };
    }
    if (mutunPortion.mode === 'pages') {
      return {
        subtitle: `${activeMatn.title} · ${activeMutunChapter.title}`,
        detail: `${toArabicDigits(mutunPortion.pagesPerDay)} ${
          mutunPortion.pagesPerDay === 1 ? 'صفحة' : 'صفحات'
        } (نحو ${toArabicDigits(mutunDailyCount)} ${mutunIsPoetry ? 'أبيات' : 'فقرات'})`,
      };
    }
    return {
      subtitle: `${activeMatn.title} · ${activeMutunChapter.title}`,
      detail: `${toArabicDigits(mutunPortion.linesPerDay)} ${
        mutunIsPoetry ? 'أبيات' : 'فقرات'
      } يومياً`,
    };
  };

  const quranNewCopy = getQuranNewCardCopy();
  const mutunNewCopy = getMutunNewCardCopy();

  const learnerLevel: LearnerLevel = state.learnerLevel ?? 'intermediate';
  const showMutunDashboard = state.mode === 'mutun';

  const quranNewProgress = dailyFocusDone.new
    ? 100
    : Math.min(
        95,
        Math.round(
          ((qi.pageRepetitions[activeQuranPage.pageNumber] ?? 0) / 5) * 100
        )
      );
  const quranNearDoneCount = state.quran.nearReview.items.filter(
    (i) => i.reviewedToday
  ).length;
  const quranNearProgress = dailyFocusDone.link
    ? 100
    : state.quran.nearReview.items.length
    ? Math.round((quranNearDoneCount / state.quran.nearReview.items.length) * 100)
    : 0;
  const quranFarDoneCount = state.quran.farReview.segments.filter(
    (s) => s.completed
  ).length;
  const quranFarProgress = dailyFocusDone.review
    ? 100
    : state.quran.farReview.segments.length
    ? Math.round((quranFarDoneCount / state.quran.farReview.segments.length) * 100)
    : 0;

  const activeChMemCount = Math.min(
    activeMutunChapter.lines.length,
    mi.memorizedCountByChapter[activeMutunChapter.id] ?? 0
  );
  const mutunChapterProgress = dailyFocusDone.new
    ? 100
    : activeMutunChapter.lines.length
    ? Math.round((activeChMemCount / activeMutunChapter.lines.length) * 100)
    : 0;
  const mutunStackReps = Math.min(
    STACK_TARGET_REPS,
    mi.stackRepetitionsByChapter[activeMutunChapter.id] ?? 0
  );
  const mutunLinkProgress = dailyFocusDone.link
    ? 100
    : Math.round((mutunStackReps / STACK_TARGET_REPS) * 100);
  const totalMatnMem = activeMatnContent.chapters.reduce(
    (s, c) => s + Math.min(c.lines.length, mi.memorizedCountByChapter[c.id] ?? 0),
    0
  );
  const mutunFarProgress = dailyFocusDone.review
    ? 100
    : Math.round((totalMatnMem / Math.max(1, activeMatnContent.totalUnits)) * 100);

  const structuredPlanCards: StructuredPlanCard[] = showMutunDashboard
    ? [
        {
          id: 'new',
          stepTitle: '1. الحفظ الجديد',
          targetTitle: mutunNewCopy.subtitle,
          rangeLabel: mutunNewCopy.detail,
          explanation:
            'اقرأ الأبيات أو الفقرات الجديدة بتأنٍّ وتفهّم معناها، ثم أخفِ النص وكرّرها حتى تثبت.',
          progressPercent: mutunChapterProgress,
          completedToday: dailyFocusDone.new,
        },
        {
          id: 'link',
          stepTitle: '2. الربط القريب',
          targetTitle: `${activeMatn.title} · ${activeMutunChapter.title}`,
          rangeLabel: `كتلة تراكمية (${toArabicDigits(
            Math.max(activeChMemCount, mutunDailyCount)
          )} ${mutunIsPoetry ? 'أبيات' : 'فقرات'})`,
          explanation:
            'اجمع ما حفظته اليوم مع السابق من نفس الباب في تلاوة متصلة وكرّر الكتلة ٥ مرات.',
          progressPercent: mutunLinkProgress,
          completedToday: dailyFocusDone.link,
        },
        {
          id: 'review',
          stepTitle: '3. المراجعة الدورية',
          targetTitle: `${activeMatn.title} · ${activeMatnContent.chapters[0]?.title ?? activeMatn.title}`,
          rangeLabel: `المحفوظ الكلي: ${toArabicDigits(totalMatnMem)} من ${toArabicDigits(
            activeMatnContent.totalUnits
          )} ${mutunIsPoetry ? 'بيت' : 'فقرة'}`,
          explanation:
            'اسرد الأبواب السابقة متصلةً للحفاظ على استحضار المتن كاملاً دون تردّد أو نسيان.',
          progressPercent: mutunFarProgress,
          completedToday: dailyFocusDone.review,
        },
      ]
    : [
        {
          id: 'new',
          stepTitle: '1. الحفظ الجديد',
          targetTitle: quranNewCopy.subtitle,
          rangeLabel:
            nabawiSetup.programPath === 'combined'
              ? `${quranNewCopy.detail} + ${mutunNewCopy.detail} (${activeMatn.title})`
              : quranNewCopy.detail,
          explanation:
            'اقرأ الورد نظراً بإتقان، ثم فعّل إخفاء النص وكرّره ٥ مرات مع اختبار ربط أواخر الآيات.',
          progressPercent: quranNewProgress,
          completedToday: dailyFocusDone.new,
        },
        {
          id: 'link',
          stepTitle: '2. الربط القريب',
          targetTitle: `صفحات ${toArabicDigits(firstNearPage)} – ${toArabicDigits(
            lastNearPage
          )}`,
          rangeLabel: `آخر ${toArabicDigits(nearWindowItems.length)} صفحات محفوظة`,
          explanation:
            'اسرد الصفحات الأخيرة متصلةً قبل إضافة الدرس الجديد لترسيخ الترابط ومنع التفلت.',
          progressPercent: quranNearProgress,
          completedToday: dailyFocusDone.link,
        },
        {
          id: 'review',
          stepTitle: '3. المراجعة الدورية',
          targetTitle: state.quran.farReview.todayBlockTitle,
          rangeLabel: state.quran.farReview.todayBlockRange,
          explanation:
            'راجع حصتك اليومية من الدورة البعيدة لتبقى جميع الأجزاء المحفوظة حاضرةً وثابتة.',
          progressPercent: quranFarProgress,
          completedToday: dailyFocusDone.review,
        },
      ];

  const loadFocusQuranPage = async (pageNum: number) => {
    const safePage = Math.max(1, Math.min(604, pageNum));
    setFocusPageNumber(safePage);
    setFocusLoading(true);
    setFocusError(null);
    try {
      const res = await fetchPageUthmani(safePage);
      setFocusQuranPage(res.data);
    } catch {
      setFocusError('تعذر جلب هذه الصفحة حالياً. تحقق من الاتصال أو حاول لاحقاً.');
    } finally {
      setFocusLoading(false);
    }
  };

  const loadFocusSurahPortion = async (
    surahNum: number,
    ayahRange?: { from: number; to: number }
  ) => {
    setFocusLoading(true);
    setFocusError(null);
    try {
      const res = await fetchSurahUthmani(surahNum);
      const firstPageNum = res.data.pageNumbers[0];
      if (ayahRange) {
        const allVerses = res.data.pageNumbers.flatMap(
          (pn) => res.data.pagesByNumber[pn]?.verses ?? []
        );
        const filtered = allVerses.filter(
          (v) => v.number >= ayahRange.from && v.number <= ayahRange.to
        );
        const firstPg = res.data.pagesByNumber[firstPageNum];
        setFocusPageNumber(firstPageNum);
        setFocusQuranPage({
          pageNumber: firstPageNum,
          surahName: firstPg?.surahName ?? resolveSurahLabel(surahNum),
          juzNumber: filtered[0]?.juzNumber ?? firstPg?.juzNumber ?? 1,
          ayahRangeLabel: `الآيات ${toArabicDigits(ayahRange.from)} – ${toArabicDigits(
            ayahRange.to
          )}`,
          bismillahBefore: ayahRange.from === 1 && surahNum !== 1 && surahNum !== 9,
          verses: filtered.length > 0 ? filtered : firstPg?.verses ?? [],
        });
      } else {
        setFocusPageNumber(firstPageNum);
        setFocusQuranPage(res.data.pagesByNumber[firstPageNum]);
      }
    } catch {
      setFocusError('تعذر جلب السورة المطلوبة حالياً. تحقق من الاتصال وحاول لاحقاً.');
    } finally {
      setFocusLoading(false);
    }
  };

  const handleStartFocusCard = (slot: DailyFocusSlot) => {
    if (!state.hasCompletedInitialSetup) {
      setSetupAlertOpen(true);
      return;
    }
    setFocusSlot(slot);
    setFocusKindOverride(showMutunDashboard ? 'mutun' : 'quran');
    setFocusReps(0);
    setFocusError(null);

    if (showMutunDashboard) {
      setFocusQuranPage(null);
      setFocusPageNumber(null);
      return;
    }

    if (slot === 'new') {
      if (quranPortion.mode === 'ayahs') {
        void loadFocusSurahPortion(quranPortion.surahNumber, {
          from: quranPortion.fromAyah,
          to: quranPortion.toAyah,
        });
      } else if (quranPortion.mode === 'surah') {
        void loadFocusSurahPortion(quranPortion.surahNumber);
      } else if (quranPortion.mode === 'scattered_surahs') {
        const list = quranPortion.scatteredSurahNumbers.length
          ? quranPortion.scatteredSurahNumbers
          : [quranPortion.surahNumber];
        const targetSurah = list[quranPortion.activeScatteredIndex % list.length];
        void loadFocusSurahPortion(targetSurah);
      } else {
        void loadFocusQuranPage(quranPortion.startPage);
      }
    } else if (slot === 'link') {
      void loadFocusQuranPage(lastNearPage);
    } else {
      const fallbackReviewPage = Math.max(1, firstNearPage - 1);
      void loadFocusQuranPage(fallbackReviewPage);
    }
  };

  const handleCompleteFocusSession = () => {
    if (!focusSlot) return;
    const slot = focusSlot;

    if (slot === 'new') {
      const completingMutun = (focusKindOverride ?? (showMutunDashboard ? 'mutun' : 'quran')) === 'mutun';
      if (completingMutun) {
        if (mutunPortion.mode === 'chapters') {
          const validChapterIds = activeMatnContent.chapters
            .filter((ch) => mutunPortion.selectedChapterIds.includes(ch.id))
            .map((ch) => ch.id);
          handleCompleteMutunBatch(
            undefined,
            validChapterIds.length > 0 ? validChapterIds : [activeMutunChapter.id]
          );
        } else {
          handleCompleteMutunBatch(mutunDailyCount);
        }
      } else {
        handleCompleteQuranPage();
        // Silently advance custom Quran portion pointer
        setState((prev) => {
          const qp = prev.quranPortion ?? DEFAULT_QURAN_PORTION;
          if (qp.mode === 'pages') {
            return {
              ...prev,
              quranPortion: {
                ...qp,
                startPage: Math.min(604, qp.startPage + Math.max(1, qp.pagesPerDay)),
              },
            };
          }
          if (qp.mode === 'ayahs') {
            const span = Math.max(1, qp.toAyah - qp.fromAyah + 1);
            const maxAyah =
              surahList.find((s) => s.number === qp.surahNumber)?.numberOfAyahs ?? 300;
            const nextFrom = qp.toAyah < maxAyah ? qp.toAyah + 1 : 1;
            const nextTo = Math.min(maxAyah, nextFrom + span - 1);
            return {
              ...prev,
              quranPortion: { ...qp, fromAyah: nextFrom, toAyah: nextTo },
            };
          }
          if (qp.mode === 'scattered_surahs' && qp.scatteredSurahNumbers.length > 1) {
            return {
              ...prev,
              quranPortion: {
                ...qp,
                activeScatteredIndex:
                  (qp.activeScatteredIndex + 1) % qp.scatteredSurahNumbers.length,
              },
            };
          }
          return prev;
        });
      }
      setMinimalToast('تم إنجاز ورد «الجديد» وتحديث جدولك تلقائياً.');
    } else if (slot === 'link') {
      handleMarkAllNear(true);
      setMinimalToast('تم إنجاز «الربط» وحُفظت مراجعة اليوم.');
    } else {
      handleMarkAllFar(true);
      setMinimalToast('تم إنجاز «المراجعة» وتحديث الدورة تلقائياً.');
    }

    setState((prev) => ({
      ...prev,
      dailyFocusDone: {
        ...(prev.dailyFocusDone ?? { new: false, link: false, review: false }),
        [slot]: true,
      },
    }));

    setFocusSlot(null);
    setFocusKindOverride(null);
  };

  const handleQuickSetupSave = (payload: {
    programPath: NabawiSetupConfig['programPath'];
    quranPortion: QuranPortionConfig;
    mutunPortion: MutunPortionConfig;
    mutunPriorMemorized: MutunPriorMemorizedConfig;
    matnId: string;
    memorizedJuz: number[];
  }) => {
    setState((prev) => {
      const curSetup = prev.nabawiSetup ?? DEFAULT_NABAWI_SETUP;
      const targetMatn = MUTUN_LIBRARY.find((m) => m.id === payload.matnId);
      const targetContent = targetMatn
        ? resolveMatnContent(targetMatn, prev.mutunInteractive.customMutunData)
        : null;
      const chosenChId =
        payload.mutunPortion.mode === 'chapters' &&
        payload.mutunPortion.selectedChapterIds[0]
          ? payload.mutunPortion.selectedChapterIds[0]
          : targetContent?.chapters[0]?.id;

      const nextMemMap =
        targetMatn && targetContent?.hasPlayableContent
          ? applyMutunPriorToChapterCounts(
              prev.mutunInteractive.memorizedCountByChapter,
              targetMatn.id,
              targetContent.chapters,
              targetContent.format,
              payload.mutunPriorMemorized
            )
          : prev.mutunInteractive.memorizedCountByChapter;

      return {
        ...prev,
        mode: payload.programPath === 'mutun' ? 'mutun' : 'quran',
        nabawiSetup: {
          ...curSetup,
          programPath: payload.programPath,
          memorizedJuz: payload.memorizedJuz,
          memorizedMatnIds: payload.mutunPriorMemorized.memorizedMatnIds,
        },
        quranPortion: payload.quranPortion,
        mutunPortion: payload.mutunPortion,
        mutunPriorMemorized: payload.mutunPriorMemorized,
        hasCompletedInitialSetup: true,
        mutunInteractive:
          targetMatn && targetContent?.hasPlayableContent && chosenChId
            ? {
                ...prev.mutunInteractive,
                activeMatnId: targetMatn.id,
                activeChapterId: chosenChId,
                memorizedCountByChapter: nextMemMap,
                activeChapterIdByMatn: {
                  ...(prev.mutunInteractive.activeChapterIdByMatn ?? {}),
                  [targetMatn.id]: chosenChId,
                },
              }
            : {
                ...prev.mutunInteractive,
                memorizedCountByChapter: nextMemMap,
              },
        dailyFocusDone: { new: false, link: false, review: false },
      };
    });

    if (payload.programPath === 'quran' || payload.programPath === 'combined') {
      if (payload.quranPortion.mode === 'pages') {
        void loadQuranPage(payload.quranPortion.startPage);
      } else if (payload.quranPortion.mode === 'scattered_surahs') {
        const firstSurah =
          payload.quranPortion.scatteredSurahNumbers[0] ??
          payload.quranPortion.surahNumber;
        void loadQuranSurah(firstSurah);
      } else {
        void loadQuranSurah(payload.quranPortion.surahNumber);
      }
    }

    setQuickSetupOpen(false);
    setMinimalToast('تم حفظ مقدار الحفظ وتحديث خطتك.');
  };

  const handleExportBackup = () => {
    try {
      const blob = new Blob([JSON.stringify(state, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'al-muthabbit-backup.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setMinimalToast('تم تنزيل نسخة احتياطية من بياناتك.');
    } catch {
      setMinimalToast('تعذر تصدير النسخة الاحتياطية حالياً.');
    }
  };

  // Build focus mode content object
  const activeFocusContent: FocusSessionContent | null = (() => {
    if (!focusSlot) return null;
    const isFocusMutun =
      (focusKindOverride ?? (showMutunDashboard ? 'mutun' : 'quran')) === 'mutun';
    if (isFocusMutun) {
      const memCount = Math.min(
        activeMutunChapter.lines.length,
        mi.memorizedCountByChapter[activeMutunChapter.id] ?? 0
      );

      let lines = activeMutunChapter.lines;
      let subheading = `${activeMatn.title} · ${activeMutunChapter.title}`;

      if (focusSlot === 'new') {
        if (mutunPortion.mode === 'chapters') {
          const chosenChapters = activeMatnContent.chapters.filter((ch) =>
            mutunPortion.selectedChapterIds.includes(ch.id)
          );
          lines = chosenChapters.length
            ? chosenChapters.flatMap((ch) => ch.lines)
            : activeMutunChapter.lines;
          subheading =
            chosenChapters.length > 1
              ? `${activeMatn.title} · ${toArabicDigits(chosenChapters.length)} أبواب`
              : `${activeMatn.title} · ${chosenChapters[0]?.title ?? activeMutunChapter.title}`;
        } else {
          lines = activeMutunChapter.lines.slice(
            memCount,
            Math.min(activeMutunChapter.lines.length, memCount + mutunDailyCount)
          );
          subheading = `${activeMatn.title} · ${mutunNewCopy.detail}`;
        }
      } else if (focusSlot === 'link') {
        lines = activeMutunChapter.lines.slice(
          0,
          Math.max(mutunDailyCount, memCount + mutunDailyCount)
        );
      } else {
        lines = activeMatnContent.chapters[0]?.lines ?? activeMutunChapter.lines;
      }

      return {
        slot: focusSlot,
        heading:
          focusSlot === 'new' ? 'الجديد' : focusSlot === 'link' ? 'الربط' : 'المراجعة',
        subheading,
        kind: 'mutun',
        mutunLines: lines.length > 0 ? lines : activeMutunChapter.lines,
        mutunFormat: activeMatnContent.format,
      };
    }

    const displayPage = focusQuranPage ?? activeQuranPage;
    const isLink = focusSlot === 'link';
    const currentIdx = isLink
      ? nearWindowItems.findIndex((it) => it.unitNumber === focusPageNumber)
      : -1;
    const allowQuranPageStep =
      focusSlot === 'review' ||
      (focusSlot === 'new' && quranPortion.mode !== 'ayahs');

    return {
      slot: focusSlot,
      heading:
        focusSlot === 'new' ? 'الجديد' : focusSlot === 'link' ? 'الربط' : 'المراجعة',
      subheading:
        focusSlot === 'new' && quranPortion.mode === 'ayahs'
          ? `${displayPage.surahName} · ${displayPage.ayahRangeLabel}`
          : `${displayPage.surahName} · صفحة ${toArabicDigits(displayPage.pageNumber)}`,
      kind: 'quran',
      quranPage: displayPage,
      quranLoading: focusLoading,
      quranError: focusError,
      pageStep: isLink
        ? {
            current: Math.max(0, currentIdx) + 1,
            total: nearWindowItems.length,
            label: `صفحة ${toArabicDigits(displayPage.pageNumber)}`,
            onPrev:
              currentIdx > 0
                ? () => void loadFocusQuranPage(nearWindowItems[currentIdx - 1].unitNumber)
                : undefined,
            onNext:
              currentIdx >= 0 && currentIdx < nearWindowItems.length - 1
                ? () => void loadFocusQuranPage(nearWindowItems[currentIdx + 1].unitNumber)
                : undefined,
          }
        : allowQuranPageStep
        ? {
            current: displayPage.pageNumber,
            total: 604,
            label: `صفحة ${toArabicDigits(displayPage.pageNumber)}`,
            onPrev:
              displayPage.pageNumber > 1
                ? () => void loadFocusQuranPage(displayPage.pageNumber - 1)
                : undefined,
            onNext:
              displayPage.pageNumber < 604
                ? () => void loadFocusQuranPage(displayPage.pageNumber + 1)
                : undefined,
          }
        : undefined,
    };
  })();

  const handleCompleteOnboarding = (payload: {
    level: LearnerLevel;
    programPath: NabawiProgramPath;
    quranPortion: QuranPortionConfig;
    mutunPortion: MutunPortionConfig;
    mutunPriorMemorized: MutunPriorMemorizedConfig;
    matnId: string;
    memorizedJuz: number[];
  }) => {
    setState((prev) => {
      const curSetup = prev.nabawiSetup ?? DEFAULT_NABAWI_SETUP;
      const targetMatn = MUTUN_LIBRARY.find((m) => m.id === payload.matnId);
      const targetContent = targetMatn
        ? resolveMatnContent(targetMatn, prev.mutunInteractive.customMutunData)
        : null;
      const chosenChId =
        payload.mutunPortion.mode === 'chapters' &&
        payload.mutunPortion.selectedChapterIds[0]
          ? payload.mutunPortion.selectedChapterIds[0]
          : targetContent?.chapters[0]?.id;

      const nextMemMap =
        targetMatn && targetContent?.hasPlayableContent
          ? applyMutunPriorToChapterCounts(
              prev.mutunInteractive.memorizedCountByChapter,
              targetMatn.id,
              targetContent.chapters,
              targetContent.format,
              payload.mutunPriorMemorized
            )
          : prev.mutunInteractive.memorizedCountByChapter;

      return {
        ...prev,
        mode: payload.programPath === 'mutun' ? 'mutun' : 'quran',
        learnerLevel: payload.level,
        hasCompletedInitialSetup: true,
        nabawiSetup: {
          ...curSetup,
          programPath: payload.programPath,
          memorizedJuz: payload.memorizedJuz,
          memorizedMatnIds: payload.mutunPriorMemorized.memorizedMatnIds,
        },
        quranPortion: payload.quranPortion,
        mutunPortion: payload.mutunPortion,
        mutunPriorMemorized: payload.mutunPriorMemorized,
        mutunInteractive:
          targetMatn && targetContent?.hasPlayableContent && chosenChId
            ? {
                ...prev.mutunInteractive,
                activeMatnId: targetMatn.id,
                activeChapterId: chosenChId,
                memorizedCountByChapter: nextMemMap,
                activeChapterIdByMatn: {
                  ...(prev.mutunInteractive.activeChapterIdByMatn ?? {}),
                  [targetMatn.id]: chosenChId,
                },
              }
            : {
                ...prev.mutunInteractive,
                memorizedCountByChapter: nextMemMap,
              },
        dailyFocusDone: { new: false, link: false, review: false },
      };
    });

    if (payload.programPath === 'quran' || payload.programPath === 'combined') {
      if (payload.quranPortion.mode === 'pages') {
        void loadQuranPage(payload.quranPortion.startPage);
      } else if (payload.quranPortion.mode === 'scattered_surahs') {
        const firstSurah =
          payload.quranPortion.scatteredSurahNumbers[0] ??
          payload.quranPortion.surahNumber;
        void loadQuranSurah(firstSurah);
      } else {
        void loadQuranSurah(payload.quranPortion.surahNumber);
      }
    }

    setEntryView('dashboard');
    setMinimalToast('تم اعتماد خطتك اليومية بنجاح — بارك الله في حفظك.');
  };

  const handleBrowseFromWelcome = () => {
    setDefaultLibraryTab('quran');
    setEntryView('dashboard');
    setTimeout(() => {
      document.getElementById('library-section')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 80);
  };

  const handleOpenSurahInFocus = (surahNumber: number) => {
    setActiveSurahNumber(surahNumber);
    setFocusKindOverride('quran');
    setFocusSlot('new');
    setFocusReps(0);
    setFocusError(null);
    void loadFocusSurahPortion(surahNumber);
  };

  const dailyRecitationSessions =
    state.dailyRecitationSessions ?? INITIAL_RECITATION_SESSIONS;

  const handleSaveRecitationSession = (session: DailyRecitationSession) => {
    const report = computeRecitationQuality(session.errors);
    const summaryRecord: SessionRecord = {
      id: `s-${session.id}`,
      mode: session.mode,
      track: session.track,
      title: `${session.title} · ${session.rangeLabel}`,
      durationMinutes: session.durationMinutes,
      quality: report.qualityRating,
      dateLabel: session.dateLabel,
      note: `تقييم التسميع: ${toArabicDigits(session.qualityScore)}٪ (${session.qualityGrade}) · ${toArabicDigits(
        session.errors.length
      )} أخطاء`,
    };
    setState((prev) => ({
      ...prev,
      dailyRecitationSessions: [
        session,
        ...(prev.dailyRecitationSessions ?? INITIAL_RECITATION_SESSIONS),
      ],
      sessions: [summaryRecord, ...prev.sessions],
    }));
  };

  const handleDeleteRecitationSession = (id: string) => {
    setState((prev) => ({
      ...prev,
      dailyRecitationSessions: (
        prev.dailyRecitationSessions ?? INITIAL_RECITATION_SESSIONS
      ).filter((s) => s.id !== id),
    }));
  };

  if (!showFullDashboard && entryView === 'recitation') {
    return (
      <RecitationLogPage
        defaultMode={state.mode}
        defaultSurahNumber={activeSurahNumber ?? 67}
        defaultMatnId={activeMatn.id}
        surahList={surahList}
        sessions={dailyRecitationSessions}
        onSaveSession={handleSaveRecitationSession}
        onDeleteSession={handleDeleteRecitationSession}
        onBack={() => setEntryView('dashboard')}
      />
    );
  }

  if (!showFullDashboard && entryView === 'welcome') {
    return (
      <WelcomeScreen
        onStartOnboarding={() => setEntryView('onboarding')}
        onBrowseLibrary={handleBrowseFromWelcome}
      />
    );
  }

  if (!showFullDashboard && entryView === 'onboarding') {
    return (
      <GuidedOnboarding
        initialLevel={learnerLevel}
        initialPath={nabawiSetup.programPath}
        initialQuranPortion={quranPortion}
        initialMutunPortion={mutunPortion}
        initialMutunPriorMemorized={mutunPriorMemorized}
        initialMatnId={activeMatn.id}
        initialMemorizedJuz={nabawiSetup.memorizedJuz}
        customMutunData={mi.customMutunData}
        surahList={surahList}
        onComplete={handleCompleteOnboarding}
        onCancel={() =>
          setEntryView(state.hasCompletedInitialSetup ? 'dashboard' : 'welcome')
        }
      />
    );
  }

  if (!showFullDashboard) {
    return (
      <>
        <StructuredDashboard
          level={learnerLevel}
          hasCompletedSetup={Boolean(state.hasCompletedInitialSetup)}
          activeMode={state.mode}
          onChangeMode={(nextMode) => setState((prev) => ({ ...prev, mode: nextMode }))}
          cards={structuredPlanCards}
          toastMessage={minimalToast}
          onDismissToast={() => setMinimalToast(null)}
          onStartCard={handleStartFocusCard}
          onChangeLevelOrPath={() => setEntryView('onboarding')}
          onOpenAdvancedSettings={() => setAdvancedOpen(true)}
          onOpenFullTools={() => setShowFullDashboard(true)}
          onOpenRecitationLog={() => setEntryView('recitation')}
          defaultLibraryTab={defaultLibraryTab}
          surahList={surahList}
          surahListLoading={surahListLoading}
          surahListError={surahListError}
          activeSurahNumber={activeSurahNumber}
          onRetrySurahList={() => void loadSurahIndex(true)}
          onOpenSurah={handleOpenSurahInFocus}
          mutunLibrary={MUTUN_LIBRARY}
          activeMatnId={activeMatn.id}
          memorizedCountByChapter={mi.memorizedCountByChapter}
          customMutunData={mi.customMutunData}
          onSelectMatnForStudy={(matnId) => {
            const target = MUTUN_LIBRARY.find((m) => m.id === matnId);
            if (!target) return;
            const resolved = resolveMatnContent(target, mi.customMutunData);
            if (!resolved.hasPlayableContent) {
              setImportModalMatn(target);
              return;
            }
            handleSelectMatnForStudy(matnId);
            setState((prev) => ({ ...prev, mode: 'mutun' }));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenImportModal={(matn) => setImportModalMatn(matn)}
        />

        {activeFocusContent && (
          <FocusRecitationMode
            content={
              focusKindOverride === 'quran' && focusQuranPage
                ? {
                    ...activeFocusContent,
                    kind: 'quran',
                    quranPage: focusQuranPage,
                    quranLoading: focusLoading,
                    quranError: focusError,
                    subheading: `${focusQuranPage.surahName} · صفحة ${toArabicDigits(
                      focusQuranPage.pageNumber
                    )}`,
                  }
                : activeFocusContent
            }
            initialReps={focusReps}
            onIncrementRep={() => setFocusReps((r) => r + 1)}
            onComplete={handleCompleteFocusSession}
            onClose={() => {
              setFocusSlot(null);
              setFocusKindOverride(null);
            }}
          />
        )}

        {quickSetupOpen && (
          <QuickSetupModal
            initialPath={nabawiSetup.programPath}
            initialQuranPortion={quranPortion}
            initialMutunPortion={mutunPortion}
            initialMutunPriorMemorized={mutunPriorMemorized}
            initialMatnId={activeMatn.id}
            initialMemorizedJuzCount={nabawiSetup.memorizedJuz.length}
            customMutunData={mi.customMutunData}
            surahList={surahList}
            isFirstVisit={!state.hasCompletedInitialSetup}
            onClose={() => setQuickSetupOpen(false)}
            onSave={handleQuickSetupSave}
            onOpenAdvanced={() => setAdvancedOpen(true)}
          />
        )}

        {setupAlertOpen && (
          <SetupRequiredModal
            onOpenSetup={() => {
              setSetupAlertOpen(false);
              setEntryView('onboarding');
            }}
            onClose={() => setSetupAlertOpen(false)}
          />
        )}

        {advancedOpen && (
          <AdvancedSettingsDrawer
            windowSize={windowSize}
            cycleDays={cycleDays}
            mistakeCount={activeMistakeCount}
            onChangeWindowSize={(size) =>
              setState((prev) => ({ ...prev, windowSize: size }))
            }
            onChangeCycleDays={(days) =>
              setState((prev) => ({ ...prev, cycleDays: days }))
            }
            onOpenFullWizard={() => setWizardOpen(true)}
            onOpenMutunLibrary={() => {
              setState((prev) => ({ ...prev, mode: 'mutun' }));
              setMutunSubTab('library');
              setShowFullDashboard(true);
            }}
            onOpenImportMatn={() => setImportModalMatn(activeMatn)}
            onOpenMistakeLog={() => {
              setState((prev) => ({ ...prev, mode: 'quran' }));
              setQuranSubTab('mistakes');
              setShowFullDashboard(true);
            }}
            onOpenStageExam={() => {
              if (availableStageExams[0]) {
                setActiveStageExam(availableStageExams[0]);
              } else {
                setMinimalToast('أكمل ٥ أجزاء أو متناً واحداً لفتح اختبار المرحلة.');
              }
            }}
            onOpenFullDashboard={() => setShowFullDashboard(true)}
            onExportBackup={handleExportBackup}
            onResetAll={handleResetDemo}
            onClose={() => setAdvancedOpen(false)}
          />
        )}

        {importModalMatn && (
          <MutunImportModal
            matn={importModalMatn}
            isCustom={Boolean(mi.customMutunData?.[importModalMatn.id]?.chapters?.length)}
            onClose={() => setImportModalMatn(null)}
            onImport={handleImportMatn}
            onRestoreDefault={handleRestoreMatnDefault}
          />
        )}

        {wizardOpen && (
          <NabawiSetupWizard
            initialConfig={nabawiSetup}
            onClose={() => setWizardOpen(false)}
            onSave={handleSaveNabawiSetup}
          />
        )}

        {activeStageExam && (
          <StageExamModal
            exam={activeStageExam}
            existingRecord={nabawiSetup.passedStageExams.find(
              (r) => r.id === activeStageExam.id
            )}
            onClose={() => setActiveStageExam(null)}
            onComplete={handleCompleteStageExam}
          />
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-[#FAF7F0] islamic-lattice-subtle flex flex-col">
      <div className="w-full bg-[#09382D] text-[#FFFCF7] px-4 sm:px-8 py-2.5 flex items-center justify-between gap-3 text-xs">
        <span className="font-medium">الوضع التفصيلي المتقدم</span>
        <button
          type="button"
          onClick={() => setShowFullDashboard(false)}
          className="px-3 py-1 rounded-md bg-[#FFFCF7] text-[#09382D] font-bold cursor-pointer hover:bg-[#EFE8D8] whitespace-nowrap"
        >
          العودة إلى اليوم في الحلقة
        </button>
      </div>

      <TopNav
        mode={state.mode}
        onModeChange={(nextMode) => setState((prev) => ({ ...prev, mode: nextMode }))}
        onOpenLogModal={() => setLogModalOpen(true)}
      />

      <main className="flex-1 w-full fluid-shell py-5 sm:py-7 lg:py-8 space-y-6 sm:space-y-8 lg:space-y-10 min-w-0">
        {/* Hero Banner & Statistics Header */}
        <StatsHeader
          data={activeDisplayData}
          dailyProgressPercent={dailyProgressPercent}
          completedTracksCount={completedTracksCount}
        />

        {/* Official Al-Masjid An-Nabawi Circle Timings & Placement Summary */}
        <NabawiDailyRoutine
          setup={nabawiSetup}
          availableExams={availableStageExams}
          onToggleCircleDone={handleToggleCircleDone}
          onJumpToPeriod={handleJumpToPeriod}
          onOpenWizard={() => setWizardOpen(true)}
          onOpenStageExam={(exam) => setActiveStageExam(exam)}
        />

        {/* Quran Mode Content */}
        {state.mode === 'quran' ? (
          <>
            {/* Section Bar with Dashboard vs Mistake Log Tab */}
            <section aria-label="أقسام مسار القرآن الكريم" className="space-y-5 sm:space-y-6 w-full min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-2 border-b border-[#E5DCC9]">
                <div className="min-w-0">
                  <h2 className="font-amiri type-section font-bold text-[#09382D]">
                    {quranSubTab === 'dashboard'
                      ? 'المهام اليومية الثلاث'
                      : 'سجل الأخطاء والمشتبهات'}
                  </h2>
                  <p className="text-sm text-[#4A5751] mt-1">
                    {quranSubTab === 'dashboard'
                      ? 'جميع سور القرآن الكريم (١١٤ سورة · ٦٠٤ صفحات) بالرسم العثماني مع حفظ محلي، نافذة آخر ١٠ صفحات دوّارة، وتقييم ذاتي مباشر.'
                      : 'المواضع والروابط التي سجّلت فيها خطأً أو تردداً بسيطاً لتكون أولوية مراجعتك غداً.'}
                  </p>
                </div>

                {/* Clean Sub-tab Switcher */}
                <div
                  role="tablist"
                  aria-label="التبديل بين المهام اليومية وسجل الأخطاء"
                  className="grid grid-cols-2 sm:inline-flex items-center p-1 rounded-lg bg-[#EFE8D8] border border-[#E2D8C3] w-full sm:w-auto shrink-0"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={quranSubTab === 'dashboard'}
                    onClick={() => setQuranSubTab('dashboard')}
                    className={`min-h-[44px] sm:min-h-[38px] px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      quranSubTab === 'dashboard'
                        ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                        : 'text-[#4A5751] hover:text-[#09382D]'
                    }`}
                  >
                    المهام اليومية
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={quranSubTab === 'mistakes'}
                    onClick={() => setQuranSubTab('mistakes')}
                    className={`min-h-[44px] sm:min-h-[38px] px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer tabular-nums truncate ${
                      quranSubTab === 'mistakes'
                        ? 'bg-[#8A2C2C] text-[#FFFCF7]'
                        : 'text-[#4A5751] hover:text-[#7A2424]'
                    }`}
                  >
                    سجل الأخطاء
                    {activeMistakeCount > 0 ? ` · ${toArabicDigits(activeMistakeCount)}` : ''}
                  </button>
                </div>
              </div>

              {quranSubTab === 'dashboard' ? (
                <div className="space-y-6">
                  {/* Live 114-Surah & 604-Page Selector */}
                  <QuranSelectorBar
                    surahList={surahList}
                    surahListLoading={surahListLoading}
                    surahListError={surahListError}
                    activeSurahNumber={activeSurahNumber}
                    activePageNumber={activeQuranPage.pageNumber}
                    activeSurahName={activeQuranPage.surahName}
                    surahPageNumbers={activeSurahPageNumbers}
                    fromCache={quranFromCache}
                    onRetrySurahList={() => void loadSurahIndex(true)}
                    onSelectSurah={(sNum) => void loadQuranSurah(sNum)}
                    onSelectPage={(pNum) => void loadQuranPage(pNum)}
                  />

                  {/* Track 1: Interactive Quran Memorization & Linking Card */}
                  <div id="quran-track-new" className="scroll-mt-20">
                  <QuranNewMemCard
                    page={activeQuranPage}
                    isLoading={quranLoading}
                    errorMessage={quranError}
                    fromCache={quranFromCache}
                    fromFallback={quranFromFallback}
                    completedQueueNumbers={qi.completedQueueNumbers}
                    pageReps={qi.pageRepetitions[activeQuranPage.pageNumber] ?? 0}
                    verseReps={qi.verseRepetitions}
                    verseRatings={qi.verseRatings}
                    linkingQuizRatings={qi.linkingQuizPassed}
                    blurLevel={qi.blurLevel}
                    lastSlideNotice={qi.lastSlideNotice}
                    onRetryFetch={() => void loadQuranPage(activeQuranPage.pageNumber)}
                    onChangeBlurLevel={handleChangeBlurLevel}
                    onIncrementPageReps={handleIncrementPageReps}
                    onResetPageReps={handleResetPageReps}
                    onIncrementVerseRep={handleIncrementVerseRep}
                    onRateVerse={handleRateQuranVerse}
                    onCompletePage={handleCompleteQuranPage}
                    onDismissNotice={() =>
                      setState((prev) => ({
                        ...prev,
                        quranInteractive: { ...prev.quranInteractive, lastSlideNotice: null },
                      }))
                    }
                  />
                  </div>

                  {/* Track 2 & Track 3 (Fluid auto-fit CSS Grid on tablet/desktop, 1 col on mobile) */}
                  <div className="grid-tracks-fluid gap-5 lg:gap-6 items-stretch w-full">
                    <div id="quran-track-near" className="scroll-mt-20 min-w-0 flex flex-col">
                    <QuranNearReviewCard
                      title={activeData.nearReview.title}
                      description={activeData.nearReview.description}
                      nextSlideHint={activeData.nearReview.nextSlideHint}
                      items={activeData.nearReview.items}
                      onRatePage={handleRateNearReviewPage}
                      onFlagPageVerse={handleFlagNearReviewVerse}
                      onMarkAllMastered={handleMarkAllNear}
                    />
                    </div>

                    <div id="quran-track-far" className="scroll-mt-20 min-w-0 flex flex-col">
                    <QuranFarReviewCard
                      description={activeData.farReview.description}
                      cycleName={activeData.farReview.cycleName}
                      todayBlockTitle={activeData.farReview.todayBlockTitle}
                      todayBlockRange={activeData.farReview.todayBlockRange}
                      segments={activeData.farReview.segments}
                      cycleOverview={activeData.farReview.cycleOverview}
                      archivePages={qi.archivePages}
                      onToggleSegment={handleToggleFarSegment}
                      onMarkAllSegments={handleMarkAllFar}
                      onRateArchivePage={handleRateArchivePage}
                    />
                    </div>
                  </div>
                </div>
              ) : (
                <MistakeLogPanel
                  entries={qi.mistakeLog}
                  onResolve={handleResolveMistake}
                  onReopen={handleReopenMistake}
                  onDelete={handleDeleteMistake}
                  onReturnToDashboard={() => setQuranSubTab('dashboard')}
                />
              )}
            </section>
          </>
        ) : (
          /* Mutun Mode Content — Full Official Al-Masjid An-Nabawi Mutun Library */
          <section aria-labelledby="mutun-tracks-heading" className="space-y-5 sm:space-y-6 w-full min-w-0">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 pb-2 border-b border-[#E5DCC9]">
              <div className="min-w-0">
                <h2
                  id="mutun-tracks-heading"
                  className="font-amiri type-section font-bold text-[#09382D]"
                >
                  {mutunSubTab === 'library'
                    ? 'مكتبة المتون المعتمدة'
                    : mutunSubTab === 'stacking'
                    ? `التجميع التراكمي — ${activeMatn.title}`
                    : `اختبارات التمكين — ${activeMatn.title}`}
                </h2>
                <p className="text-sm text-[#4A5751] mt-1 leading-relaxed">
                  {mutunSubTab === 'library'
                    ? 'المتون المعتمدة في حلقات المسجد النبوي موزّعة على ٥ مستويات علمية، مع إمكانية استيراد أي متن من ملفات PDF الرسمية أو نصاً أو بصيغة JSON.'
                    : mutunSubTab === 'stacking'
                    ? `${activeMatn.levelLabel} · تُدمج دفعة اليوم (٣ ${
                        activeMatnContent.format === 'poetry' ? 'أبيات' : 'فقرات'
                      }) تلقائياً مع كل ما حُفظ سابقاً في نفس الباب وتُكرر الكتلة ٥ مرات.`
                    : `ثبّت ${activeMatn.title} ب${
                        activeMatnContent.format === 'poetry'
                          ? 'إكمال الشطر وترتيب الأبيات'
                          : 'استذكار الفقرات وترتيبها'
                      } والاختبار الشامل عند اكتمال الباب.`}
                </p>
              </div>

              {/* Sub-tab Switcher (3 tabs) */}
              <div
                role="tablist"
                aria-label="التبديل بين مكتبة المتون والتجميع التراكمي واختبارات التمكين"
                className="grid grid-cols-3 sm:inline-flex items-stretch sm:items-center p-1 rounded-lg bg-[#EFE8D8] border border-[#E2D8C3] w-full lg:w-auto shrink-0 gap-1 sm:gap-0"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mutunSubTab === 'library'}
                  onClick={() => setMutunSubTab('library')}
                  className={`min-h-[44px] sm:min-h-[38px] px-1.5 sm:px-4 py-2 rounded-md text-[11px] sm:text-sm font-semibold leading-tight text-center sm:whitespace-nowrap transition-colors cursor-pointer ${
                    mutunSubTab === 'library'
                      ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                      : 'text-[#4A5751] hover:text-[#09382D]'
                  }`}
                >
                  مكتبة المتون
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mutunSubTab === 'stacking'}
                  onClick={() => setMutunSubTab('stacking')}
                  className={`min-h-[44px] sm:min-h-[38px] px-1.5 sm:px-4 py-2 rounded-md text-[11px] sm:text-sm font-semibold leading-tight text-center sm:whitespace-nowrap transition-colors cursor-pointer ${
                    mutunSubTab === 'stacking'
                      ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                      : 'text-[#4A5751] hover:text-[#09382D]'
                  }`}
                >
                  التجميع التراكمي
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mutunSubTab === 'mastery'}
                  onClick={() => {
                    setMutunMasteryInitialMode('hemistich');
                    setMutunSubTab('mastery');
                  }}
                  className={`min-h-[44px] sm:min-h-[38px] px-1.5 sm:px-4 py-2 rounded-md text-[11px] sm:text-sm font-semibold leading-tight text-center sm:whitespace-nowrap transition-colors cursor-pointer ${
                    mutunSubTab === 'mastery'
                      ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                      : 'text-[#4A5751] hover:text-[#09382D]'
                  }`}
                >
                  اختبارات التمكين
                </button>
              </div>
            </div>

            {mutunSubTab === 'library' ? (
              <MutunLibraryView
                library={MUTUN_LIBRARY}
                activeMatnId={activeMatn.id}
                memorizedCountByChapter={mi.memorizedCountByChapter}
                customMutunData={mi.customMutunData}
                onSelectMatnForStudy={handleSelectMatnForStudy}
                onOpenImportModal={(matn) => setImportModalMatn(matn)}
              />
            ) : mutunSubTab === 'stacking' ? (
              <MutunStackingCard
                matnTitle={activeMatn.title}
                matnLevelLabel={activeMatn.levelLabel}
                matnFormat={activeMatnContent.format}
                chapters={activeMatnContent.chapters}
                activeChapter={activeMutunChapter}
                memorizedCountByChapter={mi.memorizedCountByChapter}
                stackReps={mi.stackRepetitionsByChapter[activeMutunChapter.id] ?? 0}
                certifiedChapters={mi.certifiedChapters}
                lastActionNotice={mi.lastActionNotice}
                onSelectChapter={handleSelectMutunChapter}
                onIncrementStackRep={handleIncrementMutunStackRep}
                onResetStackRep={handleResetMutunStackRep}
                onCompleteTodayBatch={() => handleCompleteMutunBatch()}
                onOpenMasteryExam={() => {
                  setMutunMasteryInitialMode('exam');
                  setMutunSubTab('mastery');
                }}
                onOpenLibrary={() => setMutunSubTab('library')}
                onOpenImport={() => setImportModalMatn(activeMatn)}
                onDismissNotice={() =>
                  setState((prev) => ({
                    ...prev,
                    mutunInteractive: {
                      ...prev.mutunInteractive,
                      lastActionNotice: null,
                    },
                  }))
                }
              />
            ) : (
              <MutunMasteryPanel
                matnId={activeMatn.id}
                matnTitle={activeMatn.title}
                matnFormat={activeMatnContent.format}
                chapters={activeMatnContent.chapters}
                activeChapter={activeMutunChapter}
                memorizedCountByChapter={mi.memorizedCountByChapter}
                hemistichRatings={mi.hemistichRatings}
                unitRatings={mi.unitRatings}
                chapterChecklist={mi.chapterChecklist}
                certifiedChapters={mi.certifiedChapters}
                initialMode={mutunMasteryInitialMode}
                onSelectChapter={handleSelectMutunChapter}
                onRateHemistich={handleRateHemistich}
                onToggleChecklistItem={handleToggleChecklistItem}
                onCertifyChapter={handleCertifyChapter}
                onReturnToStacking={() => setMutunSubTab('stacking')}
              />
            )}
          </section>
        )}

        {/* Recent Sessions & Methodology Guide */}
        <RecentSessionsSection
          mode={state.mode}
          sessions={state.sessions}
          onOpenLogModal={() => setLogModalOpen(true)}
          onDeleteSession={handleDeleteSession}
        />
      </main>

      {/* Quiet Footer (clears fixed bottom nav on mobile) */}
      <footer className="w-full border-t border-[#E5DCC9] bg-[#F5F0E4]/70 mt-8 mb-[64px] md:mb-0">
        <div className="fluid-shell py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6E7872]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-amiri text-base font-bold text-[#09382D]">المُثبِّت</span>
            <span aria-hidden="true">·</span>
            <span>منصة حفظ وتثبيت القرآن الكريم والمتون العلمية</span>
          </div>
          <button
            type="button"
            onClick={handleResetDemo}
            className="min-h-[40px] sm:min-h-0 text-xs font-medium text-[#4A5751] hover:text-[#09382D] underline underline-offset-4 cursor-pointer"
          >
            استعادة البيانات التجريبية الافتراضية
          </button>
        </div>
      </footer>

      <LogSessionModal
        open={logModalOpen}
        mode={state.mode}
        defaultTitle={
          state.mode === 'quran'
            ? `${activeQuranPage.surahName} — الصفحة ${toArabicDigits(activeQuranPage.pageNumber)}`
            : `${activeMatn.title} — ${activeMutunChapter.title}`
        }
        onClose={() => setLogModalOpen(false)}
        onSubmit={handleAddSession}
      />

      {importModalMatn && (
        <MutunImportModal
          matn={importModalMatn}
          isCustom={Boolean(mi.customMutunData?.[importModalMatn.id]?.chapters?.length)}
          onClose={() => setImportModalMatn(null)}
          onImport={handleImportMatn}
          onRestoreDefault={handleRestoreMatnDefault}
        />
      )}

      {wizardOpen && (
        <NabawiSetupWizard
          initialConfig={nabawiSetup}
          onClose={() => setWizardOpen(false)}
          onSave={handleSaveNabawiSetup}
        />
      )}

      {activeStageExam && (
        <StageExamModal
          exam={activeStageExam}
          existingRecord={nabawiSetup.passedStageExams.find(
            (r) => r.id === activeStageExam.id
          )}
          onClose={() => setActiveStageExam(null)}
          onComplete={handleCompleteStageExam}
        />
      )}
    </div>
  );
}
