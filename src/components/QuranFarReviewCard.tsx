import { useState } from 'react';
import { Check, CheckCheck, RotateCcw } from 'lucide-react';
import {
  ArchivePageItem,
  CycleOverviewItem,
  CycleSegment,
  QUALITY_LABELS,
  SELF_RATING_LABELS,
  SelfRating,
  toArabicDigits,
} from '../types';

interface QuranFarReviewCardProps {
  description: string;
  cycleName: string;
  todayBlockTitle: string;
  todayBlockRange: string;
  segments: CycleSegment[];
  cycleOverview: CycleOverviewItem[];
  archivePages: ArchivePageItem[];
  onToggleSegment: (segmentId: string) => void;
  onMarkAllSegments: (completed: boolean) => void;
  onRateArchivePage: (pageNumber: number, rating: SelfRating) => void;
}

export function QuranFarReviewCard({
  description,
  cycleName,
  todayBlockTitle,
  todayBlockRange,
  segments,
  cycleOverview,
  archivePages,
  onToggleSegment,
  onMarkAllSegments,
  onRateArchivePage,
}: QuranFarReviewCardProps) {
  const [tab, setTab] = useState<'cycle' | 'archive'>('cycle');
  const [focusedCycleId, setFocusedCycleId] = useState<string>(
    cycleOverview.find((c) => c.status === 'today')?.id ?? cycleOverview[0]?.id ?? ''
  );

  const completedCount = segments.filter((s) => s.completed).length;
  const percent = segments.length ? Math.round((completedCount / segments.length) * 100) : 0;
  const allDone = completedCount === segments.length && segments.length > 0;
  const focusedItem = cycleOverview.find((c) => c.id === focusedCycleId);

  return (
    <article
      aria-labelledby="quran-track-3-title"
      className="w-full min-w-0 rounded-xl bg-[#FFFCF7] border border-[#E5DCC9] overflow-hidden flex flex-col"
    >
      {/* Header */}
      <div className="px-4 py-5 sm:px-6 border-b border-[#EAE2D1]">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#6E7872] mb-1">
              <span className="text-[#8F6B29] font-semibold">المهمة اليومية الثالثة</span>
              <span aria-hidden="true">·</span>
              <span>{cycleName}</span>
            </div>
            <h2
              id="quran-track-3-title"
              className="font-amiri type-card-title font-bold text-[#09382D]"
            >
              ٠٣. المراجعة البعيدة والمحفوظ القديم
            </h2>
          </div>
          <span className="text-xl font-bold text-[#09382D] tabular-nums shrink-0 pt-1">
            {toArabicDigits(percent)}٪
          </span>
        </div>

        {/* Internal Tab Switcher */}
        <div
          role="tablist"
          aria-label="عرض خطة الدورة أو المحفوظ القديم"
          className="mt-4 grid grid-cols-2 sm:inline-flex items-center p-1 rounded-lg bg-[#EFE8D8] border border-[#E2D8C3] w-full sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'cycle'}
            onClick={() => setTab('cycle')}
            className={`min-h-[42px] sm:min-h-[36px] px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              tab === 'cycle'
                ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                : 'text-[#4A5751] hover:text-[#09382D]'
            }`}
          >
            خطة الدورة
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'archive'}
            onClick={() => setTab('archive')}
            className={`min-h-[42px] sm:min-h-[36px] px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer tabular-nums ${
              tab === 'archive'
                ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                : 'text-[#4A5751] hover:text-[#09382D]'
            }`}
          >
            المحفوظ القديم ({toArabicDigits(archivePages.length)})
          </button>
        </div>
      </div>

      {/* Progress Line */}
      <div className="h-1 w-full bg-[#EFE8D8]">
        <div
          className="h-full bg-[#0E4D3E] transition-all duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Body */}
      <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-5 min-w-0">
        {tab === 'cycle' ? (
          <div className="min-w-0">
            <p className="text-xs sm:text-[13px] text-[#4A5751] leading-relaxed mb-4">
              مقرر اليوم: <strong className="text-[#1C2521]">{todayBlockTitle}</strong> ·{' '}
              {todayBlockRange}. {description}.
            </p>

            <ul className="divide-y divide-[#EAE2D1] border-y border-[#EAE2D1]">
              {segments.map((segment) => (
                <li key={segment.id}>
                  <button
                    type="button"
                    onClick={() => onToggleSegment(segment.id)}
                    aria-pressed={segment.completed}
                    className="w-full min-h-[48px] py-3 flex items-start sm:items-center justify-between gap-3 text-right group cursor-pointer"
                  >
                    <span className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                      <span
                        className={`mt-0.5 sm:mt-0 w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                          segment.completed
                            ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                            : 'bg-[#FFFCF7] border-[#C9BEA6] group-hover:border-[#0E4D3E]'
                        }`}
                      >
                        {segment.completed && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      </span>
                      <span
                        className={`text-sm font-medium leading-snug break-words ${
                          segment.completed ? 'text-[#6E7872] line-through' : 'text-[#1C2521]'
                        }`}
                      >
                        {segment.label}
                      </span>
                    </span>
                    <span className="text-xs text-[#6E7872] tabular-nums whitespace-nowrap shrink-0 mt-0.5 sm:mt-0">
                      {segment.range}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 text-xs">
                <span className="font-semibold text-[#4A5751]">مسار الأجزاء</span>
                {focusedItem && (
                  <span className="text-[#6E7872] tabular-nums">
                    {focusedItem.title}: {focusedItem.range}
                    {focusedItem.quality ? ` · ${QUALITY_LABELS[focusedItem.quality]}` : ''}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 w-full">
                {cycleOverview.map((item) => {
                  const isToday = item.status === 'today';
                  const isDone = item.status === 'done' || (isToday && allDone);
                  const isFocused = focusedCycleId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFocusedCycleId(item.id)}
                      className={`min-w-0 min-h-[48px] py-2 px-1.5 rounded-lg border text-center transition-colors cursor-pointer ${
                        isDone
                          ? 'bg-[#EBF3F0] border-[#0E4D3E]/30 text-[#09382D]'
                          : isToday
                          ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                          : 'bg-[#FAF7F0] border-[#E2D8C3] text-[#4A5751] hover:border-[#0E4D3E]/40'
                      } ${isFocused ? 'ring-2 ring-[#B3893B]/60 ring-offset-1 ring-offset-[#FFFCF7]' : ''}`}
                    >
                      <div className="text-[11px] font-bold whitespace-nowrap">{item.title}</div>
                      <div
                        className={`text-[10px] mt-0.5 whitespace-nowrap ${
                          isToday && !isDone ? 'text-[#DCE9E4]' : 'text-[#6E7872]'
                        }`}
                      >
                        {isDone ? 'مكتمل' : isToday ? 'اليوم' : 'قادم'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* LONG-TERM ARCHIVE VIEW */
          <div className="min-w-0">
            <p className="text-xs sm:text-[13px] text-[#4A5751] leading-relaxed mb-3">
              تنتقل الصفحات إلى هنا تلقائياً عند خروجها من نافذة المراجعة القريبة (آخر ١٠ صفحات). يمكنك مراجعتها وإعادة تقييمها في أي وقت.
            </p>
            {archivePages.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#6E7872]">
                لم تُرحّل أي صفحات إلى المحفوظ القديم بعد.
              </div>
            ) : (
              <ul className="divide-y divide-[#EAE2D1] border-y border-[#EAE2D1]">
                {archivePages.map((ap) => (
                  <li
                    key={ap.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#09382D] tabular-nums">
                        صفحة {toArabicDigits(ap.pageNumber)} · {ap.surahName}
                      </div>
                      <div className="text-xs text-[#6E7872] mt-0.5 leading-relaxed break-words">
                        {ap.ayahRangeLabel} · {ap.archivedDateLabel}
                        {ap.reason ? ` · ${ap.reason}` : ''}
                      </div>
                    </div>
                    <div className="grid grid-cols-3 sm:inline-flex items-center rounded-lg border border-[#E0D6C2] overflow-hidden shrink-0 w-full sm:w-auto">
                      {(['mastered', 'hesitation', 'mistake'] as SelfRating[]).map((r) => {
                        const active = ap.lastSelfRating === r;
                        return (
                          <button
                            key={r}
                            type="button"
                            onClick={() => onRateArchivePage(ap.pageNumber, r)}
                            aria-pressed={active}
                            className={`min-h-[42px] sm:min-h-[34px] px-2 py-1 text-[11px] font-semibold whitespace-nowrap cursor-pointer border-l last:border-l-0 border-[#E5DCC9] ${
                              active
                                ? r === 'mastered'
                                  ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                                  : r === 'hesitation'
                                  ? 'bg-[#F3E5C3] text-[#6E5019]'
                                  : 'bg-[#8A2C2C] text-[#FFFCF7]'
                                : 'bg-[#FAF7F0] text-[#4A5751] hover:bg-[#EFE8D8]'
                            }`}
                          >
                            {SELF_RATING_LABELS[r]}
                          </button>
                        );
                      })}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="pt-4 border-t border-[#EAE2D1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <span className="text-xs text-[#6E7872] tabular-nums">
            {tab === 'cycle'
              ? `أتممت ${toArabicDigits(completedCount)} من ${toArabicDigits(segments.length)} أقسام اليوم`
              : `إجمالي صفحات الأرشيف: ${toArabicDigits(archivePages.length)}`}
          </span>
          {tab === 'cycle' && (
            <button
              type="button"
              onClick={() => onMarkAllSegments(!allDone)}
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
                  <span>اعتماد ورد المراجعة</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
