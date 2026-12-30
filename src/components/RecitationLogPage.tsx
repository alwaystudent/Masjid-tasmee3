import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Plus,
  ScrollText,
  Trash2,
} from 'lucide-react';
import {
  AppMode,
  DailyRecitationSession,
  LISTENER_MODE_LABELS,
  RECITATION_ERROR_MAP,
  RECITATION_ERROR_TYPES,
  RecitationErrorItem,
  RecitationErrorType,
  RecitationListenerMode,
  TRACK_LABELS,
  TrackKey,
  computeRecitationQuality,
  toArabicDigits,
} from '../types';
import { SurahSummary } from '../services/quranApi';
import { MUTUN_LIBRARY } from '../data/mutunLibrary';
import { BrandMark } from './BrandMark';

interface RecitationLogPageProps {
  defaultMode: AppMode;
  defaultSurahNumber: number;
  defaultMatnId: string;
  surahList: SurahSummary[];
  sessions: DailyRecitationSession[];
  onSaveSession: (session: DailyRecitationSession) => void;
  onDeleteSession: (id: string) => void;
  onBack: () => void;
}

const FALLBACK_SURAHS: SurahSummary[] = [
  { number: 1, name: 'سُورَةُ ٱلْفَاتِحَةِ', englishName: 'Al-Fatiha', numberOfAyahs: 7, revelationType: 'Meccan' },
  { number: 2, name: 'سُورَةُ البَقَرَةِ', englishName: 'Al-Baqarah', numberOfAyahs: 286, revelationType: 'Medinan' },
  { number: 18, name: 'سُورَةُ الكَهْفِ', englishName: 'Al-Kahf', numberOfAyahs: 110, revelationType: 'Meccan' },
  { number: 36, name: 'سُورَةُ يسٓ', englishName: 'Ya-Sin', numberOfAyahs: 83, revelationType: 'Meccan' },
  { number: 67, name: 'سُورَةُ المُلْكِ', englishName: 'Al-Mulk', numberOfAyahs: 30, revelationType: 'Meccan' },
  { number: 78, name: 'سُورَةُ النَّبَإِ', englishName: 'An-Naba', numberOfAyahs: 40, revelationType: 'Meccan' },
  { number: 112, name: 'سُورَةُ الإِخْلَاصِ', englishName: 'Al-Ikhlas', numberOfAyahs: 4, revelationType: 'Meccan' },
];

