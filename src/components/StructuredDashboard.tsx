import {
  BookOpen,
  Check,
  ClipboardCheck,
  ScrollText,
  Settings,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AppMode,
  CustomMatnPayload,
  LEARNER_LEVEL_MAP,
  LearnerLevel,
  MatnDefinition,
  toArabicDigits,
} from '../types';
import { SurahSummary } from '../services/quranApi';
import { BrandMark } from './BrandMark';
import { DailyFocusSlot } from './MinimalHomeView';
import { QuranMutunLibrarySection } from './QuranMutunLibrarySection';

export interface StructuredPlanCard {
  id: DailyFocusSlot;
  stepTitle: string; // e.g., "1. الحفظ الجديد"
  targetTitle: string; // Exact Surah or Matn name
  rangeLabel: string; // Exact page/ayah/line range
  explanation: string; // Clear explanation of what to do
  progressPercent: number;
  completedToday: boolean;
}

interface StructuredDashboardProps {
  level: LearnerLevel;
  hasCompletedSetup: boolean;
  activeMode: AppMode;
  onChangeMode: (mode: AppMode) => void;
  cards: StructuredPlanCard[];
  toastMessage: string | null;
  onDismissToast: () => void;
  onStartCard: (slot: DailyFocusSlot) => void;
  onChangeLevelOrPath: () => void;
  onOpenAdvancedSettings: () => void;
  onOpenFullTools: () => void;
  onOpenRecitationLog: () => void;
  // Library props
  defaultLibraryTab?: 'quran' | 'mutun';
  surahList: SurahSummary[];
  surahListLoading: boolean;
  surahListError: string | null;
  activeSurahNumber: number | null;
  onRetrySurahList: () => void;
  onOpenSurah: (surahNumber: number) => void;
  mutunLibrary: MatnDefinition[];
  activeMatnId: string;
  memorizedCountByChapter: Record<string, number>;
  customMutunData?: Record<string, CustomMatnPayload>;
  onSelectMatnForStudy: (matnId: string) => void;
  onOpenImportModal: (matn: MatnDefinition) => void;
}

