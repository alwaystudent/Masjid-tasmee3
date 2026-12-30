import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Lock,
  Shuffle,
} from 'lucide-react';
import {
  MutunChapter,
  MutunFormat,
  MutunLine,
  MutunMasteryMode,
  toArabicDigits,
} from '../types';
import { CHAPTER_CHECKLIST_ITEMS } from '../data/tuhfatData';
import { getUnitRatingKey } from '../data/mutunLibrary';

interface MutunMasteryPanelProps {
  matnId: string;
  matnTitle: string;
  matnFormat: MutunFormat;
  chapters: MutunChapter[];
  activeChapter: MutunChapter;
  memorizedCountByChapter: Record<string, number>;
  hemistichRatings: Record<number, 'mastered' | 'needs_review'>;
  unitRatings?: Record<string, 'mastered' | 'needs_review'>;
  chapterChecklist: Record<string, Record<string, boolean>>;
  certifiedChapters: Record<string, boolean>;
  initialMode?: MutunMasteryMode;
  onSelectChapter: (chapterId: string) => void;
  onRateHemistich: (lineNumber: number, rating: 'mastered' | 'needs_review') => void;
  onToggleChecklistItem: (chapterId: string, itemId: string) => void;
  onCertifyChapter: (chapterId: string) => void;
  onReturnToStacking: () => void;
}

