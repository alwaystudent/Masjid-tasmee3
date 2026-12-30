import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Layers,
  Minus,
  Plus,
  ScrollText,
  Search,
  X,
} from 'lucide-react';
import {
  CustomMatnPayload,
  LEARNER_LEVELS,
  LearnerLevel,
  MutunPortionConfig,
  MutunPortionMode,
  MutunPriorMemorizedConfig,
  NabawiProgramPath,
  QuranPortionConfig,
  QuranPortionMode,
  toArabicDigits,
} from '../types';
import { SurahSummary, normalizeArabic } from '../services/quranApi';
import { MUTUN_LIBRARY, resolveMatnContent } from '../data/mutunLibrary';
import { BrandMark } from './BrandMark';
import { MutunMemorizedSelector } from './MutunMemorizedSelector';

interface GuidedOnboardingProps {
  initialLevel: LearnerLevel;
  initialPath: NabawiProgramPath;
  initialQuranPortion: QuranPortionConfig;
  initialMutunPortion: MutunPortionConfig;
  initialMutunPriorMemorized: MutunPriorMemorizedConfig;
  initialMatnId: string;
  initialMemorizedJuz: number[];
  customMutunData?: Record<string, CustomMatnPayload>;
  surahList: SurahSummary[];
  onComplete: (payload: {
    level: LearnerLevel;
    programPath: NabawiProgramPath;
    quranPortion: QuranPortionConfig;
    mutunPortion: MutunPortionConfig;
    mutunPriorMemorized: MutunPriorMemorizedConfig;
    matnId: string;
    memorizedJuz: number[];
  }) => void;
  onCancel: () => void;
}

const JUZ_PRESETS = [
  { id: '0', label: 'البداية', juz: [] as number[] },
  { id: '1', label: 'جزء عمّ', juz: [30] },
  { id: '5', label: 'آخر ٥ أجزاء', juz: [26, 27, 28, 29, 30] },
  { id: '15', label: '١٥ جزءاً', juz: Array.from({ length: 15 }, (_, i) => i + 1) },
  { id: '30', label: 'القرآن كاملاً', juz: Array.from({ length: 30 }, (_, i) => i + 1) },
];

const FALLBACK_SURAHS: SurahSummary[] = [
  { number: 1, name: 'سُورَةُ ٱلْفَاتِحَةِ', englishName: 'Al-Fatiha', numberOfAyahs: 7, revelationType: 'Meccan' },
  { number: 2, name: 'سُورَةُ البَقَرَةِ', englishName: 'Al-Baqarah', numberOfAyahs: 286, revelationType: 'Medinan' },
  { number: 18, name: 'سُورَةُ الكَهْفِ', englishName: 'Al-Kahf', numberOfAyahs: 110, revelationType: 'Meccan' },
  { number: 36, name: 'سُورَةُ يسٓ', englishName: 'Ya-Sin', numberOfAyahs: 83, revelationType: 'Meccan' },
  { number: 55, name: 'سُورَةُ الرَّحْمَٰن', englishName: 'Ar-Rahman', numberOfAyahs: 78, revelationType: 'Medinan' },
  { number: 67, name: 'سُورَةُ المُلْكِ', englishName: 'Al-Mulk', numberOfAyahs: 30, revelationType: 'Meccan' },
  { number: 78, name: 'سُورَةُ النَّبَإِ', englishName: 'An-Naba', numberOfAyahs: 40, revelationType: 'Meccan' },
  { number: 112, name: 'سُورَةُ الإِخْلَاصِ', englishName: 'Al-Ikhlas', numberOfAyahs: 4, revelationType: 'Meccan' },
  { number: 113, name: 'سُورَةُ الفَلَقِ', englishName: 'Al-Falaq', numberOfAyahs: 5, revelationType: 'Meccan' },
  { number: 114, name: 'سُورَةُ النَّاسِ', englishName: 'An-Nas', numberOfAyahs: 6, revelationType: 'Meccan' },
];