export function RecitationLogPage({
  defaultMode,
  defaultSurahNumber,
  defaultMatnId,
  surahList,
  sessions,
  onSaveSession,
  onDeleteSession,
  onBack,
}: RecitationLogPageProps) {
  const availableSurahs = surahList.length > 0 ? surahList : FALLBACK_SURAHS;

  // Form state
  const [mode, setMode] = useState<AppMode>(defaultMode);
  const [track, setTrack] = useState<TrackKey>('new_mem');
  const [surahNumber, setSurahNumber] = useState<number>(defaultSurahNumber || 67);
  const [matnId, setMatnId] = useState<string>(defaultMatnId || 'tuhfat-al-atfal');
  const [rangeLabel, setRangeLabel] = useState<string>(
    defaultMode === 'quran' ? 'آيات ١ – ١٢' : 'الدفعة اليومية (٣ أبيات)'
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(15);
  const [listenerMode, setListenerMode] = useState<RecitationListenerMode>('self');
  const [sessionNote, setSessionNote] = useState<string>('');

  // Live error logging state
  const [selectedErrorType, setSelectedErrorType] =
    useState<RecitationErrorType>('forgotten_verse');
  const [errorLocation, setErrorLocation] = useState<string>('');
  const [errorSnippet, setErrorSnippet] = useState<string>('');
  const [draftErrors, setDraftErrors] = useState<RecitationErrorItem[]>([]);

  // Feedback & history filters
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [historyFilter, setHistoryFilter] = useState<'all' | 'quran' | 'mutun'>('all');
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  const selectedTitle = useMemo(() => {
    if (mode === 'quran') {
      return (
        availableSurahs.find((s) => s.number === surahNumber)?.name ??
        `سورة ${toArabicDigits(surahNumber)}`
      );
    }
    return MUTUN_LIBRARY.find((m) => m.id === matnId)?.title ?? 'متن علمي';
  }, [mode, availableSurahs, surahNumber, matnId]);

  const liveReport = useMemo(
    () => computeRecitationQuality(draftErrors),
    [draftErrors]
  );

  const handleModeSwitch = (next: AppMode) => {
    setMode(next);
    setRangeLabel(
      next === 'quran' ? 'آيات ١ – ١٢' : 'الدفعة اليومية (٣ أبيات)'
    );
  };

  const handleAddError = (typeOverride?: RecitationErrorType) => {
    const errType = typeOverride ?? selectedErrorType;
    const defaultLoc =
      mode === 'quran'
        ? `موضع ${toArabicDigits(draftErrors.length + 1)}`
        : `سطر / بيت ${toArabicDigits(draftErrors.length + 1)}`;
    const newItem: RecitationErrorItem = {
      id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: errType,
      location: errorLocation.trim() || defaultLoc,
      snippet: errorSnippet.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    setDraftErrors((prev) => [newItem, ...prev]);
    setErrorLocation('');
    setErrorSnippet('');
    setSaveNotice(null);
  };

  const handleRemoveDraftError = (id: string) => {
    setDraftErrors((prev) => prev.filter((e) => e.id !== id));
  };

  const handleSubmitSession = () => {
    const now = new Date();
    const newSession: DailyRecitationSession = {
      id: `rec-${Date.now()}`,
      mode,
      track,
      title: selectedTitle,
      rangeLabel: rangeLabel.trim() || (mode === 'quran' ? 'صفحة كاملة' : 'مقطع من المتن'),
      durationMinutes: Math.max(1, durationMinutes),
      listenerMode,
      dateISO: now.toISOString(),
      dateLabel: 'اليوم · الآن',
      errors: draftErrors,
      qualityScore: liveReport.score,
      qualityGrade: liveReport.grade,
      note: sessionNote.trim() || undefined,
    };

    onSaveSession(newSession);
    setExpandedSessionId(newSession.id);
    setDraftErrors([]);
    setSessionNote('');
    setSaveNotice(
      `تم اعتماد جلسة «${newSession.title}» بجودة ${toArabicDigits(
        newSession.qualityScore
      )}٪ (${newSession.qualityGrade}).`
    );
  };

  const filteredSessions = useMemo(
    () =>
      sessions.filter((s) =>
        historyFilter === 'all' ? true : s.mode === historyFilter
      ),
    [sessions, historyFilter]
  );

  const summaryStats = useMemo(() => {
    const total = sessions.length;
    const avgScore = total
      ? Math.round(
          sessions.reduce((sum, s) => sum + s.qualityScore, 0) / total
        )
      : 100;
    const totalErrors = sessions.reduce((sum, s) => sum + s.errors.length, 0);
    return { total, avgScore, totalErrors };
  }, [sessions]);

  const gradeToneClass =
    liveReport.score >= 92
      ? 'text-[#0E4D3E]'
      : liveReport.score >= 80
      ? 'text-[#8F6B29]'
      : 'text-[#8A2C2C]';

  const barToneClass =
    liveReport.score >= 92
      ? 'bg-[#0E4D3E]'
      : liveReport.score >= 80
      ? 'bg-[#B3893B]'
      : 'bg-[#8A2C2C]';

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-[#FAF7F0] flex flex-col">
      {/* Clean Single-Row Top Bar */}
      <header className="sticky top-0 z-30 w-full bg-[#FFFCF7]/95 backdrop-blur-sm border-b border-[#E5DCC9]">
        <div className="w-full max-w-[78rem] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <BrandMark className="w-7 h-7 shrink-0" />
            <span className="font-amiri text-2xl font-bold leading-none text-[#09382D] whitespace-nowrap">
              المُثبِّت
            </span>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="min-h-[40px] px-4 rounded-xl border border-[#DFD5C0] bg-[#FAF7F0] text-xs sm:text-sm font-bold text-[#09382D] inline-flex items-center gap-2 hover:border-[#0E4D3E]/45 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>العودة إلى لوحة التحكم</span>
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[78rem] mx-auto px-4 sm:px-8 py-7 sm:py-10 space-y-10">
        {/* Page Heading */}
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#8F6B29]">
            دفتر المتابعة والتقييم الذاتي
          </p>
          <h1 className="font-amiri text-[clamp(1.9rem,3.6vw,2.75rem)] font-bold text-[#09382D] leading-tight">
            جلسات التسميع اليومية
          </h1>
          <p className="text-sm sm:text-base text-[#4A5751] max-w-2xl leading-relaxed">
            سجّل جلسة تسميعك وأضف أي خطأ أثناء التلاوة (مثل نسيان آية أو خطأ في التشكيل) ليصدر لك تقرير فوري عن جودة الحفظ وتوصية عملية للخطوة القادمة.
          </p>
        </div>

        {saveNotice && (
          <div
            role="status"
            className="rounded-xl bg-[#EBF3F0] border border-[#C9DFD6] px-4 py-3 flex items-center justify-between gap-3 text-sm text-[#09382D]"
          >
            <span className="inline-flex items-center gap-2 font-semibold">
              <Check className="w-4 h-4 text-[#0E4D3E] shrink-0" aria-hidden="true" />
              <span>{saveNotice}</span>
            </span>
            <button
              type="button"
              onClick={() => setSaveNotice(null)}
              className="text-xs font-bold text-[#0E4D3E] underline underline-offset-4 cursor-pointer shrink-0"
            >
              إغلاق
            </button>
          </div>
        )}

        {/* Main Interactive 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* RIGHT: Session Form + Error Logging Pad */}
          <section
            aria-label="تسجيل جلسة تسميع جديدة"
            className="lg:col-span-7 rounded-2xl bg-[#FFFCF7] border border-[#E2D8C3] p-5 sm:p-7 space-y-6 min-w-0"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#EAE2D1]">
              <h2 className="font-amiri text-2xl font-bold text-[#09382D]">
                تسجيل جلسة جديدة
              </h2>
              <span className="text-xs text-[#6E7872]">
                يُحفظ التقرير محلياً تلقائياً
              </span>
            </div>

            {/* Mode + Track */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-[#4A5751]">
                  نوع التسميع
                </span>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFE8D8]">
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('quran')}
                    className={`min-h-[40px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      mode === 'quran'
                        ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                        : 'text-[#4A5751] hover:text-[#09382D]'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>القرآن الكريم</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleModeSwitch('mutun')}
                    className={`min-h-[40px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      mode === 'mutun'
                        ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                        : 'text-[#4A5751] hover:text-[#09382D]'
                    }`}
                  >
                    <ScrollText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>المتون العلمية</span>
                  </button>
                </div>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#4A5751]">
                  المسار اليومي
                </span>
                <select
                  value={track}
                  onChange={(e) => setTrack(e.target.value as TrackKey)}
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#DFD5C0] bg-[#FAF7F0] text-sm font-semibold text-[#09382D]"
                >
                  <option value="new_mem">{TRACK_LABELS.new_mem}</option>
                  <option value="near_review">{TRACK_LABELS.near_review}</option>
                  <option value="far_review">{TRACK_LABELS.far_review}</option>
                </select>
              </label>
            </div>

            {/* Source & Range */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#4A5751]">
                  {mode === 'quran' ? 'السورة' : 'المتن العلمي'}
                </span>
                {mode === 'quran' ? (
                  <select
                    value={surahNumber}
                    onChange={(e) => setSurahNumber(Number(e.target.value))}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#DFD5C0] bg-[#FAF7F0] text-sm font-semibold text-[#09382D]"
                  >
                    {availableSurahs.map((s) => (
                      <option key={s.number} value={s.number}>
                        {toArabicDigits(s.number)}. {s.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <select
                    value={matnId}
                    onChange={(e) => setMatnId(e.target.value)}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#DFD5C0] bg-[#FAF7F0] text-sm font-semibold text-[#09382D]"
                  >
                    {MUTUN_LIBRARY.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title} ({m.levelLabel})
                      </option>
                    ))}
                  </select>
                )}
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#4A5751]">
                  المقدار أو النطاق
                </span>
                <input
                  type="text"
                  value={rangeLabel}
                  onChange={(e) => setRangeLabel(e.target.value)}
                  placeholder={
                    mode === 'quran'
                      ? 'مثال: ص ٥٦٢ · آيات ١ – ١٤'
                      : 'مثال: باب أحكام النون الساكنة'
                  }
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#DFD5C0] bg-[#FAF7F0] text-sm text-[#09382D]"
                />
              </label>
            </div>

            {/* Duration & Listener */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#4A5751]">
                  مدة الجلسة (بالدقائق)
                </span>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={durationMinutes}
                  onChange={(e) =>
                    setDurationMinutes(Math.max(1, Math.min(240, Number(e.target.value) || 1)))
                  }
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#DFD5C0] bg-[#FAF7F0] text-sm font-bold tabular-nums text-[#09382D]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#4A5751]">
                  طريقة التسميع
                </span>
                <select
                  value={listenerMode}
                  onChange={(e) =>
                    setListenerMode(e.target.value as RecitationListenerMode)
                  }
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#DFD5C0] bg-[#FAF7F0] text-sm font-semibold text-[#09382D]"
                >
                  {(Object.keys(LISTENER_MODE_LABELS) as RecitationListenerMode[]).map(
                    (k) => (
                      <option key={k} value={k}>
                        {LISTENER_MODE_LABELS[k]}
                      </option>
                    )
                  )}
                </select>
              </label>
            </div>

            {/* Live Error Logging Interface */}
            <div className="pt-5 border-t border-[#EAE2D1] space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-amiri text-xl font-bold text-[#09382D]">
                  تسجيل الأخطاء والملاحظات أثناء التسميع
                </h3>
                <span className="text-xs font-bold text-[#8A2C2C] tabular-nums">
                  {toArabicDigits(draftErrors.length)}{' '}
                  {draftErrors.length === 1 ? 'خطأ مسجّل' : 'أخطاء مسجّلة'}
                </span>
              </div>

              {/* Quick One-Tap Error Category Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {RECITATION_ERROR_TYPES.map((errMeta) => {
                  const active = selectedErrorType === errMeta.id;
                  const count = liveReport.countsByType[errMeta.id];
                  return (
                    <button
                      key={errMeta.id}
                      type="button"
                      onClick={() => {
                        setSelectedErrorType(errMeta.id);
                        handleAddError(errMeta.id);
                      }}
                      title={errMeta.hint}
                      className={`min-h-[54px] px-3 py-2 rounded-xl border text-right flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FDF5F3] border-[#B4534E] text-[#7A2424]'
                          : 'bg-[#FAF7F0] border-[#DFD5C0] text-[#09382D] hover:border-[#8A2C2C]/45'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">
                          + {errMeta.label}
                        </div>
                        <div className="text-[11px] text-[#6E7872] tabular-nums">
                          {errMeta.severityLabel} · -{toArabicDigits(errMeta.penalty)}
                        </div>
                      </div>
                      {count > 0 && (
                        <span className="text-xs font-bold text-[#8A2C2C] tabular-nums shrink-0">
                          {toArabicDigits(count)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Detailed Error Entry Row */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-1">
                <select
                  aria-label="نوع الخطأ"
                  value={selectedErrorType}
                  onChange={(e) =>
                    setSelectedErrorType(e.target.value as RecitationErrorType)
                  }
                  className="sm:col-span-4 min-h-[44px] px-3 rounded-xl border border-[#DFD5C0] bg-[#FAF7F0] text-xs font-semibold text-[#09382D]"
                >
                  {RECITATION_ERROR_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={errorLocation}
                  onChange={(e) => setErrorLocation(e.target.value)}
                  placeholder={mode === 'quran' ? 'الموضع (آية ٥)' : 'الموضع (بيت ١٢)'}
                  className="sm:col-span-3 min-h-[44px] px-3 rounded-xl border border-[#DFD5C0] bg-[#FAF7F0] text-xs text-[#09382D]"
                />

                <input
                  type="text"
                  value={errorSnippet}
                  onChange={(e) => setErrorSnippet(e.target.value)}
                  placeholder="تفصيل اختياري..."
                  className="sm:col-span-3 min-h-[44px] px-3 rounded-xl border border-[#DFD5C0] bg-[#FAF7F0] text-xs text-[#09382D]"
                />

                <button
                  type="button"
                  onClick={() => handleAddError()}
                  className="sm:col-span-2 min-h-[44px] px-3 rounded-xl bg-[#8A2C2C] text-[#FFFCF7] text-xs font-bold inline-flex items-center justify-center gap-1 hover:bg-[#732323] cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>تسجيل</span>
                </button>
              </div>

              {/* Draft Errors List */}
              {draftErrors.length > 0 && (
                <div className="pt-2 divide-y divide-[#EAE2D1]">
                  {draftErrors.map((err) => {
                    const meta = RECITATION_ERROR_MAP[err.type];
                    return (
                      <div
                        key={err.id}
                        className="py-2.5 flex items-start justify-between gap-3 text-sm"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-bold text-[#7A2424]">
                              {meta.label}
                            </span>
                            <span aria-hidden="true" className="text-[#C7BBA2]">
                              ·
                            </span>
                            <span className="font-semibold text-[#09382D]">
                              {err.location}
                            </span>
                            <span aria-hidden="true" className="text-[#C7BBA2]">
                              ·
                            </span>
                            <span className="text-[#6E7872] tabular-nums">
                              أثر: -{toArabicDigits(meta.penalty)}
                            </span>
                          </div>
                          {err.snippet && (
                            <p className="text-xs text-[#4A5751]">{err.snippet}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveDraftError(err.id)}
                          aria-label="حذف الخطأ"
                          className="min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center text-[#6E7872] hover:text-[#8A2C2C] hover:bg-[#FDF5F3] cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Optional Note + Save */}
            <div className="space-y-4 pt-3 border-t border-[#EAE2D1]">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#4A5751]">
                  ملاحظة عامة عن الجلسة (اختياري)
                </span>
                <input
                  type="text"
                  value={sessionNote}
                  onChange={(e) => setSessionNote(e.target.value)}
                  placeholder="مثال: كان الصوت ثابتاً والربط جيداً، أحتاج مراجعة الآية ٩ غداً."
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DFD5C0] bg-[#FAF7F0] text-sm text-[#09382D]"
                />
              </label>

              <button
                type="button"
                onClick={handleSubmitSession}
                className="w-full min-h-[52px] px-6 rounded-xl bg-[#0E4D3E] text-[#FFFCF7] text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 hover:bg-[#146350] transition-colors cursor-pointer"
              >
                <Check className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>اعتماد الجلسة وحفظ التقرير</span>
              </button>
            </div>
          </section>

          {/* LEFT: Instant Live Quality Report */}
          <aside
            aria-label="التقرير الفوري عن جودة الحفظ"
            className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl bg-[#FFFCF7] border border-[#E2D8C3] p-5 sm:p-7 space-y-6 min-w-0"
          >
            <div className="space-y-1 pb-3 border-b border-[#EAE2D1]">
              <p className="text-xs font-semibold text-[#8F6B29]">
                يتحدّث تلقائياً مع كل خطأ
              </p>
              <h2 className="font-amiri text-2xl font-bold text-[#09382D]">
                التقرير الفوري لجودة الحفظ
              </h2>
            </div>

            {/* Score Display */}
            <div className="space-y-3">
              <div className="flex items-end justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-[#6E7872]">التقييم التقديري</div>
                  <div className={`text-xl font-bold ${gradeToneClass}`}>
                    {liveReport.grade}
                  </div>
                </div>
                <div
                  className={`font-amiri text-5xl font-bold leading-none tabular-nums ${gradeToneClass}`}
                >
                  {toArabicDigits(liveReport.score)}٪
                </div>
              </div>

              <div className="h-2.5 w-full rounded-full bg-[#EAE2D1] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barToneClass}`}
                  style={{ width: `${liveReport.score}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E7872] tabular-nums">
                <span>{selectedTitle}</span>
                <span aria-hidden="true">·</span>
                <span>{toArabicDigits(durationMinutes)} دقيقة</span>
                <span aria-hidden="true">·</span>
                <span>{toArabicDigits(draftErrors.length)} أخطاء</span>
              </div>
            </div>

            {/* Breakdown by Error Type */}
            <div className="space-y-3 pt-4 border-t border-[#EAE2D1]">
              <h3 className="text-xs font-bold text-[#09382D]">
                توزيع الأخطاء حسب النوع
              </h3>
              <div className="space-y-2.5">
                {RECITATION_ERROR_TYPES.map((errMeta) => {
                  const count = liveReport.countsByType[errMeta.id];
                  const pct =
                    draftErrors.length > 0
                      ? Math.round((count / draftErrors.length) * 100)
                      : 0;
                  return (
                    <div key={errMeta.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#4A5751] font-medium">
                          {errMeta.label}
                        </span>
                        <span className="font-bold text-[#09382D] tabular-nums">
                          {toArabicDigits(count)}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#EFE8D8] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#B3893B] transition-all duration-200"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Instant Actionable Recommendation */}
            <div className="pt-4 border-t border-[#EAE2D1] space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#09382D]">
                {draftErrors.length > 0 ? (
                  <AlertTriangle className="w-4 h-4 text-[#8F6B29] shrink-0" aria-hidden="true" />
                ) : (
                  <Check className="w-4 h-4 text-[#0E4D3E] shrink-0" aria-hidden="true" />
                )}
                <span>التوصية الفورية</span>
              </div>
              <p className="text-sm text-[#4A5751] leading-relaxed">
                {liveReport.recommendation}
              </p>
            </div>
          </aside>
        </div>

        {/* Bottom History & Tracking Section */}
        <section
          aria-labelledby="recitation-history-heading"
          className="pt-8 border-t border-[#E2D8C3] space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="space-y-1">
              <h2
                id="recitation-history-heading"
                className="font-amiri text-[clamp(1.6rem,3vw,2.15rem)] font-bold text-[#09382D]"
              >
                سجل ومتابعة جلسات التسميع
              </h2>
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#6E7872] tabular-nums">
                <span>
                  إجمالي الجلسات: <strong className="text-[#09382D]">{toArabicDigits(summaryStats.total)}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  متوسط الجودة: <strong className="text-[#0E4D3E]">{toArabicDigits(summaryStats.avgScore)}٪</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  مجموع الأخطاء المسجّلة: <strong className="text-[#8A2C2C]">{toArabicDigits(summaryStats.totalErrors)}</strong>
                </span>
              </div>
            </div>

            <div className="inline-flex items-center p-1 rounded-xl bg-[#EFE8D8] border border-[#E2D8C3] self-start sm:self-auto">
              {(
                [
                  { id: 'all', label: 'الكل' },
                  { id: 'quran', label: 'القرآن الكريم' },
                  { id: 'mutun', label: 'المتون العلمية' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setHistoryFilter(f.id)}
                  className={`min-h-[36px] px-3.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                    historyFilter === f.id
                      ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                      : 'text-[#4A5751] hover:text-[#09382D]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredSessions.length === 0 ? (
            <div className="rounded-2xl bg-[#FFFCF7] border border-[#E2D8C3] p-8 text-center text-sm text-[#6E7872]">
              لا توجد جلسات تسميع مسجّلة في هذا التصنيف بعد. ابدأ بتسجيل أول جلسة بالأعلى.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSessions.map((session) => {
                const isOpen = expandedSessionId === session.id;
                const scoreColor =
                  session.qualityScore >= 92
                    ? 'text-[#0E4D3E]'
                    : session.qualityScore >= 80
                    ? 'text-[#8F6B29]'
                    : 'text-[#8A2C2C]';
                return (
                  <article
                    key={session.id}
                    className="rounded-2xl bg-[#FFFCF7] border border-[#E2D8C3] overflow-hidden"
                  >
                    <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-amiri text-xl font-bold text-[#09382D]">
                            {session.title}
                          </h3>
                          <span className="text-xs text-[#6E7872]">
                            {session.rangeLabel}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E7872] tabular-nums">
                          <span>{session.mode === 'quran' ? 'القرآن الكريم' : 'المتون العلمية'}</span>
                          <span aria-hidden="true">·</span>
                          <span>{TRACK_LABELS[session.track]}</span>
                          <span aria-hidden="true">·</span>
                          <span>{LISTENER_MODE_LABELS[session.listenerMode]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {toArabicDigits(session.durationMinutes)} د
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{session.dateLabel}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 shrink-0 self-start sm:self-center">
                        <div className="text-right tabular-nums">
                          <div className={`text-lg font-bold leading-none ${scoreColor}`}>
                            {toArabicDigits(session.qualityScore)}٪
                          </div>
                          <div className="text-[11px] text-[#6E7872] mt-1">
                            {session.qualityGrade} · {toArabicDigits(session.errors.length)}{' '}
                            {session.errors.length === 1 ? 'خطأ' : 'أخطاء'}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSessionId(isOpen ? null : session.id)
                          }
                          aria-expanded={isOpen}
                          className="min-h-[38px] px-3 rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] text-xs font-semibold text-[#09382D] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <span>التفاصيل</span>
                          {isOpen ? (
                            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteSession(session.id)}
                          aria-label="حذف الجلسة"
                          className="min-w-[38px] min-h-[38px] rounded-lg flex items-center justify-center text-[#6E7872] hover:text-[#8A2C2C] hover:bg-[#FDF5F3] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-[#EAE2D1] bg-[#FAF7F0]/60 space-y-3">
                        {session.note && (
                          <p className="text-xs sm:text-sm text-[#4A5751]">
                            <strong className="text-[#09382D]">ملاحظة: </strong>
                            {session.note}
                          </p>
                        )}
                        {session.errors.length === 0 ? (
                          <p className="text-xs text-[#0E4D3E] font-semibold">
                            جلسة خالية من الأخطاء — بارك الله في حفظك وثباتك.
                          </p>
                        ) : (
                          <div className="divide-y divide-[#EAE2D1]">
                            {session.errors.map((err) => {
                              const meta = RECITATION_ERROR_MAP[err.type];
                              return (
                                <div
                                  key={err.id}
                                  className="py-2 flex flex-wrap items-center gap-2 text-xs"
                                >
                                  <span className="font-bold text-[#7A2424]">
                                    {meta.label}
                                  </span>
                                  <span aria-hidden="true" className="text-[#C7BBA2]">
                                    ·
                                  </span>
                                  <span className="font-semibold text-[#09382D]">
                                    {err.location}
                                  </span>
                                  {err.snippet && (
                                    <>
                                      <span aria-hidden="true" className="text-[#C7BBA2]">
                                        ·
                                      </span>
                                      <span className="text-[#4A5751]">{err.snippet}</span>
                                    </>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