export function StructuredDashboard({
  level,
  hasCompletedSetup,
  activeMode,
  onChangeMode,
  cards,
  toastMessage,
  onDismissToast,
  onStartCard,
  onChangeLevelOrPath,
  onOpenAdvancedSettings,
  onOpenFullTools,
  onOpenRecitationLog,
  defaultLibraryTab = 'quran',
  surahList,
  surahListLoading,
  surahListError,
  activeSurahNumber,
  onRetrySurahList,
  onOpenSurah,
  mutunLibrary,
  activeMatnId,
  memorizedCountByChapter,
  customMutunData,
  onSelectMatnForStudy,
  onOpenImportModal,
}: StructuredDashboardProps) {
  const levelMeta = LEARNER_LEVEL_MAP[level];
  const allDone = cards.every((c) => c.completedToday);

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-[#FAF7F0] flex flex-col">
      {/* Structured Top Bar (Brand + Level label | Path Switcher | Change Level/Path + Gear) */}
      <header className="sticky top-0 z-30 w-full bg-[#FFFCF7]/95 backdrop-blur-sm border-b border-[#E5DCC9]">
        <div className="w-full max-w-[78rem] mx-auto px-4 sm:px-8 min-h-[64px] py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand + Quiet Level Label */}
          <div className="flex items-center gap-3 shrink-0 min-w-0">
            <div className="flex items-center gap-2">
              <BrandMark className="w-7 h-7 shrink-0" />
              <span className="font-amiri text-2xl font-bold leading-none text-[#09382D] whitespace-nowrap">
                المُثبِّت
              </span>
            </div>
            <span className="text-[#D4C8AE] hidden sm:inline" aria-hidden="true">
              |
            </span>
            <span className="hidden sm:inline text-xs font-bold text-[#8F6B29] whitespace-nowrap">
              {hasCompletedSetup ? levelMeta.badgeLabel : 'لم يُضبط المستوى بعد'}
            </span>
          </div>

          {/* Active Path Switcher */}
          <div
            role="tablist"
            aria-label="التبديل بين مسار القرآن الكريم ومسار المتون العلمية"
            className="inline-flex items-center p-1 rounded-xl bg-[#EFE8D8] border border-[#E2D8C3] shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'quran'}
              onClick={() => onChangeMode('quran')}
              className={`min-h-[36px] px-3 sm:px-4 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeMode === 'quran'
                  ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                  : 'text-[#4A5751] hover:text-[#09382D]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>القرآن الكريم</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'mutun'}
              onClick={() => onChangeMode('mutun')}
              className={`min-h-[36px] px-3 sm:px-4 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeMode === 'mutun'
                  ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                  : 'text-[#4A5751] hover:text-[#09382D]'
              }`}
            >
              <ScrollText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>المتون العلمية</span>
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onChangeLevelOrPath}
              className="min-h-[40px] px-3.5 rounded-xl border border-[#DFD5C0] bg-[#FAF7F0] text-xs font-bold text-[#09382D] inline-flex items-center gap-1.5 hover:border-[#0E4D3E]/45 transition-colors cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>تغيير المستوى أو المسار</span>
            </button>

            <button
              type="button"
              onClick={onOpenAdvancedSettings}
              aria-label="الإعدادات المتقدمة"
              title="الإعدادات المتقدمة"
              className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl text-[#6E7872] hover:text-[#09382D] hover:bg-[#EFE8D8] transition-colors cursor-pointer shrink-0"
            >
              <Settings className="w-5 h-5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[78rem] mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-10">
        {/* Completion Toast */}
        {toastMessage && (
          <div
            role="status"
            className="rounded-xl bg-[#EBF3F0] border border-[#C9DFD6] px-4 py-3 flex items-center justify-between gap-3 text-sm text-[#09382D]"
          >
            <span className="inline-flex items-center gap-2 font-medium">
              <Check className="w-4 h-4 text-[#0E4D3E] shrink-0" aria-hidden="true" />
              <span>{toastMessage}</span>
            </span>
            <button
              type="button"
              onClick={onDismissToast}
              className="text-xs font-semibold text-[#0E4D3E] underline underline-offset-4 cursor-pointer shrink-0"
            >
              إغلاق
            </button>
          </div>
        )}

        {/* Main Section: خطة التثبيت اليومية */}
        <section aria-labelledby="daily-plan-heading" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#8F6B29] sm:hidden">
                {hasCompletedSetup ? levelMeta.badgeLabel : 'لم يُضبط المستوى بعد'}
              </p>
              <h1
                id="daily-plan-heading"
                className="font-amiri text-[clamp(1.85rem,3.5vw,2.6rem)] font-bold text-[#09382D] leading-tight"
              >
                خطة التثبيت اليومية
              </h1>
              <p className="text-sm text-[#4A5751]">
                {allDone
                  ? 'أتممت جميع خطوات خطة التثبيت لهذا اليوم بحمد الله.'
                  : activeMode === 'quran'
                  ? 'ثلاث خطوات متكاملة لحفظ القرآن الكريم وتثبيته على منهجية حلقات المسجد النبوي.'
                  : 'ثلاث خطوات متكاملة للتجميع التراكمي وإتقان المتون العلمية المعتمدة.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
              <button
                type="button"
                onClick={onOpenRecitationLog}
                className="min-h-[42px] px-4 rounded-xl bg-[#F3E5C3] border border-[#C9A455]/60 text-xs sm:text-sm font-bold text-[#5C4112] inline-flex items-center gap-2 hover:bg-[#ECD9AD] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>جلسات التسميع اليومية</span>
              </button>

              <button
                type="button"
                onClick={onOpenFullTools}
                className="text-xs sm:text-sm font-semibold text-[#0E4D3E] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                أدوات الاختبار وسجل الأخطاء
              </button>
            </div>
          </div>

          {/* 3 Core Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
            {cards.map((card) => (
              <article
                key={card.id}
                className={`rounded-2xl border p-6 flex flex-col justify-between gap-6 transition-colors min-w-0 ${
                  card.completedToday
                    ? 'bg-[#F3F8F5] border-[#BBD6C9]'
                    : 'bg-[#FFFCF7] border-[#E2D8C3]'
                }`}
              >
                <div className="space-y-4 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <h2 className="font-amiri text-2xl font-bold text-[#09382D] leading-tight">
                        {card.stepTitle}
                      </h2>
                      <p className="font-amiri text-lg font-bold text-[#1C2521] leading-snug">
                        {card.targetTitle}
                      </p>
                      <p className="text-xs font-semibold text-[#8F6B29] tabular-nums">
                        {card.rangeLabel}
                      </p>
                    </div>

                    {card.completedToday && (
                      <span
                        aria-label="مكتمل اليوم"
                        className="w-7 h-7 rounded-full bg-[#0E4D3E] text-[#FFFCF7] flex items-center justify-center shrink-0"
                      >
                        <Check className="w-4 h-4" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-[#6E7872] tabular-nums">
                      <span>نسبة الإنجاز</span>
                      <span className="font-bold text-[#09382D]">
                        {toArabicDigits(card.progressPercent)}٪
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#EAE2D1] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0E4D3E] transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.max(0, card.progressPercent))}%` }}
                      />
                    </div>
                  </div>

                  {/* Clear Step Explanation */}
                  <p className="text-sm text-[#4A5751] leading-relaxed">
                    {card.explanation}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onStartCard(card.id)}
                  className={`w-full min-h-[48px] px-5 py-3 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    card.completedToday
                      ? 'bg-[#EBF3F0] border border-[#0E4D3E]/30 text-[#09382D] hover:bg-[#DCEBE4]'
                      : 'bg-[#0E4D3E] text-[#FFFCF7] hover:bg-[#146350]'
                  }`}
                >
                  {card.completedToday ? 'مكتمل — إعادة المراجعة' : 'ابدأ الآن'}
                </button>
              </article>
            ))}
          </div>
        </section>

        {/* Bottom / Tab Section: مكتبة السور والمتون */}
        <QuranMutunLibrarySection
          defaultTab={defaultLibraryTab}
          surahList={surahList}
          surahListLoading={surahListLoading}
          surahListError={surahListError}
          activeSurahNumber={activeSurahNumber}
          onRetrySurahList={onRetrySurahList}
          onOpenSurah={onOpenSurah}
          mutunLibrary={mutunLibrary}
          activeMatnId={activeMatnId}
          memorizedCountByChapter={memorizedCountByChapter}
          customMutunData={customMutunData}
          onSelectMatnForStudy={onSelectMatnForStudy}
          onOpenImportModal={onOpenImportModal}
        />
      </main>
    </div>
  );
}
