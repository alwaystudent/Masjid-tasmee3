import {
  Award,
  Check,
  Clock,
  SlidersHorizontal,
  Sunrise,
  Sun,
  Sunset,
  Moon,
} from 'lucide-react';
import {
  CirclePeriodId,
  NabawiSetupConfig,
  toArabicDigits,
} from '../types';
import {
  AvailableStageExam,
  CIRCLE_PERIODS,
  NABAWI_PATHS,
  calculateMutunPlacement,
  calculateQuranTier,
} from '../data/nabawiMethodology';

interface NabawiDailyRoutineProps {
  setup: NabawiSetupConfig;
  availableExams: AvailableStageExam[];
  onToggleCircleDone: (periodId: CirclePeriodId) => void;
  onJumpToPeriod: (periodId: CirclePeriodId) => void;
  onOpenWizard: () => void;
  onOpenStageExam: (exam: AvailableStageExam) => void;
}

function getPeriodIcon(id: CirclePeriodId) {
  switch (id) {
    case 'fajr':
      return <Sunrise className="w-4 h-4" aria-hidden="true" />;
    case 'duha':
      return <Sun className="w-4 h-4" aria-hidden="true" />;
    case 'asr':
      return <Sunset className="w-4 h-4" aria-hidden="true" />;
    case 'maghrib':
      return <Moon className="w-4 h-4" aria-hidden="true" />;
  }
}

