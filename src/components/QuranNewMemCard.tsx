import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  RotateCcw,
  WifiOff,
} from 'lucide-react';
import {
  BLUR_LEVEL_LABELS,
  BlurLevel,
  QuranPageContent,
  QuranVerse,
  SELF_RATING_LABELS,
  SelfRating,
  getFirstNWords,
  getLastNWords,
  getWords,
  toArabicDigits,
} from '../types';

interface QuranNewMemCardProps {
  page: QuranPageContent;
  isLoading: boolean;
  errorMessage: string | null;
  fromCache?: boolean;
  fromFallback?: boolean;
  completedQueueNumbers: number[];
  pageReps: number;
  verseReps: Record<string, number>;
  verseRatings: Record<string, SelfRating>;
  linkingQuizRatings: Record<string, SelfRating>;
  blurLevel: BlurLevel;
  lastSlideNotice: string | null;
  onRetryFetch: () => void;
  onChangeBlurLevel: (level: BlurLevel) => void;
  onIncrementPageReps: () => void;
  onResetPageReps: () => void;
  onIncrementVerseRep: (pageNumber: number, verseNumber: number) => void;
  onRateVerse: (
    verse: QuranVerse,
    rating: SelfRating,
    source: 'new_mem' | 'linking_quiz',
    nextCue?: string,
    quizPairId?: string
  ) => void;
  onCompletePage: () => void;
  onDismissNotice: () => void;
}

type CardSubMode = 'memorize' | 'quiz';

interface LinkPair {
  id: string;
  cueLabel: string;
  lastThreeWords: string;
  targetVerse: QuranVerse;
  nextOpening: string;
}

function renderProgressiveVerse(
  text: string,
  blurLevel: BlurLevel,
  isPeeked: boolean
) {
  if (blurLevel === 0 || isPeeked) {
    return <span>{text}</span>;
  }

  const words = getWords(text);
  if (blurLevel === 3 || words.length <= 2) {
    return (
      <span className="blur-[8px] opacity-30 select-none quran-text-reveal">
        {text}
      </span>
    );
  }

  if (blurLevel === 1) {
    const visible = words.slice(0, 2).join(' ');
    const hidden = words.slice(2).join(' ');
    return (
      <>
        <span>{visible} </span>
        <span className="blur-[7px] opacity-30 select-none quran-text-reveal">
          {hidden}
        </span>
      </>
    );
  }

  const first = words[0];
  const middle = words.slice(1, words.length - 1).join(' ');
  const last = words[words.length - 1];
  return (
    <>
      <span>{first} </span>
      <span className="blur-[7px] opacity-30 select-none quran-text-reveal">
        {middle}
      </span>
      <span> {last}</span>
    </>
  );
}