function deterministicScramble(lines: MutunLine[], seed: number): MutunLine[] {
  const copy = [...lines];
  if (copy.length <= 1) return copy;
  for (let i = copy.length - 1; i > 0; i--) {
    const j = (seed * 7 + i * 3 + 1) % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  if (copy.every((l, idx) => l.number === lines[idx].number)) {
    copy.push(copy.shift()!);
  }
  return copy;
}

export function MutunMasteryPanel({
  matnId,
  matnTitle,
  matnFormat,
  chapters,
  activeChapter,
  memorizedCountByChapter,
  hemistichRatings,
  unitRatings,
  chapterChecklist,
  certifiedChapters,
  initialMode = 'hemistich',
  onSelectChapter,
  onRateHemistich,
  onToggleChecklistItem,
  onCertifyChapter,
  onReturnToStacking,
}: MutunMasteryPanelProps) {
  const isPoetry = matnFormat === 'poetry';
  const [testMode, setTestMode] = useState<MutunMasteryMode>(initialMode);
  const [hIndex, setHIndex] = useState(0);
  const [ajuzRevealed, setAjuzRevealed] = useState(false);

  const [scrambleSeed, setScrambleSeed] = useState(1);
  const puzzleSourceLines = useMemo(
    () => activeChapter.lines.slice(0, Math.min(5, activeChapter.lines.length)),
    [activeChapter]
  );
  const [orderedLines, setOrderedLines] = useState<MutunLine[]>(() =>
    deterministicScramble(puzzleSourceLines, 1)
  );
  const [orderChecked, setOrderChecked] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [showFullPoem, setShowFullPoem] = useState(false);

  useEffect(() => {
    setTestMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setHIndex(0);
    setAjuzRevealed(false);
    setOrderedLines(deterministicScramble(puzzleSourceLines, scrambleSeed));
    setOrderChecked(false);
    setShowFullPoem(false);
  }, [activeChapter.id, puzzleSourceLines, scrambleSeed]);

  const getLineRating = (lineNumber: number): 'mastered' | 'needs_review' | undefined => {
    const key = getUnitRatingKey(matnId, activeChapter.id, lineNumber);
    if (unitRatings && unitRatings[key]) return unitRatings[key];
    if (matnId === 'tuhfat-al-atfal') return hemistichRatings[lineNumber];
    return undefined;
  };

  const memorizedCount = Math.min(
    activeChapter.lines.length,
    memorizedCountByChapter[activeChapter.id] ?? 0
  );
  const isChapterComplete =
    activeChapter.lines.length > 0 && memorizedCount >= activeChapter.lines.length;
  const remainingLines = Math.max(0, activeChapter.lines.length - memorizedCount);
  const isCertified = Boolean(certifiedChapters[activeChapter.id]);

  const safeHIndex = Math.min(hIndex, Math.max(0, activeChapter.lines.length - 1));
  const currentLine = activeChapter.lines[safeHIndex];

  const moveLine = (from: number, to: number) => {
    if (to < 0 || to >= orderedLines.length || from === to) return;
    const next = [...orderedLines];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setOrderedLines(next);
    setOrderChecked(false);
  };

  const correctCount = orderedLines.filter(
    (line, idx) => line.number === puzzleSourceLines[idx]?.number
  ).length;
  const allOrderCorrect =
    orderChecked && correctCount === puzzleSourceLines.length;

  const activeChecks = chapterChecklist[activeChapter.id] ?? {};
  const checkedCount = CHAPTER_CHECKLIST_ITEMS.filter((it) => activeChecks[it.id]).length;
  const allChecked = checkedCount === CHAPTER_CHECKLIST_ITEMS.length;

  const unitLabelPlural = isPoetry ? 'أبيات' : 'فقرات';
  const unitLabelSingular = isPoetry ? 'البيت' : 'الفقرة';

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Chapter Selector */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
        {chapters.map((ch) => {
          const mem = Math.min(ch.lines.length, memorizedCountByChapter[ch.id] ?? 0);
          const done = ch.lines.length > 0 && mem >= ch.lines.length;
          const active = ch.id === activeChapter.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => onSelectChapter(ch.id)}
              className={`min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors text-right sm:text-center cursor-pointer ${
                active
                  ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                  : 'bg-[#FFFCF7] border-[#E0D6C2] text-[#4A5751] hover:border-[#0E4D3E]/50'
              }`}
            >
              <span>{ch.title}</span>
              <span className={`mr-1.5 tabular-nums ${active ? 'text-[#E6D19A]' : 'text-[#6E7872]'}`}>
                {done ? '· مكتمل' : `· ${toArabicDigits(mem)}/${toArabicDigits(ch.lines.length)}`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Mastery Card */}
      <article className="w-full min-w-0 rounded-xl bg-[#FFFCF7] border border-[#E5DCC9] overflow-hidden">
        {/* Test Mode Switcher Header */}
        <div className="px-4 py-5 sm:px-7 border-b border-[#EAE2D1] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#8F6B29] mb-1">
              اختبارات التمكين · {matnTitle} · {activeChapter.title}
            </div>
            <h3 className="font-amiri type-card-title font-bold text-[#09382D]">
              {testMode === 'hemistich'
                ? isPoetry
                  ? 'إكمال الشطر (صدر البيت وعجزه)'
                  : 'استذكار الفقرة والأدلة'
                : testMode === 'ordering'
                ? isPoetry
                  ? 'ترتيب الأبيات الشعرية'
                  : 'ترتيب فقرات الباب'
                : 'الاختبار الشامل للباب'}
            </h3>
          </div>

          <div
            role="tablist"
            aria-label="أنواع اختبارات التمكين"
            className="grid grid-cols-1 sm:inline-flex items-stretch sm:items-center p-1 rounded-lg bg-[#EFE8D8] border border-[#E2D8C3] w-full lg:w-auto gap-1 sm:gap-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={testMode === 'hemistich'}
              onClick={() => setTestMode('hemistich')}
              className={`min-h-[42px] sm:min-h-[38px] px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                testMode === 'hemistich'
                  ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                  : 'text-[#4A5751] hover:text-[#09382D]'
              }`}
            >
              {isPoetry ? 'إكمال الشطر' : 'استذكار الفقرة'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={testMode === 'ordering'}
              onClick={() => setTestMode('ordering')}
              className={`min-h-[42px] sm:min-h-[38px] px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                testMode === 'ordering'
                  ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                  : 'text-[#4A5751] hover:text-[#09382D]'
              }`}
            >
              {isPoetry ? 'ترتيب الأبيات' : 'ترتيب الفقرات'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={testMode === 'exam'}
              onClick={() => setTestMode('exam')}
              className={`min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                testMode === 'exam'
                  ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                  : 'text-[#4A5751] hover:text-[#09382D]'
              }`}
            >
              {!isChapterComplete && <Lock className="w-3 h-3" aria-hidden="true" />}
              <span>الاختبار الشامل للباب</span>
            </button>
          </div>
        </div>

        {/* TEST 1: Complete Hemistich / Prose Recall */}
        {testMode === 'hemistich' && currentLine && (
          <div className="px-4 py-6 sm:px-7 sm:py-8 w-full max-w-[min(100%,58rem)] mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E7872] mb-4">
              <span className="font-semibold text-[#09382D] tabular-nums">
                {currentLine.label
                  ? `${currentLine.label} (${toArabicDigits(safeHIndex + 1)} من ${toArabicDigits(activeChapter.lines.length)})`
                  : `${unitLabelSingular} ${toArabicDigits(currentLine.number)} (${toArabicDigits(safeHIndex + 1)} من ${toArabicDigits(activeChapter.lines.length)})`}
              </span>
              <span>
                {isPoetry
                  ? 'اضغط على الشطر المخفي لكشف عجز البيت'
                  : 'اضغط على النص المخفي لكشف التكملة والدليل'}
              </span>
            </div>

            <div className="rounded-xl bg-[#F7F2E6] border border-[#E2D8C3] p-5 sm:p-8 text-center">
              <div className="text-xs font-semibold text-[#8F6B29] mb-2">
                {isPoetry ? 'صدر البيت' : 'المطلع / رأس المسألة'}
              </div>
              <p className="font-amiri type-bayt-lg font-bold text-[#09382D]">
                {currentLine.sadr}
              </p>

              <div className="my-5 flex items-center justify-center gap-3 text-[#B3893B] text-xs">
                <span className="h-px w-8 sm:w-12 bg-[#D7CEBA]" aria-hidden="true" />
                <span>❖</span>
                <span className="h-px w-8 sm:w-12 bg-[#D7CEBA]" aria-hidden="true" />
              </div>

              <div className="text-xs font-semibold text-[#4A5751] mb-2">
                {isPoetry ? 'عجز البيت' : 'التكملة والدليل'}
              </div>
              <div
                onClick={() => setAjuzRevealed((v) => !v)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setAjuzRevealed((v) => !v);
                  }
                }}
                className="rounded-lg bg-[#FFFCF7] border border-[#DFD5C0] px-4 py-5 cursor-pointer hover:border-[#0E4D3E]/50 transition-colors"
              >
                <p
                  className={`font-amiri ${
                    isPoetry ? 'type-bayt-lg font-bold' : 'type-bayt leading-loose'
                  } text-[#0E4D3E] quran-text-reveal ${
                    !ajuzRevealed ? 'blur-[10px] opacity-30 select-none' : ''
                  }`}
                >
                  {currentLine.ajuz || '— لا توجد تكملة منفصلة لهذه الفقرة —'}
                </p>
                {!ajuzRevealed && (
                  <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E4D3E]">
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isPoetry ? 'اضغط لإظهار عجز البيت' : 'اضغط لإظهار التكملة'}</span>
                  </div>
                )}
              </div>

              {ajuzRevealed && (
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:max-w-md sm:mx-auto">
                  <button
                    type="button"
                    onClick={() => {
                      onRateHemistich(currentLine.number, 'mastered');
                      if (safeHIndex < activeChapter.lines.length - 1) {
                        setHIndex(safeHIndex + 1);
                        setAjuzRevealed(false);
                      }
                    }}
                    className="w-full min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold hover:bg-[#146350] cursor-pointer"
                  >
                    متقن — التالي
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onRateHemistich(currentLine.number, 'needs_review');
                      if (safeHIndex < activeChapter.lines.length - 1) {
                        setHIndex(safeHIndex + 1);
                        setAjuzRevealed(false);
                      }
                    }}
                    className="w-full min-h-[44px] px-5 py-2.5 rounded-lg bg-[#F3E5C3] border border-[#C9A455] text-[#6E5019] text-sm font-semibold hover:bg-[#EBD8AC] cursor-pointer"
                  >
                    يحتاج تثبيت
                  </button>
                </div>
              )}
            </div>

            {/* Navigation Dots */}
            <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="grid grid-cols-2 gap-2 w-full sm:w-auto sm:contents">
                <button
                  type="button"
                  disabled={safeHIndex === 0}
                  onClick={() => {
                    setHIndex((i) => Math.max(0, i - 1));
                    setAjuzRevealed(false);
                  }}
                  className="min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-[#E2D8C3] sm:border-transparent text-xs font-semibold text-[#4A5751] hover:bg-[#EFE8D8] disabled:opacity-40 cursor-pointer sm:order-1"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  <span>السابق</span>
                </button>

                <button
                  type="button"
                  disabled={safeHIndex >= activeChapter.lines.length - 1}
                  onClick={() => {
                    setHIndex((i) => Math.min(activeChapter.lines.length - 1, i + 1));
                    setAjuzRevealed(false);
                  }}
                  className="min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-[#E2D8C3] sm:border-transparent text-xs font-semibold text-[#4A5751] hover:bg-[#EFE8D8] disabled:opacity-40 cursor-pointer sm:order-3"
                >
                  <span>التالي</span>
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:order-2">
                {activeChapter.lines.map((line, idx) => {
                  const r = getLineRating(line.number);
                  return (
                    <button
                      key={line.number}
                      type="button"
                      onClick={() => {
                        setHIndex(idx);
                        setAjuzRevealed(false);
                      }}
                      className={`w-8 h-8 rounded text-xs font-bold tabular-nums border cursor-pointer ${
                        idx === safeHIndex
                          ? 'ring-2 ring-[#B3893B] ring-offset-1 ring-offset-[#FFFCF7]'
                          : ''
                      } ${
                        r === 'mastered'
                          ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                          : r === 'needs_review'
                          ? 'bg-[#F3E5C3] border-[#C9A455] text-[#6E5019]'
                          : 'bg-[#FAF7F0] border-[#DFD5C0] text-[#4A5751]'
                      }`}
                    >
                      {toArabicDigits(line.number)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TEST 2: Ordering Puzzle */}
        {testMode === 'ordering' && (
          <div className="px-4 py-6 sm:px-7 sm:py-8 w-full max-w-[min(100%,60rem)] mx-auto space-y-5">
            {puzzleSourceLines.length <= 1 ? (
              <div className="py-8 text-center text-sm text-[#4A5751]">
                يحتوي هذا الباب على موضع واحد فقط؛ انتقل إلى باب يضم فقرتين أو أكثر لاختبار الترتيب.
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <p className="text-sm text-[#4A5751] leading-relaxed">
                    رتّب هذه {unitLabelPlural} ({toArabicDigits(puzzleSourceLines.length)} {unitLabelPlural}) من{' '}
                    <strong className="text-[#09382D]">{activeChapter.title}</strong> بالسحب أو بأسهم التقديم والتأخير.
                  </p>
                  <button
                    type="button"
                    onClick={() => setScrambleSeed((s) => s + 1)}
                    className="w-full sm:w-auto min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#E0D6C2] bg-[#FAF7F0] text-xs font-semibold text-[#4A5751] hover:text-[#09382D] cursor-pointer whitespace-nowrap"
                  >
                    <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>إعادة خلط {unitLabelPlural}</span>
                  </button>
                </div>

                <ul className="space-y-2.5">
                  {orderedLines.map((line, idx) => {
                    const expected = puzzleSourceLines[idx];
                    const isCorrectPos = orderChecked && line.number === expected?.number;
                    const isWrongPos = orderChecked && line.number !== expected?.number;

                    return (
                      <li
                        key={line.number}
                        draggable
                        onDragStart={() => setDragIndex(idx)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragIndex !== null) {
                            moveLine(dragIndex, idx);
                            setDragIndex(null);
                          }
                        }}
                        className={`rounded-lg border px-3.5 py-3.5 sm:px-4 flex items-center gap-3 transition-colors cursor-grab active:cursor-grabbing min-w-0 ${
                          isCorrectPos
                            ? 'bg-[#EBF3F0] border-[#0E4D3E]/40'
                            : isWrongPos
                            ? 'bg-[#F8ECEC] border-[#C99191]'
                            : 'bg-[#FAF7F0] border-[#DFD5C0] hover:border-[#0E4D3E]/40'
                        }`}
                      >
                        <span className="w-7 h-7 rounded bg-[#EFE8D8] text-[#09382D] text-xs font-bold tabular-nums flex items-center justify-center shrink-0">
                          {toArabicDigits(idx + 1)}
                        </span>

                        <div className="flex-1 min-w-0 font-amiri type-bayt text-[#1C2521]">
                          {isPoetry ? (
                            <>
                              <span>{line.sadr}</span>
                              {line.ajuz && (
                                <>
                                  <span className="mx-1.5 text-[#B3893B] text-xs" aria-hidden="true">
                                    ❖
                                  </span>
                                  <span>{line.ajuz}</span>
                                </>
                              )}
                            </>
                          ) : (
                            <span className="line-clamp-2">
                              <strong className="text-[#09382D]">{line.sadr}</strong>{' '}
                              {line.ajuz}
                            </span>
                          )}
                          {orderChecked && (
                            <span
                              className={`block font-sans text-xs font-semibold mt-1 ${
                                isCorrectPos ? 'text-[#0E4D3E]' : 'text-[#8A2C2C]'
                              }`}
                            >
                              {isCorrectPos
                                ? 'في موضعه الصحيح'
                                : `الترتيب الصحيح هو رقم ${toArabicDigits(
                                    puzzleSourceLines.findIndex((p) => p.number === line.number) + 1
                                  )}`}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveLine(idx, idx - 1)}
                            aria-label="نقل للأعلى"
                            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded border border-[#DFD5C0] bg-[#FFFCF7] text-[#4A5751] hover:text-[#09382D] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === orderedLines.length - 1}
                            onClick={() => moveLine(idx, idx + 1)}
                            aria-label="نقل للأسفل"
                            className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded border border-[#DFD5C0] bg-[#FFFCF7] text-[#4A5751] hover:text-[#09382D] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="text-sm font-semibold tabular-nums">
                    {orderChecked && (
                      <span className={allOrderCorrect ? 'text-[#0E4D3E]' : 'text-[#8F6B29]'}>
                        {allOrderCorrect
                          ? `أحسنت! جميع المواضع في ترتيبها الصحيح (${toArabicDigits(correctCount)}/${toArabicDigits(puzzleSourceLines.length)})`
                          : `النتيجة: ${toArabicDigits(correctCount)} من ${toArabicDigits(puzzleSourceLines.length)} في موضعها الصحيح`}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setOrderChecked(true)}
                    className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold hover:bg-[#146350] cursor-pointer"
                  >
                    تحقق من الترتيب
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* TEST 3: Full-Chapter Recitation Checklist */}
        {testMode === 'exam' && (
          <div className="px-4 py-6 sm:px-7 sm:py-8 w-full max-w-[min(100%,58rem)] mx-auto">
            {!isChapterComplete ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#F5F0E4] border border-[#DFD5C0] flex items-center justify-center text-[#8F6B29]">
                  <Lock className="w-5 h-5" aria-hidden="true" />
                </div>
                <h4 className="font-amiri type-card-title font-bold text-[#09382D]">
                  الاختبار الشامل لباب «{activeChapter.title}» مقفل حالياً
                </h4>
                <p className="text-sm text-[#4A5751] max-w-md mx-auto leading-relaxed">
                  أتمّ حفظ {unitLabelPlural} المتبقية في هذا الباب ({toArabicDigits(remainingLines)}{' '}
                  {unitLabelPlural}) عبر <strong>التجميع التراكمي</strong> ليُفتح لك الاختبار الشامل تلقائياً.
                </p>
                <button
                  type="button"
                  onClick={onReturnToStacking}
                  className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold hover:bg-[#146350] cursor-pointer"
                >
                  العودة إلى التجميع التراكمي
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#0E4D3E] mb-0.5">
                      {isCertified ? 'تم اعتماد إتقان هذا الباب' : `مفتوح الآن بعد إتمام جميع ${unitLabelPlural}`}
                    </div>
                    <p className="text-sm text-[#4A5751] tabular-nums">
                      قائمة التحقق للتسميع الشامل ({toArabicDigits(checkedCount)} من{' '}
                      {toArabicDigits(CHAPTER_CHECKLIST_ITEMS.length)})
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowFullPoem((v) => !v)}
                    className="w-full sm:w-auto min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E0D6C2] bg-[#FAF7F0] text-xs font-semibold text-[#09382D] cursor-pointer whitespace-nowrap"
                  >
                    {showFullPoem ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>إخفاء نص الباب للتسميع</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>عرض نص الباب للمطابقة</span>
                      </>
                    )}
                  </button>
                </div>

                {showFullPoem && (
                  <div className="rounded-lg bg-[#F7F2E6] border border-[#E2D8C3] p-4 sm:p-6 space-y-3">
                    {activeChapter.lines.map((line) =>
                      isPoetry ? (
                        <div
                          key={line.number}
                          className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1 md:gap-4 font-amiri type-bayt text-[#1C2521]"
                        >
                          <div className="md:text-right min-w-0">{line.sadr}</div>
                          <div className="hidden md:block text-[#B3893B] text-xs">❖</div>
                          <div className="md:text-left min-w-0">{line.ajuz}</div>
                        </div>
                      ) : (
                        <div
                          key={line.number}
                          className="font-amiri type-bayt text-[#1C2521] leading-loose pb-2 border-b border-[#E2D8C3] last:border-b-0 last:pb-0"
                        >
                          <strong className="text-[#09382D]">{line.sadr}</strong>{' '}
                          <span>{line.ajuz}</span>
                        </div>
                      )
                    )}
                  </div>
                )}

                <ul className="divide-y divide-[#EAE2D1] border-y border-[#EAE2D1]">
                  {CHAPTER_CHECKLIST_ITEMS.map((item) => {
                    const checked = Boolean(activeChecks[item.id]);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => onToggleChecklistItem(activeChapter.id, item.id)}
                          aria-pressed={checked}
                          className="w-full min-h-[48px] py-3.5 flex items-start gap-3 text-right group cursor-pointer"
                        >
                          <span
                            className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                              checked
                                ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                                : 'bg-[#FFFCF7] border-[#C9BEA6] group-hover:border-[#0E4D3E]'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                          </span>
                          <span className="flex-1 min-w-0">
                            <span
                              className={`block text-sm font-semibold leading-snug ${
                                checked ? 'text-[#6E7872] line-through' : 'text-[#1C2521]'
                              }`}
                            >
                              {item.label}
                            </span>
                            <span className="block text-xs text-[#6E7872] mt-0.5 leading-relaxed">
                              {item.detail}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <span className="text-xs text-[#6E7872] leading-relaxed">
                    {allChecked
                      ? 'اكتملت جميع بنود الاختبار الشامل — يمكنك اعتماد إتقان الباب الآن.'
                      : 'أتمّ جميع بنود التسميع لاعتماد الباب.'}
                  </span>
                  <button
                    type="button"
                    disabled={!allChecked && !isCertified}
                    onClick={() => onCertifyChapter(activeChapter.id)}
                    className={`w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      isCertified
                        ? 'bg-[#EBF3F0] border border-[#0E4D3E]/40 text-[#09382D]'
                        : 'bg-[#0E4D3E] text-[#FFFCF7] hover:bg-[#146350]'
                    }`}
                  >
                    {isCertified ? 'تم اعتماد إتقان الباب' : 'اعتماد إتقان الباب'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </article>
    </div>
  );
}
