import { useMemo, useState } from 'react';
import { Check, Minus, Plus, Search, X } from 'lucide-react';
import {
  CustomMatnPayload,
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
import { MutunMemorizedSelector } from './MutunMemorizedSelector';

interface QuickSetupModalProps {
  initialPath: NabawiProgramPath;
  initialQuranPortion: QuranPortionConfig;
  initialMutunPortion: MutunPortionConfig;
  initialMutunPriorMemorized: MutunPriorMemorizedConfig;
  initialMatnId: string;
  initialMemorizedJuzCount: number;
  customMutunData?: Record<string, CustomMatnPayload>;
  surahList: SurahSummary[];
  isFirstVisit?: boolean;
  onClose: () => void;
  onSave: (payload: {
    programPath: NabawiProgramPath;
    quranPortion: QuranPortionConfig;
    mutunPortion: MutunPortionConfig;
    mutunPriorMemorized: MutunPriorMemorizedConfig;
    matnId: string;
    memorizedJuz: number[];
  }) => void;
  onOpenAdvanced: () => void;
}

const JUZ_PRESETS = [
  { id: '0', label: 'البداية', juz: [] },
  { id: '1', label: 'جزء عمّ', juz: [30] },
  { id: '5', label: 'آخر ٥', juz: [26, 27, 28, 29, 30] },
  { id: '15', label: '١٥ جزءاً', juz: Array.from({ length: 15 }, (_, i) => i + 1) },
  { id: '30', label: 'القرآن كاملاً', juz: Array.from({ length: 30 }, (_, i) => i + 1) },
];

const FALLBACK_SURAHS: SurahSummary[] = [
  { number: 1, name: 'سُورَةُ ٱلْفَاتِحَةِ', englishName: 'Al-Fatiha', numberOfAyahs: 7, revelationType: 'Meccan' },
  { number: 2, name: 'سُورَةُ البَقَرَةِ', englishName: 'Al-Baqarah', numberOfAyahs: 286, revelationType: 'Medinan' },
  { number: 18, name: 'سُورَةُ الكَهْفِ', englishName: 'Al-Kahf', numberOfAyahs: 110, revelationType: 'Meccan' },
  { number: 32, name: 'سُورَةُ السَّجْدَةِ', englishName: 'As-Sajdah', numberOfAyahs: 30, revelationType: 'Meccan' },
  { number: 36, name: 'سُورَةُ يسٓ', englishName: 'Ya-Sin', numberOfAyahs: 83, revelationType: 'Meccan' },
  { number: 55, name: 'سُورَةُ الرَّحْمَٰن', englishName: 'Ar-Rahman', numberOfAyahs: 78, revelationType: 'Medinan' },
  { number: 56, name: 'سُورَةُ الوَاقِعَةِ', englishName: 'Al-Waqi\'ah', numberOfAyahs: 96, revelationType: 'Meccan' },
  { number: 67, name: 'سُورَةُ المُلْكِ', englishName: 'Al-Mulk', numberOfAyahs: 30, revelationType: 'Meccan' },
  { number: 78, name: 'سُورَةُ النَّبَإِ', englishName: 'An-Naba', numberOfAyahs: 40, revelationType: 'Meccan' },
  { number: 112, name: 'سُورَةُ الإِخْلَاصِ', englishName: 'Al-Ikhlas', numberOfAyahs: 4, revelationType: 'Meccan' },
  { number: 113, name: 'سُورَةُ الفَلَقِ', englishName: 'Al-Falaq', numberOfAyahs: 5, revelationType: 'Meccan' },
  { number: 114, name: 'سُورَةُ النَّاسِ', englishName: 'An-Nas', numberOfAyahs: 6, revelationType: 'Meccan' },
];

export function QuickSetupModal({
  initialPath,
  initialQuranPortion,
  initialMutunPortion,
  initialMutunPriorMemorized,
  initialMatnId,
  initialMemorizedJuzCount,
  customMutunData,
  surahList,
  isFirstVisit = false,
  onClose,
  onSave,
  onOpenAdvanced,
}: QuickSetupModalProps) {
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
  const [matnId, setMatnId] = useState(initialMatnId);
  const [scatteredQuery, setScatteredQuery] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<string>(() => {
    if (initialMemorizedJuzCount >= 30) return '30';
    if (initialMemorizedJuzCount >= 15) return '15';
    if (initialMemorizedJuzCount >= 5) return '5';
    if (initialMemorizedJuzCount >= 1) return '1';
    return '0';
  });

  const availableSurahs = surahList.length > 0 ? surahList : FALLBACK_SURAHS;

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

  const showQuran = path === 'quran' || path === 'combined';
  const showMutun = path === 'mutun' || path === 'combined';

  const handleSurahChange = (nextSurahNum: number) => {
    const meta = availableSurahs.find((s) => s.number === nextSurahNum);
    const maxAyah = meta?.numberOfAyahs ?? 30;
    setQPortion((prev) => ({
      ...prev,
      surahNumber: nextSurahNum,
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
      return {
        ...prev,
        scatteredSurahNumbers: next,
        activeScatteredIndex: 0,
      };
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

  const handleSave = () => {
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

    onSave({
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-setup-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#09382D]/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-2xl max-h-[93dvh] rounded-t-2xl sm:rounded-2xl bg-[#FFFCF7] border border-[#E2D8C3] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 sm:px-7 border-b border-[#EAE2D1] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2
              id="quick-setup-title"
              className="font-amiri text-2xl font-bold text-[#09382D]"
            >
              {isFirstVisit ? 'أهلاً بك — اضبط خطة حفظك' : 'إعداد سريع ومقدار الحفظ'}
            </h2>
            {isFirstVisit && (
              <p className="text-xs text-[#6E7872] mt-0.5">
                خطوة سريعة واحدة لتخصيص وردك اليومي قبل البدء.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#6E7872] hover:text-[#09382D] hover:bg-[#EFE8D8] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-7 space-y-6">
          {/* Question 1 */}
          <div className="space-y-2.5">
            <label className="block text-sm font-bold text-[#09382D]">
              ١. ماذا تريد أن تثبّت؟
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'quran', label: 'القرآن الكريم' },
                  { id: 'mutun', label: 'المتون العلمية' },
                  { id: 'combined', label: 'كلاهما' },
                ] as { id: NabawiProgramPath; label: string }[]
              ).map((opt) => {
                const active = path === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPath(opt.id)}
                    aria-pressed={active}
                    className={`min-h-[48px] px-2 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                        : 'bg-[#FAF7F0] border-[#DFD5C0] text-[#4A5751] hover:border-[#0E4D3E]/50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question 2: Quran Portion Picker */}
          {showQuran && (
            <section className="space-y-4 pt-4 border-t border-[#EAE2D1]">
              <div className="flex items-center justify-between gap-2">
                <label className="text-sm font-bold text-[#09382D]">
                  ٢. مقدار حفظ القرآن الكريم
                </label>
              </div>

              {/* 4 Modes: Pages / Surah / Ayahs / Scattered Surahs */}
              <div
                role="tablist"
                aria-label="طريقة اختيار مقدار حفظ القرآن"
                className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#EFE8D8] border border-[#E2D8C3]"
              >
                {(
                  [
                    { id: 'pages', label: 'بالصفحات' },
                    { id: 'surah', label: 'بالسورة' },
                    { id: 'ayahs', label: 'بالآيات' },
                    { id: 'scattered_surahs', label: 'سور متفرقة' },
                  ] as { id: QuranPortionMode; label: string }[]
                ).map((modeOpt) => {
                  const active = qPortion.mode === modeOpt.id;
                  return (
                    <button
                      key={modeOpt.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() =>
                        setQPortion((prev) => ({ ...prev, mode: modeOpt.id }))
                      }
                      className={`min-h-[40px] px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                          : 'text-[#4A5751] hover:text-[#09382D]'
                      }`}
                    >
                      {modeOpt.label}
                    </button>
                  );
                })}
              </div>

              {/* MODE: Pages */}
              {qPortion.mode === 'pages' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DCC9]">
                  <div className="space-y-1.5">
                    <span className="block text-xs font-semibold text-[#4A5751]">
                      صفحة البداية (١ – ٦٠٤)
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={604}
                      value={qPortion.startPage}
                      onChange={(e) => {
                        const val = Math.max(1, Math.min(604, Number(e.target.value) || 1));
                        setQPortion((prev) => ({ ...prev, startPage: val }));
                      }}
                      className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] text-sm font-bold tabular-nums text-[#09382D] focus:outline-none focus:ring-2 focus:ring-[#0E4D3E]/35"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <span className="block text-xs font-semibold text-[#4A5751]">
                      عدد الصفحات يومياً
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 5].map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() =>
                            setQPortion((prev) => ({ ...prev, pagesPerDay: cnt }))
                          }
                          className={`min-h-[44px] rounded-lg border text-xs font-bold tabular-nums cursor-pointer ${
                            qPortion.pagesPerDay === cnt
                              ? 'bg-[#F3E5C3] border-[#C9A455] text-[#5C4112]'
                              : 'bg-[#FFFCF7] border-[#DFD5C0] text-[#4A5751]'
                          }`}
                        >
                          {toArabicDigits(cnt)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* MODE: Full Surah */}
              {qPortion.mode === 'surah' && (
                <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DCC9] space-y-2">
                  <span className="block text-xs font-semibold text-[#4A5751]">
                    اختر السورة الكاملة
                  </span>
                  <select
                    value={qPortion.surahNumber}
                    onChange={(e) => handleSurahChange(Number(e.target.value))}
                    className="w-full min-h-[46px] px-3.5 rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] text-sm font-semibold text-[#09382D] focus:outline-none focus:ring-2 focus:ring-[#0E4D3E]/35"
                  >
                    {availableSurahs.map((s) => (
                      <option key={s.number} value={s.number}>
                        {toArabicDigits(s.number)}. {s.name} ({toArabicDigits(s.numberOfAyahs)} آية)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* MODE: Ayah Range */}
              {qPortion.mode === 'ayahs' && (
                <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DCC9] space-y-3">
                  <div className="space-y-1.5">
                    <span className="block text-xs font-semibold text-[#4A5751]">
                      اختر السورة
                    </span>
                    <select
                      value={qPortion.surahNumber}
                      onChange={(e) => handleSurahChange(Number(e.target.value))}
                      className="w-full min-h-[44px] px-3.5 rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] text-sm font-semibold text-[#09382D]"
                    >
                      {availableSurahs.map((s) => (
                        <option key={s.number} value={s.number}>
                          {toArabicDigits(s.number)}. {s.name} ({toArabicDigits(s.numberOfAyahs)} آية)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <span className="block text-xs font-semibold text-[#4A5751]">
                        من آية
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={selectedSurahMeta?.numberOfAyahs ?? 30}
                        value={qPortion.fromAyah}
                        onChange={(e) => {
                          const max = selectedSurahMeta?.numberOfAyahs ?? 30;
                          const val = Math.max(1, Math.min(max, Number(e.target.value) || 1));
                          setQPortion((prev) => ({
                            ...prev,
                            fromAyah: val,
                            toAyah: Math.max(val, prev.toAyah),
                          }));
                        }}
                        className="w-full min-h-[44px] px-3 rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] text-sm font-bold tabular-nums text-[#09382D]"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="block text-xs font-semibold text-[#4A5751]">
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
                          setQPortion((prev) => ({ ...prev, toAyah: val }));
                        }}
                        className="w-full min-h-[44px] px-3 rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] text-sm font-bold tabular-nums text-[#09382D]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* MODE: Scattered Surahs */}
              {qPortion.mode === 'scattered_surahs' && (
                <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DCC9] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#4A5751]">
                      اختر السور المتفرقة المراد حفظها
                    </span>
                    <span className="font-bold text-[#0E4D3E] tabular-nums">
                      المختار: {toArabicDigits(qPortion.scatteredSurahNumbers.length)} سورة
                    </span>
                  </div>

                  {qPortion.scatteredSurahNumbers.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {qPortion.scatteredSurahNumbers.map((num) => {
                        const s = availableSurahs.find((x) => x.number === num);
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => toggleScatteredSurah(num)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0E4D3E] text-[#FFFCF7] text-[11px] font-semibold cursor-pointer"
                          >
                            <span>{s?.name ?? `سورة ${toArabicDigits(num)}`}</span>
                            <X className="w-3 h-3" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  )}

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
                      className="w-full min-h-[40px] pr-9 pl-3 rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] text-xs text-[#1C2521]"
                    />
                  </div>

                  <div className="max-h-44 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-1.5 pl-1">
                    {filteredScatteredSurahs.map((s) => {
                      const picked = qPortion.scatteredSurahNumbers.includes(s.number);
                      return (
                        <button
                          key={s.number}
                          type="button"
                          onClick={() => toggleScatteredSurah(s.number)}
                          aria-pressed={picked}
                          className={`min-h-[38px] px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold text-right truncate flex items-center justify-between gap-1 cursor-pointer ${
                            picked
                              ? 'bg-[#EBF3F0] border-[#0E4D3E] text-[#09382D]'
                              : 'bg-[#FFFCF7] border-[#E5DCC9] text-[#4A5751] hover:border-[#0E4D3E]/40'
                          }`}
                        >
                          <span className="truncate">
                            {toArabicDigits(s.number)}. {s.name}
                          </span>
                          {picked && <Check className="w-3 h-3 text-[#0E4D3E] shrink-0" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quick Memorized Juz Preset */}
              <div className="space-y-1.5">
                <span className="block text-xs text-[#6E7872]">
                  المحفوظ السابق (بنقرة واحدة)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {JUZ_PRESETS.map((preset) => {
                    const active = selectedPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setSelectedPreset(preset.id)}
                        aria-pressed={active}
                        className={`min-h-[36px] px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#F3E5C3] border-[#C9A455] text-[#5C4112]'
                            : 'bg-[#FAF7F0] border-[#E0D6C2] text-[#4A5751] hover:border-[#0E4D3E]/40'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* Question 2 (Mutun): Lines / Pages / Chapters */}
          {showMutun && (
            <section className="space-y-4 pt-4 border-t border-[#EAE2D1]">
              <label className="block text-sm font-bold text-[#09382D]">
                {showQuran ? '٣. مقدار حفظ المتن العلمي' : '٢. مقدار حفظ المتن العلمي'}
              </label>

              <div className="space-y-1.5">
                <span className="block text-xs text-[#6E7872]">اختر المتن العلمي</span>
                <select
                  value={matnId}
                  onChange={(e) => handleMatnChange(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#DFD5C0] bg-[#FAF7F0] text-sm font-semibold text-[#09382D]"
                >
                  {MUTUN_LIBRARY.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title} ({m.levelLabel})
                    </option>
                  ))}
                </select>
              </div>

              {/* 3 Modes: Lines / Pages / Chapters (when available) */}
              <div
                role="tablist"
                aria-label="طريقة اختيار مقدار حفظ المتون"
                className={`grid gap-1.5 p-1 rounded-xl bg-[#EFE8D8] border border-[#E2D8C3] ${
                  hasChapters ? 'grid-cols-3' : 'grid-cols-2'
                }`}
              >
                {(
                  [
                    { id: 'lines', label: isPoetry ? 'بالأبيات والأسطر' : 'بالأسطر والفقرات' },
                    { id: 'pages', label: 'بالصفحات' },
                    ...(hasChapters ? [{ id: 'chapters', label: 'بالأبواب' }] : []),
                  ] as { id: MutunPortionMode; label: string }[]
                ).map((modeOpt) => {
                  const active = mPortion.mode === modeOpt.id;
                  return (
                    <button
                      key={modeOpt.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() =>
                        setMPortion((prev) => ({ ...prev, mode: modeOpt.id }))
                      }
                      className={`min-h-[40px] px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                          : 'text-[#4A5751] hover:text-[#09382D]'
                      }`}
                    >
                      {modeOpt.label}
                    </button>
                  );
                })}
              </div>

              {/* MUTUN MODE: Lines */}
              {mPortion.mode === 'lines' && (
                <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DCC9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#09382D]">
                      عدد {isPoetry ? 'الأبيات / الأسطر' : 'الفقرات / الأسطر'} يومياً
                    </div>
                    <div className="text-[11px] text-[#6E7872] mt-0.5">
                      الأنسب لتثبيت المتون التراكمية دون إرهاق
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <button
                      type="button"
                      aria-label="تقليل العدد"
                      onClick={() =>
                        setMPortion((prev) => ({
                          ...prev,
                          linesPerDay: Math.max(1, prev.linesPerDay - 1),
                        }))
                      }
                      className="w-10 h-10 rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] flex items-center justify-center text-[#09382D] cursor-pointer"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <span className="min-w-[4.5rem] text-center text-sm font-bold text-[#09382D] tabular-nums">
                      {toArabicDigits(mPortion.linesPerDay)}{' '}
                      {isPoetry ? 'أبيات' : 'فقرات'}
                    </span>
                    <button
                      type="button"
                      aria-label="زيادة العدد"
                      onClick={() =>
                        setMPortion((prev) => ({
                          ...prev,
                          linesPerDay: Math.min(20, prev.linesPerDay + 1),
                        }))
                      }
                      className="w-10 h-10 rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] flex items-center justify-center text-[#09382D] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* MUTUN MODE: Pages */}
              {mPortion.mode === 'pages' && (
                <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DCC9] space-y-2.5">
                  <div className="text-xs font-semibold text-[#09382D]">
                    عدد الصفحات من المتن يومياً
                    <span className="text-[#6E7872] font-normal mr-1.5">
                      ({isPoetry ? 'نحو ٨ أبيات لكل صفحة' : 'نحو ٤ فقرات لكل صفحة'})
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() =>
                          setMPortion((prev) => ({ ...prev, pagesPerDay: p }))
                        }
                        className={`min-h-[44px] rounded-lg border text-xs font-bold tabular-nums cursor-pointer ${
                          mPortion.pagesPerDay === p
                            ? 'bg-[#F3E5C3] border-[#C9A455] text-[#5C4112]'
                            : 'bg-[#FFFCF7] border-[#DFD5C0] text-[#4A5751]'
                        }`}
                      >
                        {toArabicDigits(p)} {p === 1 ? 'صفحة' : 'صفحات'}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* MUTUN MODE: Chapters */}
              {mPortion.mode === 'chapters' && hasChapters && (
                <div className="p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DCC9] space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#09382D]">
                      اختر الباب أو الأبواب من «{activeMatnDef.title}»
                    </span>
                    <span className="font-bold text-[#0E4D3E] tabular-nums">
                      {toArabicDigits(mPortion.selectedChapterIds.length)} /{' '}
                      {toArabicDigits(activeMatnContent.chapters.length)}
                    </span>
                  </div>
                  <div className="max-h-48 overflow-y-auto space-y-1.5">
                    {activeMatnContent.chapters.map((ch) => {
                      const picked = mPortion.selectedChapterIds.includes(ch.id);
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => toggleMatnChapter(ch.id)}
                          aria-pressed={picked}
                          className={`w-full min-h-[42px] px-3 py-2 rounded-lg border text-right flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer ${
                            picked
                              ? 'bg-[#EBF3F0] border-[#0E4D3E] text-[#09382D]'
                              : 'bg-[#FFFCF7] border-[#E5DCC9] text-[#4A5751] hover:border-[#0E4D3E]/40'
                          }`}
                        >
                          <span className="truncate">
                            {toArabicDigits(ch.order)}. {ch.title}
                          </span>
                          <span className="flex items-center gap-1.5 shrink-0 tabular-nums text-[11px] text-[#6E7872]">
                            {ch.lines.length > 0 && (
                              <span>
                                {toArabicDigits(ch.lines.length)}{' '}
                                {isPoetry ? 'أبيات' : 'فقرات'}
                              </span>
                            )}
                            {picked && <Check className="w-3.5 h-3.5 text-[#0E4D3E]" aria-hidden="true" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 5-mode Prior Mutun Memorization Selector */}
              <MutunMemorizedSelector
                activeMatnId={matnId}
                customMutunData={customMutunData}
                value={mutunPrior}
                onChange={setMutunPrior}
              />
            </section>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 sm:px-7 bg-[#FAF7F0] border-t border-[#EAE2D1] flex flex-col gap-2.5 shrink-0 pb-safe">
          <button
            type="button"
            onClick={handleSave}
            className="w-full min-h-[48px] rounded-xl bg-[#0E4D3E] text-[#FFFCF7] text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#146350] cursor-pointer"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>حفظ والبدء</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAdvanced();
            }}
            className="w-full min-h-[34px] text-xs font-medium text-[#6E7872] hover:text-[#09382D] underline underline-offset-4 cursor-pointer"
          >
            فتح الإعدادات المتقدمة
          </button>
        </div>
      </div>
    </div>
  );
}