export function QuranNewMemCard({
  page,
  isLoading,
  errorMessage,
  fromCache,
  fromFallback,
  completedQueueNumbers,
  pageReps,
  verseReps,
  verseRatings,
  linkingQuizRatings,
  blurLevel,
  lastSlideNotice,
  onRetryFetch,
  onChangeBlurLevel,
  onIncrementPageReps,
  onResetPageReps,
  onIncrementVerseRep,
  onRateVerse,
  onCompletePage,
  onDismissNotice,
}: QuranNewMemCardProps) {
  const [subMode, setSubMode] = useState<CardSubMode>('memorize');
  const [peekedVerses, setPeekedVerses] = useState<Record<string, boolean>>({});
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswerShown, setQuizAnswerShown] = useState(false);
  const [promptedQuizWarning, setPromptedQuizWarning] = useState(false);
  const [recentlyFlaggedKey, setRecentlyFlaggedKey] = useState<string | null>(null);

  useEffect(() => {
    setPeekedVerses({});
    setQuizIndex(0);
    setQuizAnswerShown(false);
    setPromptedQuizWarning(false);
    setRecentlyFlaggedKey(null);
  }, [page.pageNumber]);

  const linkPairs: LinkPair[] = useMemo(() => {
    const pairs: LinkPair[] = [];
    if (page.verses.length > 0 && page.linkFromPreviousLastWords) {
      pairs.push({
        id: `${page.pageNumber}:prev`,
        cueLabel: page.linkFromPreviousLabel ?? 'نهاية الصفحة السابقة',
        lastThreeWords: page.linkFromPreviousLastWords,
        targetVerse: page.verses[0],
        nextOpening: getFirstNWords(page.verses[0].text, 4),
      });
    }
    for (let i = 0; i < page.verses.length - 1; i++) {
      const current = page.verses[i];
      const next = page.verses[i + 1];
      pairs.push({
        id: `${page.pageNumber}:${current.number}:${next.number}`,
        cueLabel: `آخر ٣ كلمات من الآية ${toArabicDigits(current.number)} (${current.surahName})`,
        lastThreeWords: getLastNWords(current.text, 3),
        targetVerse: next,
        nextOpening: getFirstNWords(next.text, 4),
      });
    }
    return pairs;
  }, [page]);

  const safeQuizIndex = Math.min(quizIndex, Math.max(0, linkPairs.length - 1));
  const currentPair = linkPairs[safeQuizIndex];

  const versesMasteredRepsCount = page.verses.filter(
    (v) => (verseReps[`${page.pageNumber}:${v.surahNumber}:${v.number}`] ?? 0) >= 5
  ).length;
  const testedLinksCount = linkPairs.filter((p) => Boolean(linkingQuizRatings[p.id])).length;
  const pageRepsDone = Math.min(5, pageReps);
  const isPageAlreadyQueued = completedQueueNumbers.includes(page.pageNumber);

  const overallPercent = Math.round(
    ((versesMasteredRepsCount / Math.max(1, page.verses.length)) * 0.45 +
      (pageRepsDone / 5) * 0.3 +
      (testedLinksCount / Math.max(1, linkPairs.length)) * 0.25) *
      100
  );

  const togglePeek = (verseKey: string) => {
    setPeekedVerses((prev) => ({ ...prev, [verseKey]: !prev[verseKey] }));
  };

  const handleCompleteClick = () => {
    if (testedLinksCount === 0 && subMode === 'memorize' && linkPairs.length > 0 && !promptedQuizWarning) {
      setPromptedQuizWarning(true);
      setSubMode('quiz');
      setQuizIndex(0);
      setQuizAnswerShown(false);
      return;
    }
    setPromptedQuizWarning(false);
    onCompletePage();
    setQuizIndex(0);
    setQuizAnswerShown(false);
    setPeekedVerses({});
    setSubMode('memorize');
  };

  const handleQuizRate = (rating: SelfRating) => {
    if (!currentPair) return;
    onRateVerse(
      currentPair.targetVerse,
      rating,
      'linking_quiz',
      currentPair.lastThreeWords,
      currentPair.id
    );
    setQuizAnswerShown(false);
    if (rating !== 'mastered') {
      setRecentlyFlaggedKey(`${currentPair.id}-${Date.now()}`);
    }
    if (safeQuizIndex < linkPairs.length - 1) {
      setQuizIndex(safeQuizIndex + 1);
    }
  };

  return (
    <article
      aria-labelledby="quran-track-1-title"
      className="w-full min-w-0 rounded-xl bg-[#FFFCF7] border border-[#E5DCC9] overflow-hidden"
    >
      {/* Card Header */}
      <div className="px-4 py-5 sm:px-7 border-b border-[#EAE2D1] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#6E7872] mb-1">
            <span className="text-[#8F6B29] font-semibold">المهمة اليومية الأولى</span>
            <span aria-hidden="true">·</span>
            <span>الجزء {toArabicDigits(page.juzNumber)}</span>
            <span aria-hidden="true">·</span>
            <span>{page.ayahRangeLabel}</span>
            {fromFallback ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#8F6B29]">نسخة احتياطية بدون إنترنت</span>
              </>
            ) : fromCache ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#0E4D3E]">متاحة دون إنترنت</span>
              </>
            ) : null}
            {isPageAlreadyQueued && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#0E4D3E] font-semibold">أُضيفت للمراجعة القريبة</span>
              </>
            )}
          </div>
          <h2
            id="quran-track-1-title"
            className="font-amiri type-card-title font-bold text-[#09382D]"
          >
            ٠١. الحفظ الجديد والربط — {page.surahName} · ص {toArabicDigits(page.pageNumber)}
          </h2>
        </div>

        <button
          type="button"
          disabled={isLoading || Boolean(errorMessage)}
          onClick={handleCompleteClick}
          className="w-full lg:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold whitespace-nowrap hover:bg-[#146350] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3893B] shrink-0"
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {isPageAlreadyQueued
              ? 'تحديث واعتماد الصفحة'
              : 'اعتماد الصفحة للمراجعة القريبة'}
          </span>
        </button>
      </div>

      {/* Slim Progress Bar */}
      <div className="h-1 w-full bg-[#EFE8D8]">
        <div
          className="h-full bg-[#0E4D3E] transition-all duration-300 ease-out"
          style={{ width: `${overallPercent}%` }}
        />
      </div>

      {/* Slide Confirmation Notice */}
      {lastSlideNotice && (
        <div
          role="status"
          className="px-4 py-3 sm:px-7 bg-[#EBF3F0] border-b border-[#C9DFD6] flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#09382D]"
        >
          <span className="font-medium leading-relaxed">{lastSlideNotice}</span>
          <button
            type="button"
            onClick={onDismissNotice}
            className="min-h-[36px] text-xs font-semibold text-[#0E4D3E] underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            إخفاء التنبيه
          </button>
        </div>
      )}

      {/* Sub-mode Switcher & Controls Bar */}
      <div className="px-4 py-4 sm:px-7 bg-[#FAF7F0] border-b border-[#EAE2D1] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div
          role="tablist"
          aria-label="وضع التدريب على الصفحة"
          className="grid grid-cols-2 sm:inline-flex items-center p-1 rounded-lg bg-[#EFE8D8] border border-[#E2D8C3] w-full sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subMode === 'memorize'}
            onClick={() => {
              setSubMode('memorize');
              setPromptedQuizWarning(false);
            }}
            className={`min-h-[42px] sm:min-h-[38px] px-3 sm:px-4 py-1.5 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${
              subMode === 'memorize'
                ? 'bg-[#0E4D3E] text-[#FFFCF7] shadow-xs'
                : 'text-[#4A5751] hover:text-[#09382D]'
            }`}
          >
            الإخفاء التدريجي
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subMode === 'quiz'}
            onClick={() => setSubMode('quiz')}
            className={`min-h-[42px] sm:min-h-[38px] px-3 sm:px-4 py-1.5 rounded-md text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer tabular-nums ${
              subMode === 'quiz'
                ? 'bg-[#0E4D3E] text-[#FFFCF7] shadow-xs'
                : 'text-[#4A5751] hover:text-[#09382D]'
            }`}
          >
            ربط الآيات ({toArabicDigits(testedLinksCount)}/{toArabicDigits(linkPairs.length)})
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 w-full xl:w-auto">
          {subMode === 'memorize' && (
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EFE8D8] border border-[#E2D8C3] w-full sm:w-auto">
              <span className="col-span-2 sm:col-span-1 px-2 py-0.5 text-[11px] font-semibold text-[#4A5751] whitespace-nowrap">
                درجة الإخفاء:
              </span>
              {([0, 1, 2, 3] as BlurLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => {
                    onChangeBlurLevel(level);
                    setPeekedVerses({});
                  }}
                  aria-pressed={blurLevel === level}
                  className={`min-h-[40px] sm:min-h-[34px] px-2.5 py-1 rounded text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    blurLevel === level
                      ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                      : 'text-[#4A5751] hover:text-[#09382D]'
                  }`}
                >
                  {BLUR_LEVEL_LABELS[level]}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onIncrementPageReps}
              className={`flex-1 sm:flex-initial min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-2 px-3.5 py-1.5 rounded-lg border text-xs font-semibold tabular-nums whitespace-nowrap transition-all cursor-pointer ${
                pageRepsDone >= 5
                  ? 'bg-[#EBF3F0] border-[#0E4D3E]/40 text-[#09382D]'
                  : 'bg-[#FFFCF7] border-[#D5C9B0] text-[#09382D] hover:border-[#0E4D3E]'
              }`}
            >
              <span>تكرار الصفحة كاملة:</span>
              <span className="font-bold">
                {toArabicDigits(pageRepsDone)} / {toArabicDigits(5)}
              </span>
              {pageRepsDone >= 5 && (
                <Check className="w-3.5 h-3.5 text-[#0E4D3E]" aria-hidden="true" />
              )}
            </button>
            {pageRepsDone > 0 && (
              <button
                type="button"
                onClick={onResetPageReps}
                aria-label="إعادة تعيين تكرارات الصفحة"
                className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] rounded-lg border border-[#E2D8C3] sm:border-transparent flex items-center justify-center text-[#6E7872] hover:text-[#09382D] hover:bg-[#EFE8D8] transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Loading Spinner */}
      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="px-6 py-16 flex flex-col items-center justify-center gap-3 text-center"
        >
          <Loader2 className="w-8 h-8 text-[#0E4D3E] animate-spin" aria-hidden="true" />
          <p className="font-amiri text-xl text-[#09382D]">
            جارٍ تحميل الآيات بالرسم العثماني...
          </p>
          <p className="text-xs text-[#6E7872]">
            سيتم حفظها محلياً لتعمل دون اتصال في المرات القادمة
          </p>
        </div>
      ) : errorMessage ? (
        /* Friendly Arabic Offline Error Fallback */
        <div role="alert" className="px-6 py-14 flex flex-col items-center justify-center gap-3 text-center">
          <div className="w-12 h-12 rounded-full bg-[#F8ECEC] border border-[#DEC4C4] flex items-center justify-center text-[#8A2C2C]">
            <WifiOff className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="font-amiri text-2xl font-bold text-[#09382D]">
            تعذر الاتصال بمصدر القرآن الكريم
          </h3>
          <p className="text-sm text-[#4A5751] max-w-md leading-relaxed">
            {errorMessage} إذا كنت غير متصل بالإنترنت، يمكنك فتح السور والصفحات التي سبق حفظها محلياً مثل سورة الملك (صفحات ٥٦٢ – ٥٦٤).
          </p>
          <button
            type="button"
            onClick={onRetryFetch}
            className="mt-2 min-h-[44px] px-6 py-2.5 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold hover:bg-[#146350] cursor-pointer"
          >
            إعادة المحاولة
          </button>
        </div>
      ) : subMode === 'memorize' ? (
        <div className="px-4 py-5 sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E7872] mb-4 leading-relaxed">
            <span>
              الآيات التي بلغت ٥ تكرارات:{' '}
              <strong className="text-[#09382D] tabular-nums">
                {toArabicDigits(versesMasteredRepsCount)} من {toArabicDigits(page.verses.length)}
              </strong>
              {blurLevel > 0 && ' · اضغط على أي آية مخفية لكشفها مؤقتاً'}
            </span>
            <span>«تردد بسيط» أو «خطأ» يرحّل الآية تلقائياً لسجل الأخطاء والمشتبهات</span>
          </div>

          {page.bismillahBefore && (
            <div className="py-3 text-center font-amiri type-quran-lg text-[#8F6B29] border-b border-[#EAE2D1]">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </div>
          )}

          <ul className="divide-y divide-[#EAE2D1]">
            {page.verses.map((verse, idx) => {
              const key = `${page.pageNumber}:${verse.surahNumber}:${verse.number}`;
              const legacyKey = `${page.pageNumber}:${verse.number}`;
              const rep = Math.min(5, verseReps[key] ?? verseReps[legacyKey] ?? 0);
              const rating = verseRatings[key] ?? verseRatings[legacyKey];
              const isPeeked = Boolean(peekedVerses[key]);
              const showSurahTransition =
                idx > 0 && verse.surahNumber !== page.verses[idx - 1].surahNumber;

              return (
                <li key={key} className="min-w-0">
                  {showSurahTransition && (
                    <div className="py-3 text-center font-amiri text-xl font-bold text-[#09382D] bg-[#F7F2E6] border-b border-[#EAE2D1] -mx-4 px-4 sm:-mx-7 sm:px-7">
                      <div>{verse.surahName}</div>
                      {verse.surahNumber !== 9 && (
                        <div className="text-[#8F6B29] font-normal mt-1">
                          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                        </div>
                      )}
                    </div>
                  )}

                  <div className="py-4 flex flex-col lg:flex-row lg:items-center gap-3.5 lg:gap-5 min-w-0">
                    <div className="flex-1 min-w-0 flex items-start gap-3">
                      <span
                        aria-label={`الآية ${toArabicDigits(verse.number)}`}
                        className="w-8 h-8 mt-1 rounded-full border border-[#D7BE83] bg-[#F7F2E6] text-[#8F6B29] font-amiri text-sm font-bold flex items-center justify-center shrink-0 tabular-nums"
                      >
                        {toArabicDigits(verse.number)}
                      </span>

                      <div
                        onClick={() => blurLevel > 0 && togglePeek(key)}
                        role={blurLevel > 0 ? 'button' : undefined}
                        tabIndex={blurLevel > 0 ? 0 : undefined}
                        onKeyDown={(e) => {
                          if (blurLevel > 0 && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault();
                            togglePeek(key);
                          }
                        }}
                        className={`font-amiri type-quran text-[#1C2521] flex-1 min-w-0 ${
                          blurLevel > 0
                            ? 'cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E4D3E]/40'
                            : ''
                        }`}
                      >
                        {renderProgressiveVerse(verse.text, blurLevel, isPeeked)}
                      </div>
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0 w-full lg:w-auto pt-1 lg:pt-0">
                      {blurLevel > 0 && (
                        <button
                          type="button"
                          onClick={() => togglePeek(key)}
                          aria-label={isPeeked ? 'إخفاء الآية' : 'إظهار الآية'}
                          className="min-h-[44px] min-w-[44px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-center rounded-lg border border-[#E0D6C2] bg-[#FAF7F0] text-[#4A5751] hover:text-[#09382D] cursor-pointer shrink-0"
                        >
                          {isPeeked ? (
                            <EyeOff className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                          ) : (
                            <Eye className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onIncrementVerseRep(verse.pageNumber, verse.number)}
                        title="اضغط لإضافة تكرار (الهدف ٥ تكرارات للآية)"
                        className={`min-h-[44px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold tabular-nums whitespace-nowrap transition-all active:scale-95 cursor-pointer shrink-0 ${
                          rep >= 5
                            ? 'bg-[#EBF3F0] border-[#0E4D3E]/40 text-[#09382D]'
                            : 'bg-[#F5F0E4] border-[#DFD5C0] text-[#1C2521] hover:border-[#0E4D3E]'
                        }`}
                      >
                        <span>
                          {toArabicDigits(rep)}/{toArabicDigits(5)}
                        </span>
                        {rep >= 5 && (
                          <Check className="w-3 h-3 text-[#0E4D3E]" aria-hidden="true" />
                        )}
                      </button>

                      <div
                        role="group"
                        aria-label={`تقييم الآية ${toArabicDigits(verse.number)}`}
                        className="flex-1 sm:flex-initial grid grid-cols-3 rounded-lg border border-[#E0D6C2] overflow-hidden bg-[#FFFCF7]"
                      >
                        {(['mastered', 'hesitation', 'mistake'] as SelfRating[]).map((r) => {
                          const active = rating === r;
                          const activeStyle =
                            r === 'mastered'
                              ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                              : r === 'hesitation'
                              ? 'bg-[#F3E5C3] text-[#7A5920]'
                              : 'bg-[#8A2C2C] text-[#FFFCF7]';
                          return (
                            <button
                              key={r}
                              type="button"
                              onClick={() => onRateVerse(verse, r, 'new_mem')}
                              aria-pressed={active}
                              className={`min-h-[44px] sm:min-h-[36px] px-2 sm:px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer border-l last:border-l-0 border-[#E5DCC9] ${
                                active ? activeStyle : 'text-[#4A5751] hover:bg-[#F5F0E4]'
                              }`}
                            >
                              {SELF_RATING_LABELS[r]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        /* VERSE LINKING QUIZ MODE */
        <div className="px-4 py-6 sm:px-7 sm:py-8 w-full">
          {promptedQuizWarning && (
            <div className="mb-5 px-4 py-3 rounded-lg bg-[#F6EFE0] border border-[#D7BE83] text-xs sm:text-sm text-[#6E5019] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <span>
                يُستحب إتمام اختبار ربط الآيات قبل اعتماد الصفحة للمراجعة القريبة لتثبيت تسلسل التلاوة.
              </span>
              <button
                type="button"
                onClick={() => {
                  setPromptedQuizWarning(false);
                  onCompletePage();
                  setSubMode('memorize');
                }}
                className="min-h-[40px] sm:min-h-0 text-xs font-bold underline underline-offset-4 cursor-pointer whitespace-nowrap self-start sm:self-auto"
              >
                اعتماد الصفحة مباشرة الآن
              </button>
            </div>
          )}

          {linkPairs.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="font-amiri text-xl text-[#09382D]">
                تحتوي هذه الصفحة على آية واحدة فقط، انتقل إلى الصفحة التالية لاختبار ربط الآيات.
              </p>
              <button
                type="button"
                onClick={() => setSubMode('memorize')}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold cursor-pointer"
              >
                العودة إلى الآية
              </button>
            </div>
          ) : currentPair ? (
            <div className="w-full max-w-[min(100%,58rem)] mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E7872] mb-4">
                <span className="font-semibold text-[#09382D]">
                  اختبار الربط {toArabicDigits(safeQuizIndex + 1)} من{' '}
                  {toArabicDigits(linkPairs.length)}
                </span>
                <span className="tabular-nums">
                  أُجيب على {toArabicDigits(testedLinksCount)} من{' '}
                  {toArabicDigits(linkPairs.length)} رابط
                </span>
              </div>

              <div className="rounded-xl bg-[#F7F2E6] border border-[#E2D8C3] p-5 sm:p-8 text-center">
                <div className="text-xs font-semibold text-[#8F6B29] mb-3">
                  {currentPair.cueLabel}
                </div>
                <p className="font-amiri type-quran-lg font-bold text-[#09382D]">
                  «... {currentPair.lastThreeWords}»
                </p>

                <div className="my-5 flex items-center justify-center gap-3 text-xs text-[#6E7872]">
                  <span className="h-px w-8 sm:w-12 bg-[#D7CEBA]" aria-hidden="true" />
                  <span>ما مطلع الآية {toArabicDigits(currentPair.targetVerse.number)}؟</span>
                  <span className="h-px w-8 sm:w-12 bg-[#D7CEBA]" aria-hidden="true" />
                </div>

                {!quizAnswerShown ? (
                  <button
                    type="button"
                    onClick={() => setQuizAnswerShown(true)}
                    className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold hover:bg-[#146350] transition-colors cursor-pointer"
                  >
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    <span>إظهار بداية الآية التالية</span>
                  </button>
                ) : (
                  <div className="space-y-5">
                    <div className="rounded-lg bg-[#FFFCF7] border border-[#DFD5C0] px-4 py-4 sm:px-6">
                      <div className="font-amiri type-quran-lg font-bold text-[#0E4D3E]">
                        {currentPair.nextOpening} ...
                      </div>
                      <p className="mt-2 font-amiri type-quran text-[#4A5751]">
                        {currentPair.targetVerse.text}
                      </p>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-[#4A5751] mb-2.5">
                        قيّم تذكّرك لهذا الربط:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:max-w-lg sm:mx-auto">
                        <button
                          type="button"
                          onClick={() => handleQuizRate('mastered')}
                          className="w-full min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold hover:bg-[#146350] transition-colors cursor-pointer"
                        >
                          متقن
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuizRate('hesitation')}
                          className="w-full min-h-[44px] px-5 py-2.5 rounded-lg bg-[#F3E5C3] border border-[#C9A455] text-[#6E5019] text-sm font-semibold hover:bg-[#EBD8AC] transition-colors cursor-pointer"
                        >
                          تردد بسيط
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuizRate('mistake')}
                          className="w-full min-h-[44px] px-5 py-2.5 rounded-lg bg-[#8A2C2C] text-[#FFFCF7] text-sm font-semibold hover:bg-[#732323] transition-colors cursor-pointer"
                        >
                          خطأ
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {recentlyFlaggedKey && (
                  <p className="mt-4 text-xs text-[#8A2C2C] font-medium">
                    تم حفظ هذا الموضع في سجل الأخطاء والمشتبهات لمراجعته أولاً غداً.
                  </p>
                )}
              </div>

              <div className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="grid grid-cols-2 gap-2 w-full sm:w-auto sm:contents">
                  <button
                    type="button"
                    disabled={safeQuizIndex === 0}
                    onClick={() => {
                      setQuizIndex((i) => Math.max(0, i - 1));
                      setQuizAnswerShown(false);
                    }}
                    className="min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-[#E2D8C3] sm:border-transparent text-xs font-semibold text-[#4A5751] hover:bg-[#EFE8D8] disabled:opacity-40 cursor-pointer sm:order-1"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    <span>السابق</span>
                  </button>

                  <button
                    type="button"
                    disabled={safeQuizIndex >= linkPairs.length - 1}
                    onClick={() => {
                      setQuizIndex((i) => Math.min(linkPairs.length - 1, i + 1));
                      setQuizAnswerShown(false);
                    }}
                    className="min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-[#E2D8C3] sm:border-transparent text-xs font-semibold text-[#4A5751] hover:bg-[#EFE8D8] disabled:opacity-40 cursor-pointer sm:order-3"
                  >
                    <span>التالي</span>
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:order-2">
                  {linkPairs.map((pair, idx) => {
                    const r = linkingQuizRatings[pair.id];
                    return (
                      <button
                        key={pair.id}
                        type="button"
                        onClick={() => {
                          setQuizIndex(idx);
                          setQuizAnswerShown(false);
                        }}
                        aria-label={`رابط رقم ${toArabicDigits(idx + 1)}`}
                        className={`w-8 h-8 rounded text-xs font-bold tabular-nums transition-colors cursor-pointer border ${
                          idx === safeQuizIndex
                            ? 'ring-2 ring-[#B3893B] ring-offset-1 ring-offset-[#FFFCF7]'
                            : ''
                        } ${
                          r === 'mastered'
                            ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                            : r === 'hesitation'
                            ? 'bg-[#F3E5C3] border-[#C9A455] text-[#6E5019]'
                            : r === 'mistake'
                            ? 'bg-[#8A2C2C] border-[#8A2C2C] text-[#FFFCF7]'
                            : 'bg-[#FAF7F0] border-[#DFD5C0] text-[#4A5751]'
                        }`}
                      >
                        {toArabicDigits(idx + 1)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </article>
  );
}
