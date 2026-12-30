import { useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  Library,
  LockOpen,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { MutunChapter, MutunFormat, toArabicDigits } from '../types';
import { DAILY_NEW_LINES_COUNT, STACK_TARGET_REPS } from '../data/tuhfatData';

interface MutunStackingCardProps {
  matnTitle: string;
  matnLevelLabel: string;
  matnFormat: MutunFormat;
  chapters: MutunChapter[];
  activeChapter: MutunChapter;
  memorizedCountByChapter: Record<string, number>;
  stackReps: number;
  certifiedChapters: Record<string, boolean>;
  lastActionNotice: string | null;
  onSelectChapter: (chapterId: string) => void;
  onIncrementStackRep: () => void;
  onResetStackRep: () => void;
  onCompleteTodayBatch: () => void;
  onOpenMasteryExam: () => void;
  onOpenLibrary: () => void;
  onOpenImport: () => void;
  onDismissNotice: () => void;
}

export function MutunStackingCard({
  matnTitle,
  matnLevelLabel,
  matnFormat,
  chapters,
  activeChapter,
  memorizedCountByChapter,
  stackReps,
  certifiedChapters,
  lastActionNotice,
  onSelectChapter,
  onIncrementStackRep,
  onResetStackRep,
  onCompleteTodayBatch,
  onOpenMasteryExam,
  onOpenLibrary,
  onOpenImport,
  onDismissNotice,
}: MutunStackingCardProps) {
  const [hideSecondPart, setHideSecondPart] = useState(false);

  const isPoetry = matnFormat === 'poetry';
  const unitPlural = isPoetry ? 'أبيات' : 'فقرات';
  const unitSingular = isPoetry ? 'البيت' : 'الفقرة';

  const totalInChapter = activeChapter.lines.length;
  const memorizedCount = Math.min(
    totalInChapter,
    memorizedCountByChapter[activeChapter.id] ?? 0
  );
  const isChapterComplete = totalInChapter > 0 && memorizedCount >= totalInChapter;

  const previousLines = activeChapter.lines.slice(0, memorizedCount);
  const todayNewLines = isChapterComplete
    ? []
    : activeChapter.lines.slice(memorizedCount, memorizedCount + DAILY_NEW_LINES_COUNT);
  const combinedStack = isChapterComplete
    ? activeChapter.lines
    : activeChapter.lines.slice(0, memorizedCount + todayNewLines.length);

  const cappedReps = Math.min(STACK_TARGET_REPS, stackReps);
  const chapterPercent = Math.round((memorizedCount / Math.max(1, totalInChapter)) * 100);
  const stackRepsPercent = Math.round((cappedReps / STACK_TARGET_REPS) * 100);

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Fluid Auto-Fit Chapter Selector */}
      <div
        role="tablist"
        aria-label={`أبواب متن ${matnTitle}`}
        className="grid-chapters-fluid gap-3.5 w-full"
      >
        {chapters.map((ch) => {
          const chMem = Math.min(ch.lines.length, memorizedCountByChapter[ch.id] ?? 0);
          const chDone = ch.lines.length > 0 && chMem >= ch.lines.length;
          const chCertified = Boolean(certifiedChapters[ch.id]);
          const isSelected = ch.id === activeChapter.id;

          return (
            <button
              key={ch.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                onSelectChapter(ch.id);
                setHideSecondPart(false);
              }}
              className={`w-full min-w-0 rounded-xl p-4 sm:p-5 text-right border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E4D3E]/50 ${
                isSelected
                  ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                  : 'bg-[#FFFCF7] border-[#E5DCC9] text-[#1C2521] hover:border-[#0E4D3E]/50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                <span className={isSelected ? 'text-[#E6D19A]' : 'text-[#8F6B29] font-semibold'}>
                  الباب {toArabicDigits(ch.order)}
                </span>
                <span
                  className={`tabular-nums font-semibold ${
                    isSelected ? 'text-[#DCE9E4]' : chDone ? 'text-[#0E4D3E]' : 'text-[#6E7872]'
                  }`}
                >
                  {chCertified
                    ? 'مُجاز ومتقن'
                    : chDone
                    ? 'مكتمل · الاختبار مفتوح'
                    : `${toArabicDigits(chMem)} / ${toArabicDigits(ch.lines.length)} ${unitPlural}`}
                </span>
              </div>
              <div className="font-amiri text-[clamp(1.15rem,1.9vw,1.34rem)] font-bold leading-snug">
                {ch.title}
              </div>
              <div
                className={`mt-1 text-xs leading-relaxed ${
                  isSelected ? 'text-[#DCE9E4]' : 'text-[#6E7872]'
                }`}
              >
                {ch.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Cumulative Stacking Card */}
      <article
        aria-labelledby="mutun-stack-heading"
        className="w-full min-w-0 rounded-xl bg-[#FFFCF7] border border-[#E5DCC9] overflow-hidden"
      >
        {/* Header */}
        <div className="px-4 py-5 sm:px-7 border-b border-[#EAE2D1] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#6E7872] mb-1">
              <span className="text-[#8F6B29] font-semibold">{matnLevelLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#09382D]">{matnTitle}</span>
              <span aria-hidden="true">·</span>
              <span>{isPoetry ? 'نظم شعري' : 'نثر علمي'}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {toArabicDigits(memorizedCount)} من {toArabicDigits(totalInChapter)} {unitPlural} محفوظة
              </span>
            </div>
            <h3
              id="mutun-stack-heading"
              className="font-amiri type-card-title font-bold text-[#09382D]"
            >
              {activeChapter.title}
            </h3>
            <p className="mt-1 text-sm text-[#4A5751] leading-relaxed">
              {isChapterComplete
                ? `أتممت جميع ${unitPlural} هذا الباب — اقرأ الكتلة كاملةً للمراجعة أو انتقل إلى الاختبار الشامل للباب.`
                : `تُضمّ ${unitPlural} اليوم الجديدة (${toArabicDigits(
                    todayNewLines.length
                  )}) تلقائياً إلى المحفوظ سابقاً (${toArabicDigits(
                    previousLines.length
                  )}) لتُقرأ معاً في كتلة واحدة (${toArabicDigits(combinedStack.length)} ${unitPlural}) ٥ مرات.`}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full lg:w-auto shrink-0">
            <button
              type="button"
              onClick={onOpenLibrary}
              className="min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E0D6C2] bg-[#FAF7F0] text-xs font-semibold text-[#4A5751] hover:text-[#09382D] cursor-pointer whitespace-nowrap"
            >
              <Library className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>تبديل المتن</span>
            </button>
            <button
              type="button"
              onClick={onOpenImport}
              className="min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E0D6C2] bg-[#FAF7F0] text-xs font-semibold text-[#4A5751] hover:text-[#09382D] cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>استيراد</span>
            </button>
            {isChapterComplete ? (
              <button
                type="button"
                onClick={onOpenMasteryExam}
                className="min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold whitespace-nowrap hover:bg-[#146350] transition-colors cursor-pointer"
              >
                <LockOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>فتح الاختبار الشامل</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onCompleteTodayBatch}
                className="min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold whitespace-nowrap hover:bg-[#146350] transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>اعتماد دفعة اليوم (+{toArabicDigits(todayNewLines.length)})</span>
              </button>
            )}
          </div>
        </div>

        {/* Slim Chapter Progress Bar */}
        <div className="h-1 w-full bg-[#EFE8D8]">
          <div
            className="h-full bg-[#0E4D3E] transition-all duration-300 ease-out"
            style={{ width: `${chapterPercent}%` }}
          />
        </div>

        {/* Action Feedback Banner */}
        {lastActionNotice && (
          <div
            role="status"
            className="px-4 py-3 sm:px-7 bg-[#EBF3F0] border-b border-[#C9DFD6] flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#09382D]"
          >
            <span className="font-medium leading-relaxed">{lastActionNotice}</span>
            <button
              type="button"
              onClick={onDismissNotice}
              className="min-h-[36px] text-xs font-semibold text-[#0E4D3E] underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              إخفاء التنبيه
            </button>
          </div>
        )}

        {/* Stack Controls & 5x Combined Counter */}
        <div className="px-4 py-4 sm:px-7 bg-[#FAF7F0] border-b border-[#EAE2D1] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px] text-[#4A5751]">
            <span className="font-semibold text-[#09382D] tabular-nums">
              الكتلة الموحدة اليوم: {toArabicDigits(combinedStack.length)} {unitPlural}
            </span>
            {!isChapterComplete && (
              <>
                <span aria-hidden="true" className="text-[#C3B9A4]">=</span>
                <span className="tabular-nums">
                  {toArabicDigits(previousLines.length)} محفوظ سابقاً
                </span>
                <span aria-hidden="true" className="text-[#C3B9A4]">+</span>
                <span className="font-semibold text-[#8F6B29] tabular-nums">
                  {toArabicDigits(todayNewLines.length)} جديد اليوم
                </span>
              </>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
            <button
              type="button"
              onClick={() => setHideSecondPart((v) => !v)}
              className="w-full sm:w-auto min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#E0D6C2] bg-[#FFFCF7] text-xs font-semibold text-[#4A5751] hover:text-[#09382D] cursor-pointer whitespace-nowrap"
            >
              {hideSecondPart ? (
                <>
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isPoetry ? 'إظهار عجز الأبيات' : 'إظهار بقية الفقرات'}</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isPoetry ? 'إخفاء عجز الأبيات' : 'إخفاء بقية الفقرات'}</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onIncrementStackRep}
                className={`flex-1 sm:flex-initial min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-lg border text-xs font-bold tabular-nums whitespace-nowrap transition-all active:scale-95 cursor-pointer ${
                  cappedReps >= STACK_TARGET_REPS
                    ? 'bg-[#EBF3F0] border-[#0E4D3E]/40 text-[#09382D]'
                    : 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7] hover:bg-[#146350]'
                }`}
              >
                <span>تكرار الكتلة المجمّعة:</span>
                <span>
                  {toArabicDigits(cappedReps)} / {toArabicDigits(STACK_TARGET_REPS)}
                </span>
                {cappedReps >= STACK_TARGET_REPS && (
                  <Check className="w-3.5 h-3.5 text-[#0E4D3E]" aria-hidden="true" />
                )}
              </button>
              {cappedReps > 0 && (
                <button
                  type="button"
                  onClick={onResetStackRep}
                  aria-label="إعادة تعيين تكرار الكتلة"
                  className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] rounded-lg border border-[#E2D8C3] sm:border-transparent flex items-center justify-center text-[#6E7872] hover:text-[#09382D] hover:bg-[#EFE8D8] transition-colors cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Stack Repetition Mini Bar */}
        <div className="px-4 pt-4 sm:px-7 flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[8rem] h-1.5 rounded-full bg-[#EFE8D8] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#B3893B] transition-all duration-300"
              style={{ width: `${stackRepsPercent}%` }}
            />
          </div>
          <span className="text-[11px] font-medium text-[#6E7872] tabular-nums whitespace-nowrap">
            {cappedReps >= STACK_TARGET_REPS
              ? 'اكتمل نصاب التكرار للكتلة (٥/٥)'
              : `متبقي ${toArabicDigits(STACK_TARGET_REPS - cappedReps)} مرات`}
          </span>
        </div>

        {/* Unified Block — Adapts cleanly for Poetry vs Prose */}
        <div className="px-4 py-5 sm:px-7">
          <ul className="divide-y divide-[#EAE2D1]">
            {combinedStack.map((line) => {
              const isNewToday =
                !isChapterComplete &&
                todayNewLines.some((nl) => nl.number === line.number);

              return (
                <li
                  key={line.number}
                  className={`py-4 px-3 -mx-3 rounded-lg transition-colors min-w-0 ${
                    isNewToday ? 'bg-[#FBF6E9]' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] mb-2">
                    <span
                      className={`font-semibold tabular-nums ${
                        isNewToday ? 'text-[#8F6B29]' : 'text-[#6E7872]'
                      }`}
                    >
                      {line.label
                        ? `${line.label} · ${unitSingular} ${toArabicDigits(line.number)}`
                        : `${unitSingular} ${toArabicDigits(line.number)}`}{' '}
                      · {isNewToday ? 'جديد اليوم' : 'محفوظ سابقاً'}
                    </span>
                  </div>

                  {isPoetry ? (
                    <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1.5 md:gap-6 font-amiri type-bayt text-[#1C2521]">
                      <div className="md:text-right min-w-0">{line.sadr}</div>
                      <div
                        aria-hidden="true"
                        className="hidden md:block text-[#B3893B] text-sm select-none"
                      >
                        ❖
                      </div>
                      <div
                        onClick={() => hideSecondPart && setHideSecondPart(false)}
                        className={`md:text-left min-w-0 quran-text-reveal ${
                          hideSecondPart
                            ? 'blur-[7px] opacity-30 select-none cursor-pointer'
                            : ''
                        }`}
                      >
                        {line.ajuz}
                      </div>
                    </div>
                  ) : (
                    <div className="font-amiri type-bayt text-[#1C2521] leading-loose space-y-1">
                      <span className="font-bold text-[#09382D]">{line.sadr}</span>{' '}
                      {line.ajuz && (
                        <span
                          onClick={() => hideSecondPart && setHideSecondPart(false)}
                          className={`quran-text-reveal ${
                            hideSecondPart
                              ? 'blur-[7px] opacity-30 select-none cursor-pointer'
                              : ''
                          }`}
                        >
                          {line.ajuz}
                        </span>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Footer Preview */}
        {!isChapterComplete && memorizedCount + todayNewLines.length < totalInChapter && (
          <div className="px-4 py-3.5 sm:px-7 bg-[#FAF7F0] border-t border-[#EAE2D1] text-xs text-[#6E7872] flex flex-wrap items-center justify-between gap-2">
            <span className="tabular-nums">
              متبقي في هذا الباب بعد دفعة اليوم:{' '}
              {toArabicDigits(totalInChapter - (memorizedCount + todayNewLines.length))} {unitPlural}
            </span>
            <span>سيستمر التجميع التراكمي حتى يكتمل الباب ويُفتح الاختبار الشامل</span>
          </div>
        )}
      </article>
    </div>
  );
}
