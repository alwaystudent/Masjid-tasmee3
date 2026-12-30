import { useEffect, useState } from 'react';
import { Check, CheckCheck, Loader2, RotateCcw } from 'lucide-react';
import {
  NearReviewItem,
  QuranVerse,
  SELF_RATING_LABELS,
  SelfRating,
  toArabicDigits,
} from '../types';
import { getVersesForPage } from '../data/surahMulkData';
import { fetchPageUthmani } from '../services/quranApi';

interface QuranNearReviewCardProps {
  title: string;
  description: string;
  nextSlideHint: string;
  items: NearReviewItem[];
  onRatePage: (pageNumber: number, rating: SelfRating) => void;
  onFlagPageVerse: (verse: QuranVerse, rating: 'hesitation' | 'mistake') => void;
  onMarkAllMastered: (reviewed: boolean) => void;
}

export function QuranNearReviewCard({
  title,
  description,
  nextSlideHint,
  items,
  onRatePage,
  onFlagPageVerse,
  onMarkAllMastered,
}: QuranNearReviewCardProps) {
  const [selectedPageNum, setSelectedPageNum] = useState<number>(
    items.find((i) => !i.reviewedToday)?.unitNumber ?? items[0]?.unitNumber ?? 552
  );
  const [showVersePicker, setShowVersePicker] = useState(false);
  const [pendingFlagRating, setPendingFlagRating] = useState<'hesitation' | 'mistake'>(
    'hesitation'
  );
  const [flaggedFeedback, setFlaggedFeedback] = useState<string | null>(null);
  const [loadedVerses, setLoadedVerses] = useState<QuranVerse[]>([]);
  const [loadingVerses, setLoadingVerses] = useState(false);

  const reviewedCount = items.filter((i) => i.reviewedToday).length;
  const percent = items.length ? Math.round((reviewedCount / items.length) * 100) : 0;
  const allDone = reviewedCount === items.length && items.length > 0;
  const activeItem = items.find((i) => i.unitNumber === selectedPageNum) ?? items[0];

  const minPage = items.length ? Math.min(...items.map((i) => i.unitNumber)) : 0;
  const maxPage = items.length ? Math.max(...items.map((i) => i.unitNumber)) : 0;

  useEffect(() => {
    if (!showVersePicker || !activeItem) return;
    let cancelled = false;
    setLoadingVerses(true);
    fetchPageUthmani(activeItem.unitNumber)
      .then((res) => {
        if (!cancelled) setLoadedVerses(res.data.verses);
      })
      .catch(() => {
        if (!cancelled) setLoadedVerses(getVersesForPage(activeItem.unitNumber));
      })
      .finally(() => {
        if (!cancelled) setLoadingVerses(false);
      });
    return () => {
      cancelled = true;
    };
  }, [showVersePicker, activeItem]);

  const handleRatingClick = (rating: SelfRating) => {
    if (!activeItem) return;
    onRatePage(activeItem.unitNumber, rating);
    if (rating === 'mastered') {
      setShowVersePicker(false);
      setFlaggedFeedback(`تم تسجيل الصفحة ${toArabicDigits(activeItem.unitNumber)} كمراجعة متقنة.`);
    } else {
      setPendingFlagRating(rating);
      setShowVersePicker(true);
      setFlaggedFeedback(null);
    }
  };

  const handleSelectVerseToFlag = (verse: QuranVerse) => {
    onFlagPageVerse(verse, pendingFlagRating);
    setFlaggedFeedback(
      `أُضيفت الآية ${toArabicDigits(verse.number)} (${verse.surahName}) إلى سجل الأخطاء والمشتبهات.`
    );
  };

  return (
    <article
      aria-labelledby="quran-track-2-title"
      className="w-full min-w-0 rounded-xl bg-[#FFFCF7] border border-[#E5DCC9] overflow-hidden flex flex-col"
    >
      {/* Header */}
      <div className="px-4 py-5 sm:px-6 border-b border-[#EAE2D1]">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#6E7872] mb-1">
              <span className="text-[#8F6B29] font-semibold">المهمة اليومية الثانية</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {toArabicDigits(reviewedCount)} من {toArabicDigits(items.length)} مكتمل
              </span>
            </div>
            <h2
              id="quran-track-2-title"
              className="font-amiri type-card-title font-bold text-[#09382D]"
            >
              ٠٢. المراجعة القريبة التراكمية
            </h2>
            <p className="mt-1 text-sm text-[#4A5751] tabular-nums">
              {title} · صفحات {toArabicDigits(minPage)} – {toArabicDigits(maxPage)}
            </p>
          </div>
          <span className="text-xl font-bold text-[#09382D] tabular-nums shrink-0 pt-1">
            {toArabicDigits(percent)}٪
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1 w-full bg-[#EFE8D8]">
        <div
          className="h-full bg-[#B3893B] transition-all duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Body */}
      <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-5 min-w-0">
        <div className="min-w-0">
          <p className="text-xs sm:text-[13px] text-[#4A5751] leading-relaxed mb-4">
            {description}.
          </p>

          <div
            className="grid grid-cols-5 gap-1.5 sm:gap-2 w-full"
            role="group"
            aria-label="نافذة آخر عشر صفحات محفوظة"
          >
            {items.map((item) => {
              const isSelected = activeItem?.unitNumber === item.unitNumber;
              const isMistake = item.lastSelfRating === 'mistake';
              const isHesitation = item.lastSelfRating === 'hesitation';

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedPageNum(item.unitNumber);
                    setShowVersePicker(false);
                    setFlaggedFeedback(null);
                  }}
                  aria-pressed={isSelected}
                  className={`min-w-0 min-h-[60px] sm:h-[66px] rounded-lg border flex flex-col items-center justify-center gap-0.5 px-1 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E4D3E]/50 ${
                    item.reviewedToday && !isMistake && !isHesitation
                      ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                      : isMistake
                      ? 'bg-[#F8ECEC] border-[#B97272] text-[#7A2424]'
                      : isHesitation
                      ? 'bg-[#F6EFE0] border-[#C9A455] text-[#7A5920]'
                      : 'bg-[#FAF7F0] border-[#DFD5C0] text-[#1C2521] hover:border-[#0E4D3E]/60'
                  } ${
                    isSelected
                      ? 'ring-2 ring-[#B3893B] ring-offset-1 ring-offset-[#FFFCF7]'
                      : ''
                  }`}
                >
                  <span className="text-xs sm:text-sm font-bold tabular-nums leading-none">
                    {item.shortLabel}
                  </span>
                  <span
                    className={`text-[10px] font-medium leading-none mt-0.5 whitespace-nowrap ${
                      item.reviewedToday && !isMistake && !isHesitation
                        ? 'text-[#DCE9E4]'
                        : isMistake
                        ? 'text-[#8A2C2C]'
                        : isHesitation
                        ? 'text-[#8F6B29]'
                        : 'text-[#6E7872]'
                    }`}
                  >
                    {item.isNewlyAdded ? (
                      'جديدة'
                    ) : isMistake ? (
                      'خطأ'
                    ) : isHesitation ? (
                      'تردد'
                    ) : item.reviewedToday ? (
                      <span className="inline-flex items-center gap-0.5">
                        <Check className="w-2.5 h-2.5" aria-hidden="true" />
                        متقن
                      </span>
                    ) : (
                      'بانتظار'
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {activeItem && (
            <div className="mt-5 pt-4 border-t border-[#EAE2D1] space-y-3.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px]">
                <div className="min-w-0">
                  <span className="font-bold text-[#09382D]">{activeItem.title}</span>
                  <span className="mx-1.5 text-[#B8AE99]" aria-hidden="true">·</span>
                  <span className="text-[#4A5751]">{activeItem.subtitle}</span>
                </div>
                {activeItem.lastSelfRating && (
                  <span className="text-xs text-[#6E7872]">
                    آخر تقييم: {SELF_RATING_LABELS[activeItem.lastSelfRating]}
                  </span>
                )}
              </div>

              <div>
                <div className="text-xs font-semibold text-[#4A5751] mb-2">
                  قيّم مراجعة الصفحة {toArabicDigits(activeItem.unitNumber)}:
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['mastered', 'hesitation', 'mistake'] as SelfRating[]).map((r) => {
                    const active = activeItem.lastSelfRating === r && activeItem.reviewedToday;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => handleRatingClick(r)}
                        aria-pressed={active}
                        className={`min-h-[44px] sm:min-h-[38px] py-2 px-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? r === 'mastered'
                              ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                              : r === 'hesitation'
                              ? 'bg-[#F3E5C3] border-[#C9A455] text-[#6E5019]'
                              : 'bg-[#8A2C2C] border-[#8A2C2C] text-[#FFFCF7]'
                            : r === 'mistake'
                            ? 'bg-[#FAF7F0] border-[#DEC4C4] text-[#7A2424] hover:bg-[#F8ECEC]'
                            : r === 'hesitation'
                            ? 'bg-[#FAF7F0] border-[#DFCFA7] text-[#7A5920] hover:bg-[#F6EFE0]'
                            : 'bg-[#FAF7F0] border-[#C9DDD4] text-[#0E4D3E] hover:bg-[#EBF3F0]'
                        }`}
                      >
                        {SELF_RATING_LABELS[r]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {showVersePicker && (
                <div className="pt-3 border-t border-[#EAE2D1]">
                  <div className="text-xs font-semibold text-[#7A2424] mb-2 leading-relaxed">
                    حدد الآية التي وقع فيها «{SELF_RATING_LABELS[pendingFlagRating]}» لإضافتها إلى سجل الأخطاء والمشتبهات:
                  </div>
                  {loadingVerses ? (
                    <div className="py-5 flex items-center justify-center gap-2 text-xs text-[#4A5751]">
                      <Loader2 className="w-4 h-4 text-[#0E4D3E] animate-spin" aria-hidden="true" />
                      <span>جارٍ جلب آيات الصفحة...</span>
                    </div>
                  ) : loadedVerses.length === 0 ? (
                    <p className="text-xs text-[#6E7872]">
                      تعذر جلب آيات هذه الصفحة دون اتصال بالإنترنت.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#EAE2D1] border border-[#E5DCC9] rounded-lg bg-[#FAF7F0] max-h-64 overflow-y-auto">
                      {loadedVerses.map((v) => (
                        <li key={`${v.surahNumber}-${v.number}`}>
                          <button
                            type="button"
                            onClick={() => handleSelectVerseToFlag(v)}
                            className="w-full min-h-[44px] px-3.5 py-2.5 text-right hover:bg-[#F3EDE0] transition-colors flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 cursor-pointer"
                          >
                            <span className="font-amiri type-quran text-[#1C2521] min-w-0">
                              <span className="text-[#8F6B29] font-bold ml-1.5 tabular-nums">
                                ﴿{toArabicDigits(v.number)}﴾
                              </span>
                              {v.text}
                            </span>
                            <span className="text-xs font-semibold text-[#0E4D3E] whitespace-nowrap shrink-0">
                              + إضافة للسجل
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {flaggedFeedback && (
                <p className="text-xs font-medium text-[#0E4D3E]">{flaggedFeedback}</p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[#EAE2D1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <span className="text-xs text-[#6E7872] leading-relaxed">{nextSlideHint}</span>
          <button
            type="button"
            onClick={() => onMarkAllMastered(!allDone)}
            className="w-full sm:w-auto min-h-[44px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#0E4D3E] hover:text-[#146350] whitespace-nowrap shrink-0 cursor-pointer py-1.5 px-3 rounded-lg border border-[#D4E2DC] sm:border-transparent bg-[#EBF3F0]/50 sm:bg-transparent hover:bg-[#EBF3F0] transition-colors"
          >
            {allDone ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>إعادة التعيين</span>
              </>
            ) : (
              <>
                <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>تحديد الكل متقن</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