export function NabawiDailyRoutine({
  setup,
  availableExams,
  onToggleCircleDone,
  onJumpToPeriod,
  onOpenWizard,
  onOpenStageExam,
}: NabawiDailyRoutineProps) {
  const pathMeta =
    NABAWI_PATHS.find((p) => p.id === setup.programPath) ?? NABAWI_PATHS[2];
  const quranTier = calculateQuranTier(setup.memorizedJuz.length);
  const mutunPlacement = calculateMutunPlacement(setup.memorizedMatnIds);

  const enabledPeriods = CIRCLE_PERIODS.filter((p) => setup.circleTasks[p.id].enabled);
  const doneCount = enabledPeriods.filter(
    (p) => setup.circleTasks[p.id].completedToday
  ).length;
  const totalMinutes = enabledPeriods.reduce(
    (sum, p) => sum + setup.circleTasks[p.id].minutes,
    0
  );

  const primaryExam = availableExams[0] ?? null;
  const primaryExamPassed = primaryExam
    ? setup.passedStageExams.find((r) => r.id === primaryExam.id)
    : undefined;

  return (
    <section
      aria-labelledby="nabawi-routine-heading"
      className="w-full min-w-0 rounded-xl bg-[#FFFCF7] border border-[#E5DCC9] overflow-hidden"
    >
      {/* Placement & Track Summary Header */}
      <div className="px-4 py-4 sm:px-6 border-b border-[#EAE2D1] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-[#FAF7F0]">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#6E7872]">
            <span className="text-[#8F6B29] font-semibold">{pathMeta.shortTitle}</span>
            {(setup.programPath === 'quran' || setup.programPath === 'combined') && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  القرآن: {quranTier.title} ({toArabicDigits(setup.memorizedJuz.length)}/٣٠ جزءاً ·{' '}
                  {setup.quranDirection === 'ascending' ? 'تصاعدي' : 'تنازلي'})
                </span>
              </>
            )}
            {(setup.programPath === 'mutun' || setup.programPath === 'combined') && (
              <>
                <span aria-hidden="true">·</span>
                <span>المتون: {mutunPlacement.levelTitle}</span>
              </>
            )}
          </div>
          <h2
            id="nabawi-routine-heading"
            className="font-amiri type-card-title font-bold text-[#09382D]"
          >
            جدول أوقات الحلقات اليومية بالمسجد النبوي
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center justify-center sm:justify-start gap-1.5 text-xs font-semibold text-[#4A5751] tabular-nums px-1">
            <Clock className="w-3.5 h-3.5 text-[#8F6B29]" aria-hidden="true" />
            <span>
              {toArabicDigits(doneCount)}/{toArabicDigits(enabledPeriods.length)} فترات ·{' '}
              {toArabicDigits(totalMinutes)} د
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenWizard}
            className="w-full sm:w-auto min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#0E4D3E]/30 bg-[#FFFCF7] text-xs font-semibold text-[#0E4D3E] hover:bg-[#EBF3F0] transition-colors cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>إعداد المسار والمستوى</span>
          </button>
        </div>
      </div>

      {/* 4 Circle Timing Cards (1 col mobile, 2 col tablet, 4 col desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 divide-y md:divide-y-0 md:gap-px bg-[#EAE2D1]">
        {enabledPeriods.map((period) => {
          const state = setup.circleTasks[period.id];
          return (
            <div
              key={period.id}
              className={`p-4 sm:p-5 flex flex-col gap-3 min-w-0 transition-colors ${
                state.completedToday ? 'bg-[#F2F7F5]' : 'bg-[#FFFCF7]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      state.completedToday
                        ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                        : 'bg-[#F3EDE0] text-[#8F6B29]'
                    }`}
                  >
                    {getPeriodIcon(period.id)}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#09382D] truncate">
                      {period.label}
                    </div>
                    <div className="text-[11px] text-[#6E7872] tabular-nums">
                      {toArabicDigits(state.minutes)} دقيقة
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleCircleDone(period.id)}
                  aria-pressed={state.completedToday}
                  aria-label={`تعليم ${period.label} كمكتملة`}
                  className={`min-w-[36px] min-h-[36px] rounded-lg border flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                    state.completedToday
                      ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                      : 'bg-[#FAF7F0] border-[#D7CEBA] text-[#6E7872] hover:border-[#0E4D3E]'
                  }`}
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-1 flex-1 min-w-0">
                <h3
                  className={`font-amiri text-base font-bold leading-snug ${
                    state.completedToday ? 'text-[#4A5751] line-through' : 'text-[#09382D]'
                  }`}
                >
                  {period.focusTitle[setup.programPath]}
                </h3>
                <p className="text-xs text-[#6E7872] leading-relaxed">
                  {period.focusDescription[setup.programPath]}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onJumpToPeriod(period.id)}
                className="w-full min-h-[40px] sm:min-h-[34px] px-3 py-1.5 rounded-lg border border-[#E0D6C2] bg-[#FAF7F0] text-xs font-semibold text-[#0E4D3E] hover:bg-[#EBF3F0] transition-colors cursor-pointer whitespace-nowrap"
              >
                {state.completedToday ? 'مراجعة المهمة مجدداً' : 'الانتقال للمهمة'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Optional Stage Exam System Strip */}
      {setup.stageExamEnabled && primaryExam && (
        <div className="px-4 py-3.5 sm:px-6 bg-[#FBF6E9] border-t border-[#E6D5AA] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-[#0E4D3E] text-[#F3DFB0] flex items-center justify-center shrink-0">
              <Award className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                <span className="font-bold text-[#8F6B29]">نظام الاختبار المرحلي</span>
                <span aria-hidden="true" className="text-[#C9B47E]">·</span>
                <span className="text-[#4A5751] tabular-nums">{primaryExam.milestoneLabel}</span>
                {primaryExamPassed && (
                  <>
                    <span aria-hidden="true" className="text-[#C9B47E]">·</span>
                    <span className="font-bold text-[#0E4D3E] tabular-nums">
                      تم الاجتياز ({toArabicDigits(primaryExamPassed.scorePercent)}٪)
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm font-semibold text-[#09382D] mt-0.5 leading-snug">
                {primaryExam.title}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto shrink-0">
            {availableExams.slice(0, 2).map((exam) => {
              const passed = setup.passedStageExams.find((r) => r.id === exam.id);
              return (
                <button
                  key={exam.id}
                  type="button"
                  onClick={() => onOpenStageExam(exam)}
                  className={`flex-1 sm:flex-initial min-h-[42px] sm:min-h-[38px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    passed
                      ? 'bg-[#EBF3F0] border border-[#0E4D3E]/35 text-[#09382D]'
                      : 'bg-[#0E4D3E] text-[#FFFCF7] hover:bg-[#146350]'
                  }`}
                >
                  {passed
                    ? `عرض شارة الاجتياز (${toArabicDigits(passed.scorePercent)}٪)`
                    : exam.kind === 'quran_5juz'
                    ? 'بدء اختبار المرحلة'
                    : `اختبار ${exam.milestoneLabel}`}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
