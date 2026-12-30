import { useState } from 'react';
import { Check, CheckCheck, RotateCcw } from 'lucide-react';
import { NearReviewItem, QUALITY_LABELS, toArabicDigits } from '../types';

interface TrackTwoCardProps {
  title: string;
  description: string;
  windowLabel: string;
  nextSlideHint: string;
  items: NearReviewItem[];
  onToggleItem: (id: string) => void;
  onMarkAll: (reviewed: boolean) => void;
}

export function TrackTwoCard({
  title,
  description,
  windowLabel,
  nextSlideHint,
  items,
  onToggleItem,
  onMarkAll,
}: TrackTwoCardProps) {
  const [selectedId, setSelectedId] = useState<string>(items[items.length - 1]?.id ?? '');
  const reviewedCount = items.filter((i) => i.reviewedToday).length;
  const percent = items.length ? Math.round((reviewedCount / items.length) * 100) : 0;
  const allDone = reviewedCount === items.length && items.length > 0;
  const activeItem = items.find((i) => i.id === selectedId) ?? items[0];

  return (
    <article
      aria-labelledby="track-2-title"
      className="rounded-xl bg-[#FFFCF7] border border-[#E5DCC9] overflow-hidden flex flex-col"
    >
      {/* Header */}
      <div className="px-6 py-5 sm:px-7 border-b border-[#EAE2D1]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#6E7872] mb-1">
              <span className="text-[#8F6B29] font-semibold">المهمة اليومية الثانية</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {toArabicDigits(reviewedCount)} من {toArabicDigits(items.length)} مكتمل
              </span>
            </div>
            <h2
              id="track-2-title"
              className="font-amiri text-2xl font-bold text-[#09382D] leading-snug"
            >
              ٠٢. المراجعة القريبة التراكمية
            </h2>
            <p className="mt-1 text-sm text-[#4A5751]">
              {title} · {windowLabel}
            </p>
          </div>
          <span className="text-xl font-bold text-[#09382D] tabular-nums shrink-0 pt-1">
            {toArabicDigits(percent)}٪
          </span>
        </div>
      </div>

      {/* Progress Line */}
      <div className="h-1 w-full bg-[#EFE8D8]">
        <div
          className="h-full bg-[#B3893B] transition-all duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Interactive 10-Slot Sliding Window */}
      <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
        <div>
          <p className="text-xs sm:text-[13px] text-[#4A5751] leading-relaxed mb-5">
            {description}. اضغط على أي وحدة لتحديد مراجعتها اليوم أو معاينة تفاصيلها.
          </p>

          <div
            className="grid grid-cols-5 gap-2.5"
            role="group"
            aria-label="نافذة المراجعة القريبة التراكمية"
          >
            {items.map((item) => {
              const isSelected = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    onToggleItem(item.id);
                  }}
                  onMouseEnter={() => setSelectedId(item.id)}
                  onFocus={() => setSelectedId(item.id)}
                  aria-pressed={item.reviewedToday}
                  className={`relative h-16 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E4D3E]/50 ${
                    item.reviewedToday
                      ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                      : item.lastQuality === 'needs_review'
                      ? 'bg-[#F6EFE0] border-[#C9A455] text-[#7A5920] hover:bg-[#EFE3C8]'
                      : 'bg-[#FAF7F0] border-[#DFD5C0] text-[#1C2521] hover:border-[#0E4D3E]/60'
                  } ${isSelected ? 'ring-2 ring-[#B3893B]/60 ring-offset-1 ring-offset-[#FFFCF7]' : ''}`}
                >
                  <span className="text-sm font-bold tabular-nums leading-none">
                    {item.shortLabel}
                  </span>
                  <span
                    className={`text-[10px] font-medium leading-none ${
                      item.reviewedToday ? 'text-[#DCE9E4]' : 'text-[#6E7872]'
                    }`}
                  >
                    {item.reviewedToday ? (
                      <span className="inline-flex items-center gap-0.5">
                        <Check className="w-2.5 h-2.5" aria-hidden="true" />
                        تمت
                      </span>
                    ) : item.lastQuality === 'needs_review' ? (
                      'تثبيت'
                    ) : (
                      'بانتظار'
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Slot Detail Row */}
          {activeItem && (
            <div className="mt-5 pt-4 border-t border-[#EAE2D1] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px]">
              <div>
                <span className="font-semibold text-[#09382D]">{activeItem.title}</span>
                <span className="mx-2 text-[#B8AE99]" aria-hidden="true">·</span>
                <span className="text-[#4A5751]">{activeItem.subtitle}</span>
              </div>
              <span className="text-[#6E7872] tabular-nums">
                آخر تقييم: {QUALITY_LABELS[activeItem.lastQuality]} · قبل{' '}
                {toArabicDigits(activeItem.daysSinceLastReview)} يوم
              </span>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="pt-4 border-t border-[#EAE2D1] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#6E7872]">{nextSlideHint}</span>
          <button
            type="button"
            onClick={() => onMarkAll(!allDone)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E4D3E] hover:text-[#146350] whitespace-nowrap shrink-0 cursor-pointer py-1 px-2 rounded hover:bg-[#EBF3F0] transition-colors"
          >
            {allDone ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>إعادة التعيين</span>
              </>
            ) : (
              <>
                <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>تحديد الكل كمراجع</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