export function GuidedOnboarding({
  initialLevel,
  initialPath,
  initialQuranPortion,
  initialMutunPortion,
  initialMutunPriorMemorized,
  initialMatnId,
  initialMemorizedJuz,
  customMutunData,
  surahList,
  onComplete,
  onCancel,
}: GuidedOnboardingProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [level, setLevel] = useState<LearnerLevel>(initialLevel);
  const [path, setPath] = useState<NabawiProgramPath>(initialPath);
  const [qPortion, setQPortion] = useState<QuranPortionConfig>({
    ...initialQuranPortion,
    scatteredSurahNumbers: [...initialQuranPortion.scatteredSurahNumbers],
  });
  const [mPortion, setMPortion] = useState<MutunPortionConfig>({
    ...initialMutunPortion,
    selectedChapterIds: [...initialMutunPortion.selectedChapterIds],
  });
  const [mutunPrior, setMutunPrior] = useState<MutunPriorMemorizedConfig>({
    ...initialMutunPriorMemorized,
    memorizedMatnIds: [...initialMutunPriorMemorized.memorizedMatnIds],
    memorizedLevelIds: [...initialMutunPriorMemorized.memorizedLevelIds],
    memorizedChapterIds: [...initialMutunPriorMemorized.memorizedChapterIds],
  });
  const [matnId, setMatnId] = useState<string>(initialMatnId);
  const [selectedPreset, setSelectedPreset] = useState<string>(() => {
    const len = initialMemorizedJuz.length;
    if (len >= 30) return '30';
    if (len >= 15) return '15';
    if (len >= 5) return '5';
    if (len >= 1) return '1';
    return '0';
  });
  const [scatteredQuery, setScatteredQuery] = useState('');

  const availableSurahs = surahList.length > 0 ? surahList : FALLBACK_SURAHS;
  const selectedLevelMeta =
    LEARNER_LEVELS.find((l) => l.id === level) ?? LEARNER_LEVELS[1];

  const selectedSurahMeta = useMemo(
    () =>
      availableSurahs.find((s) => s.number === qPortion.surahNumber) ??
      availableSurahs.find((s) => s.number === 67) ??
      availableSurahs[0],
    [availableSurahs, qPortion.surahNumber]
  );

  const filteredScatteredSurahs = useMemo(() => {
    const q = normalizeArabic(scatteredQuery.trim());
    if (!q) return availableSurahs;
    return availableSurahs.filter(
      (s) =>
        normalizeArabic(s.name).includes(q) ||
        String(s.number).includes(scatteredQuery.trim())
    );
  }, [availableSurahs, scatteredQuery]);

  const activeMatnDef = useMemo(
    () => MUTUN_LIBRARY.find((m) => m.id === matnId) ?? MUTUN_LIBRARY[3],
    [matnId]
  );
  const activeMatnContent = useMemo(
    () => resolveMatnContent(activeMatnDef, customMutunData),
    [activeMatnDef, customMutunData]
  );
  const hasChapters = activeMatnContent.chapters.length > 0;
  const isPoetry = activeMatnContent.format === 'poetry';

  const applyLevelDefaults = (nextLevel: LearnerLevel) => {
    setLevel(nextLevel);
    const meta = LEARNER_LEVELS.find((l) => l.id === nextLevel) ?? LEARNER_LEVELS[1];
    setQPortion((prev) => ({
      ...prev,
      pagesPerDay: meta.recommendedPagesPerDay,
      startPage: meta.recommendedStartPage,
      surahNumber: meta.recommendedSurah,
    }));
    setMPortion((prev) => ({
      ...prev,
      linesPerDay: meta.recommendedLinesPerDay,
    }));
    setMatnId(meta.recommendedMatnId);
    const len = meta.recommendedJuzPreset.length;
    setSelectedPreset(len >= 30 ? '30' : len >= 5 ? '5' : len >= 1 ? '1' : '0');
  };

  const handleSurahChange = (nextNum: number) => {
    const meta = availableSurahs.find((s) => s.number === nextNum);
    const maxAyah = meta?.numberOfAyahs ?? 30;
    setQPortion((prev) => ({
      ...prev,
      surahNumber: nextNum,
      fromAyah: 1,
      toAyah: Math.min(maxAyah, prev.mode === 'ayahs' ? Math.min(10, maxAyah) : maxAyah),
    }));
  };

  const toggleScatteredSurah = (num: number) => {
    setQPortion((prev) => {
      const exists = prev.scatteredSurahNumbers.includes(num);
      const next = exists
        ? prev.scatteredSurahNumbers.filter((n) => n !== num)
        : [...prev.scatteredSurahNumbers, num].sort((a, b) => a - b);
      return { ...prev, scatteredSurahNumbers: next, activeScatteredIndex: 0 };
    });
  };

  const handleMatnChange = (nextId: string) => {
    setMatnId(nextId);
    const def = MUTUN_LIBRARY.find((m) => m.id === nextId);
    if (!def) return;
    const resolved = resolveMatnContent(def, customMutunData);
    setMPortion((prev) => ({
      ...prev,
      selectedChapterIds: resolved.chapters[0] ? [resolved.chapters[0].id] : [],
      mode: prev.mode === 'chapters' && resolved.chapters.length === 0 ? 'lines' : prev.mode,
    }));
  };

  const toggleMatnChapter = (chapterId: string) => {
    setMPortion((prev) => {
      const exists = prev.selectedChapterIds.includes(chapterId);
      const next = exists
        ? prev.selectedChapterIds.filter((id) => id !== chapterId)
        : [...prev.selectedChapterIds, chapterId];
      return { ...prev, selectedChapterIds: next };
    });
  };

  const handleFinish = () => {
    const preset = JUZ_PRESETS.find((p) => p.id === selectedPreset) ?? JUZ_PRESETS[2];
    const safeMaxAyah = selectedSurahMeta?.numberOfAyahs ?? 30;
    const safeFrom = Math.max(1, Math.min(safeMaxAyah, qPortion.fromAyah));
    const safeTo = Math.max(safeFrom, Math.min(safeMaxAyah, qPortion.toAyah));
    const safeScattered =
      qPortion.mode === 'scattered_surahs' && qPortion.scatteredSurahNumbers.length === 0
        ? [qPortion.surahNumber]
        : qPortion.scatteredSurahNumbers;
    const safeChapters =
      mPortion.mode === 'chapters' &&
      mPortion.selectedChapterIds.length === 0 &&
      activeMatnContent.chapters[0]
        ? [activeMatnContent.chapters[0].id]
        : mPortion.selectedChapterIds;

    onComplete({
      level,
      programPath: path,
      quranPortion: {
        ...qPortion,
        fromAyah: safeFrom,
        toAyah: safeTo,
        scatteredSurahNumbers: safeScattered,
      },
      mutunPortion: {
        ...mPortion,
        selectedChapterIds: safeChapters,
      },
      mutunPriorMemorized: mutunPrior,
      matnId,
      memorizedJuz: preset.juz,
    });
  };

  const showQuranConfig = path === 'quran' || path === 'combined';
  const showMutunConfig = path === 'mutun' || path === 'combined';

  const levelIcons = {
    beginner: Compass,
    intermediate: Layers,
    advanced: BookOpen,
  };

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-[#FAF7F0] flex flex-col">
      {/* Clean Onboarding Top Bar */}
      <header className="w-full px-5 sm:px-10 h-16 border-b border-[#E5DCC9] bg-[#FFFCF7] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <BrandMark className="w-7 h-7 shrink-0" />
          <span className="font-amiri text-2xl font-bold leading-none text-[#09382D] whitespace-nowrap">
            المُثبِّت
          </span>
        </div>

        <span className="text-xs sm:text-sm font-semibold text-[#6E7872] tabular-nums whitespace-nowrap">
          الخطوة {toArabicDigits(step)} من ٢
        </span>

        <button
          type="button"
          onClick={onCancel}
          aria-label="إغلاق الإعداد"
          className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#6E7872] hover:text-[#09382D] hover:bg-[#EFE8D8] cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </header>

      {/* Thin Step Progress Line */}
      <div className="w-full h-1 bg-[#E8E0CE]">
        <div
          className="h-full bg-[#0E4D3E] transition-all duration-300"
          style={{ width: step === 1 ? '50%' : '100%' }}
        />
      </div>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[66rem] mx-auto px-5 sm:px-8 py-8 sm:py-12">
        {step === 1 ? (
          <section aria-labelledby="step1-title" className="space-y-8">
            <div className="text-center space-y-2.5 max-w-xl mx-auto">
              <p className="text-xs sm:text-sm font-semibold text-[#8F6B29]">
                تحديد المستوى
              </p>
              <h1
                id="step1-title"
                className="font-amiri text-[clamp(1.9rem,4vw,2.75rem)] font-bold text-[#09382D] leading-tight text-balance"
              >
                ما مستواك الحالي في الحفظ؟
              </h1>
              <p className="text-sm sm:text-base text-[#4A5751] leading-relaxed">
                اختر الوصف الأقرب إليك لنقترح عليك مقداراً يومياً متوازناً يمكنك تعديله لاحقاً.
              </p>
            </div>

            {/* 3 Simple Visual Level Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
              {LEARNER_LEVELS.map((lvl) => {
                const active = level === lvl.id;
                const Icon = levelIcons[lvl.id];
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => applyLevelDefaults(lvl.id)}
                    aria-pressed={active}
                    className={`rounded-2xl border p-6 sm:p-7 text-right flex flex-col justify-between gap-6 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FFFCF7] border-[#0E4D3E] ring-2 ring-[#0E4D3E]/20'
                        : 'bg-[#FFFCF7] border-[#E2D8C3] hover:border-[#0E4D3E]/45'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                            active
                              ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                              : 'bg-[#EFE8D8] text-[#09382D]'
                          }`}
                        >
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </span>
                        {active && (
                          <span className="text-xs font-bold text-[#0E4D3E] inline-flex items-center gap-1">
                            <Check className="w-4 h-4" aria-hidden="true" />
                            <span>مُختار</span>
                          </span>
                        )}
                      </div>

                      <h2 className="font-amiri text-2xl font-bold text-[#09382D]">
                        {lvl.title}
                      </h2>

                      <p className="text-sm text-[#4A5751] leading-relaxed">
                        {lvl.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#EAE2D1] text-xs font-semibold text-[#8F6B29]">
                      الوتيرة المقترحة: {lvl.dailyPaceLabel}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="min-h-[46px] px-4 text-sm font-semibold text-[#6E7872] hover:text-[#09382D] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[50px] px-8 rounded-xl bg-[#0E4D3E] text-[#FFFCF7] text-sm sm:text-base font-bold inline-flex items-center gap-2 hover:bg-[#146350] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>التالي: اختيار المسار</span>
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </section>
        ) : (
          <section aria-labelledby="step2-title" className="space-y-8">
            <div className="text-center space-y-2.5 max-w-2xl mx-auto">
              <p className="text-xs sm:text-sm font-semibold text-[#8F6B29]">
                {selectedLevelMeta.badgeLabel} · الخطوة الثانية
              </p>
              <h1
                id="step2-title"
                className="font-amiri text-[clamp(1.9rem,4vw,2.75rem)] font-bold text-[#09382D] leading-tight text-balance"
              >
                اختر مسارك ونقطة البداية
              </h1>
              <p className="text-sm sm:text-base text-[#4A5751] leading-relaxed">
                حدّد المسار المناسب لك واضبط مقدار وردك اليومي لتظهر لك خطتك جاهزة فوراً.
              </p>
            </div>

            {/* 3 Clear Path Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
              {(
                [
                  {
                    id: 'quran' as NabawiProgramPath,
                    title: 'مسار القرآن الكريم',
                    desc: 'اختر السورة أو الجزء الذي تود البدء منه وحدد الأجزاء المحفوظة سابقاً بنقرة سريعة.',
                    icon: BookOpen,
                  },
                  {
                    id: 'mutun' as NabawiProgramPath,
                    title: 'مسار المتون العلمية',
                    desc: 'اختر المتن المناسب لمستواك من قائمة متون المسجد النبوي المعتمدة (تحفة الأطفال، الأصول الثلاثة، الجزرية...).',
                    icon: ScrollText,
                  },
                  {
                    id: 'combined' as NabawiProgramPath,
                    title: 'المسار المزدوج (قرآن + متون)',
                    desc: 'يجمع لك ورداً متوازناً من القرآن الكريم والمتون العلمية في خطة يومية واحدة.',
                    icon: Layers,
                  },
                ]
              ).map((opt) => {
                const active = path === opt.id;
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPath(opt.id)}
                    aria-pressed={active}
                    className={`rounded-2xl border p-5 sm:p-6 text-right flex flex-col gap-3 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FFFCF7] border-[#0E4D3E] ring-2 ring-[#0E4D3E]/20'
                        : 'bg-[#FFFCF7] border-[#E2D8C3] hover:border-[#0E4D3E]/45'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          active
                            ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                            : 'bg-[#EFE8D8] text-[#09382D]'
                        }`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      {active && (
                        <span className="text-xs font-bold text-[#0E4D3E] inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>مُختار</span>
                        </span>
                      )}
                    </div>
                    <h2 className="font-amiri text-xl font-bold text-[#09382D]">
                      {opt.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#4A5751] leading-relaxed">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Configuration Panels (Clean Surface Separation, No Nested Borders Overload) */}
            <div className="space-y-6">
              {showQuranConfig && (
                <div className="rounded-2xl bg-[#FFFCF7] border border-[#E2D8C3] p-5 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EAE2D1] pb-3">
                    <h3 className="font-amiri text-xl font-bold text-[#09382D]">
                      إعداد ورد القرآن الكريم
                    </h3>
                    <span className="text-xs text-[#6E7872]">
                      اختر نقطة البداية ومقدار الحفظ
                    </span>
                  </div>

                  {/* Portion Mode Tabs */}
                  <div
                    role="tablist"
                    aria-label="طريقة اختيار مقدار حفظ القرآن"
                    className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#EFE8D8]"
                  >
                    {(
                      [
                        { id: 'pages', label: 'بالصفحات' },
                        { id: 'surah', label: 'بالسورة' },
                        { id: 'ayahs', label: 'بالآيات' },
                        { id: 'scattered_surahs', label: 'سور متفرقة' },
                      ] as { id: QuranPortionMode; label: string }[]
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        role="tab"
                        aria-selected={qPortion.mode === m.id}
                        onClick={() => setQPortion((p) => ({ ...p, mode: m.id }))}
                        className={`min-h-[42px] px-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          qPortion.mode === m.id
                            ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                            : 'text-[#4A5751] hover:text-[#09382D]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  {qPortion.mode === 'pages' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className="block space-y-1.5">
                        <span className="text-xs font-semibold text-[#4A5751]">
                          صفحة البداية (١ – ٦٠٤)
                        </span>
                        <input
                          type="number"
                          min={1}
                          max={604}
                          value={qPortion.startPage}
                          onChange={(e) => {
                            const val = Math.max(1, Math.min(604, Number(e.target.value) || 1));
                            setQPortion((p) => ({ ...p, startPage: val }));
                          }}
                          className="w-full min-h-[46px] px-3.5 rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] text-sm font-bold tabular-nums text-[#09382D]"
                        />
                      </label>
                      <div className="space-y-1.5">
                        <span className="block text-xs font-semibold text-[#4A5751]">
                          عدد الصفحات يومياً
                        </span>
                        <div className="grid grid-cols-4 gap-2">
                          {[1, 2, 3, 5].map((cnt) => (
                            <button
                              key={cnt}
                              type="button"
                              onClick={() => setQPortion((p) => ({ ...p, pagesPerDay: cnt }))}
                              className={`min-h-[46px] rounded-lg border text-sm font-bold tabular-nums cursor-pointer ${
                                qPortion.pagesPerDay === cnt
                                  ? 'bg-[#F3E5C3] border-[#C9A455] text-[#5C4112]'
                                  : 'bg-[#FAF7F0] border-[#DFD5C0] text-[#4A5751]'
                              }`}
                            >
                              {toArabicDigits(cnt)}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {qPortion.mode === 'surah' && (
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-[#4A5751]">
                        اختر السورة التي تود البدء منها
                      </span>
                      <select
                        value={qPortion.surahNumber}
                        onChange={(e) => handleSurahChange(Number(e.target.value))}
                        className="w-full min-h-[46px] px-3.5 rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] text-sm font-semibold text-[#09382D]"
                      >
                        {availableSurahs.map((s) => (
                          <option key={s.number} value={s.number}>
                            {toArabicDigits(s.number)}. {s.name} ({toArabicDigits(s.numberOfAyahs)} آية)
                          </option>
                        ))}
                      </select>
                    </label>
                  )}

                  {qPortion.mode === 'ayahs' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <label className="block space-y-1.5 sm:col-span-1">
                        <span className="text-xs font-semibold text-[#4A5751]">السورة</span>
                        <select
                          value={qPortion.surahNumber}
                          onChange={(e) => handleSurahChange(Number(e.target.value))}
                          className="w-full min-h-[46px] px-3.5 rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] text-sm font-semibold text-[#09382D]"
                        >
                          {availableSurahs.map((s) => (
                            <option key={s.number} value={s.number}>
                              {toArabicDigits(s.number)}. {s.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block space-y-1.5">
                        <span className="text-xs font-semibold text-[#4A5751]">من آية</span>
                        <input
                          type="number"
                          min={1}
                          max={selectedSurahMeta?.numberOfAyahs ?? 30}
                          value={qPortion.fromAyah}
                          onChange={(e) => {
                            const max = selectedSurahMeta?.numberOfAyahs ?? 30;
                            const val = Math.max(1, Math.min(max, Number(e.target.value) || 1));
                            setQPortion((p) => ({
                              ...p,
                              fromAyah: val,
                              toAyah: Math.max(val, p.toAyah),
                            }));
                          }}
                          className="w-full min-h-[46px] px-3.5 rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] text-sm font-bold tabular-nums text-[#09382D]"
                        />
                      </label>
                      <label className="block space-y-1.5">
                        <span className="text-xs font-semibold text-[#4A5751]">
                          إلى آية (الأقصى {toArabicDigits(selectedSurahMeta?.numberOfAyahs ?? 30)})
                        </span>
                        <input
                          type="number"
                          min={qPortion.fromAyah}
                          max={selectedSurahMeta?.numberOfAyahs ?? 30}
                          value={qPortion.toAyah}
                          onChange={(e) => {
                            const max = selectedSurahMeta?.numberOfAyahs ?? 30;
                            const val = Math.max(
                              qPortion.fromAyah,
                              Math.min(max, Number(e.target.value) || qPortion.fromAyah)
                            );
                            setQPortion((p) => ({ ...p, toAyah: val }));
                          }}
                          className="w-full min-h-[46px] px-3.5 rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] text-sm font-bold tabular-nums text-[#09382D]"
                        />
                      </label>
                    </div>
                  )}

                  {qPortion.mode === 'scattered_surahs' && (
                    <div className="space-y-3">
                      <div className="relative">
                        <Search
                          className="w-4 h-4 text-[#6E7872] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          type="search"
                          value={scatteredQuery}
                          onChange={(e) => setScatteredQuery(e.target.value)}
                          placeholder="ابحث باسم السورة أو رقمها..."
                          className="w-full min-h-[42px] pr-9 pl-3 rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] text-sm text-[#1C2521]"
                        />
                      </div>
                      <div className="max-h-44 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5">
                        {filteredScatteredSurahs.map((s) => {
                          const picked = qPortion.scatteredSurahNumbers.includes(s.number);
                          return (
                            <button
                              key={s.number}
                              type="button"
                              onClick={() => toggleScatteredSurah(s.number)}
                              aria-pressed={picked}
                              className={`min-h-[40px] px-2.5 py-1.5 rounded-lg border text-xs font-semibold text-right truncate flex items-center justify-between gap-1 cursor-pointer ${
                                picked
                                  ? 'bg-[#EBF3F0] border-[#0E4D3E] text-[#09382D]'
                                  : 'bg-[#FAF7F0] border-[#E5DCC9] text-[#4A5751]'
                              }`}
                            >
                              <span className="truncate">
                                {toArabicDigits(s.number)}. {s.name}
                              </span>
                              {picked && <Check className="w-3.5 h-3.5 text-[#0E4D3E] shrink-0" aria-hidden="true" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Quick Memorized Juz Preset */}
                  <div className="pt-3 border-t border-[#EAE2D1] space-y-2">
                    <span className="block text-xs font-semibold text-[#4A5751]">
                      حدد الأجزاء المحفوظة سابقاً (بنقرة سريعة)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {JUZ_PRESETS.map((preset) => {
                        const active = selectedPreset === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setSelectedPreset(preset.id)}
                            aria-pressed={active}
                            className={`min-h-[40px] px-3.5 rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#F3E5C3] border-[#C9A455] text-[#5C4112]'
                                : 'bg-[#FAF7F0] border-[#DFD5C0] text-[#4A5751] hover:border-[#0E4D3E]/40'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {showMutunConfig && (
                <div className="rounded-2xl bg-[#FFFCF7] border border-[#E2D8C3] p-5 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EAE2D1] pb-3">
                    <h3 className="font-amiri text-xl font-bold text-[#09382D]">
                      إعداد ورد المتون العلمية
                    </h3>
                    <span className="text-xs text-[#6E7872]">
                      المتون المعتمدة في حلقات المسجد النبوي
                    </span>
                  </div>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#4A5751]">
                      اختر المتن العلمي المناسب لمستواك
                    </span>
                    <select
                      value={matnId}
                      onChange={(e) => handleMatnChange(e.target.value)}
                      className="w-full min-h-[48px] px-3.5 rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] text-sm font-semibold text-[#09382D]"
                    >
                      {MUTUN_LIBRARY.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.title} — {m.levelLabel}
                        </option>
                      ))}
                    </select>
                  </label>

                  {/* Mutun Portion Mode Tabs */}
                  <div
                    role="tablist"
                    aria-label="طريقة اختيار مقدار حفظ المتون"
                    className={`grid gap-1.5 p-1 rounded-xl bg-[#EFE8D8] ${
                      hasChapters ? 'grid-cols-3' : 'grid-cols-2'
                    }`}
                  >
                    {(
                      [
                        { id: 'lines', label: isPoetry ? 'بالأبيات والأسطر' : 'بالأسطر والفقرات' },
                        { id: 'pages', label: 'بالصفحات' },
                        ...(hasChapters ? [{ id: 'chapters', label: 'بالأبواب' }] : []),
                      ] as { id: MutunPortionMode; label: string }[]
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        role="tab"
                        aria-selected={mPortion.mode === m.id}
                        onClick={() => setMPortion((p) => ({ ...p, mode: m.id }))}
                        className={`min-h-[42px] px-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          mPortion.mode === m.id
                            ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                            : 'text-[#4A5751] hover:text-[#09382D]'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  {mPortion.mode === 'lines' && (
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
                      <span className="text-sm text-[#4A5751]">
                        عدد {isPoetry ? 'الأبيات / الأسطر' : 'الفقرات / الأسطر'} اليومي
                      </span>
                      <div className="flex items-center gap-3 self-start sm:self-auto">
                        <button
                          type="button"
                          aria-label="تقليل العدد"
                          onClick={() =>
                            setMPortion((p) => ({ ...p, linesPerDay: Math.max(1, p.linesPerDay - 1) }))
                          }
                          className="w-11 h-11 rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] flex items-center justify-center text-[#09382D] cursor-pointer"
                        >
                          <Minus className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <span className="min-w-[5.5rem] text-center text-sm font-bold text-[#09382D] tabular-nums">
                          {toArabicDigits(mPortion.linesPerDay)} {isPoetry ? 'أبيات' : 'فقرات'}
                        </span>
                        <button
                          type="button"
                          aria-label="زيادة العدد"
                          onClick={() =>
                            setMPortion((p) => ({ ...p, linesPerDay: Math.min(20, p.linesPerDay + 1) }))
                          }
                          className="w-11 h-11 rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] flex items-center justify-center text-[#09382D] cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}

                  {mPortion.mode === 'pages' && (
                    <div className="grid grid-cols-3 gap-2.5">
                      {[1, 2, 3].map((pNum) => (
                        <button
                          key={pNum}
                          type="button"
                          onClick={() => setMPortion((p) => ({ ...p, pagesPerDay: pNum }))}
                          className={`min-h-[46px] rounded-lg border text-sm font-bold tabular-nums cursor-pointer ${
                            mPortion.pagesPerDay === pNum
                              ? 'bg-[#F3E5C3] border-[#C9A455] text-[#5C4112]'
                              : 'bg-[#FAF7F0] border-[#DFD5C0] text-[#4A5751]'
                          }`}
                        >
                          {toArabicDigits(pNum)} {pNum === 1 ? 'صفحة' : 'صفحات'}
                        </button>
                      ))}
                    </div>
                  )}

                  {mPortion.mode === 'chapters' && hasChapters && (
                    <div className="max-h-48 overflow-y-auto space-y-1.5">
                      {activeMatnContent.chapters.map((ch) => {
                        const picked = mPortion.selectedChapterIds.includes(ch.id);
                        return (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => toggleMatnChapter(ch.id)}
                            aria-pressed={picked}
                            className={`w-full min-h-[44px] px-3.5 py-2 rounded-lg border text-right flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold cursor-pointer ${
                              picked
                                ? 'bg-[#EBF3F0] border-[#0E4D3E] text-[#09382D]'
                                : 'bg-[#FAF7F0] border-[#E5DCC9] text-[#4A5751]'
                            }`}
                          >
                            <span className="truncate">
                              {toArabicDigits(ch.order)}. {ch.title}
                            </span>
                            {picked && <Check className="w-4 h-4 text-[#0E4D3E] shrink-0" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* 5-mode Prior Mutun Memorization Selector */}
                  <MutunMemorizedSelector
                    activeMatnId={matnId}
                    customMutunData={customMutunData}
                    value={mutunPrior}
                    onChange={setMutunPrior}
                  />
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full sm:w-auto min-h-[48px] px-5 rounded-xl border border-[#DFD5C0] bg-[#FFFCF7] text-sm font-semibold text-[#4A5751] inline-flex items-center justify-center gap-2 hover:text-[#09382D] cursor-pointer whitespace-nowrap"
              >
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>رجوع لتعديل المستوى</span>
              </button>

              <button
                type="button"
                onClick={handleFinish}
                className="w-full sm:w-auto min-h-[52px] px-8 rounded-xl bg-[#0E4D3E] text-[#FFFCF7] text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 hover:bg-[#146350] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Check className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>اعتماد الخطة والبدء</span>
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
