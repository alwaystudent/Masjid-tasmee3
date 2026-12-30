import { useState } from 'react';
import { Check, CheckCheck, RotateCcw } from 'lucide-react';
import { CycleOverviewItem, CycleSegment, QUALITY_LABELS, toArabicDigits } from '../types';

interface TrackThreeCardProps {
  title: string;
  description: string;
  cycleName: string;
  todayBlockTitle: string;
  todayBlockRange: string;
  segments: CycleSegment[];
  cycleOverview: CycleOverviewItem[];
  onToggleSegment: (segmentId: string) => void;
  onMarkAllSegments: (completed: boolean) => void;
}

export function TrackThreeCard({
  title,
  description,
  cycleName,
  todayBlockTitle,
  todayBlockRange,
  segments,
  cycleOverview,
  onToggleSegment,
  onMarkAllSegments,
}: TrackThreeCardProps) {
  const [focusedCycleId, setFocusedCycleId] = useState<string>(
    cycleOverview.find((c) => c.status === 'today')?.id ?? cycleOverview[0]?.id ?? ''
  );

  const completedCount = segments.filter((s) => s.completed).length;
  const percent = segments.length ? Math.round((completedCount / segments.length) * 100) : 0;
  const allDone = completedCount === segments.length && segments.length > 0;
  const focusedItem = cycleOverview.find((c) => c.id === focusedCycleId);

  return (
    <article
      aria-labelledby="track-3-title"
      className="rounded-xl bg-[#FFFCF7] border border-[#E5DCC9] overflow-hidden flex flex-col"
    >
      {/* Header */}
      <div className="px-6 py-5 sm:px-7 border-b border-[#EAE2D1]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#6E7872] mb-1">
              <span className="text-[#8F6B29] font-semibold">المهمة اليومية الثالثة</span>
              <span aria-hidden="true">·</span>
              <span>{cycleName}</span>
            </div>
            <h2
              id="track-3-title"
              className="font-amiri text-2xl font-bold text-[#09382D] leading-snug"
            >
              ٠٣. المراجعة البعيدة الدورية
            </h2>
            <p className="mt-1 text-sm text-[#4A5751]">
              مقرر اليوم: <span className="font-semibold text-[#1C2521]">{todayBlockTitle}</span> ·{' '}
              {todayBlockRange}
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
          className="h-full bg-[#0E4D3E] transition-all duration-300 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Body */}
      <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-6">
        <div>
          <p className="text-xs sm:text-[13px] text-[#4A5751] leading-relaxed mb-4">
            {description}.
          </p>

          {/* Today's Sub-Segments Checklist */}
          <div className="text-xs font-semibold text-[#4A5751] mb-2">
            تقسيم ورد {todayBlockTitle}
          </div>
          <ul className="divide-y divide-[#EAE2D1] border-y border-[#EAE2D1]">
            {segments.map((segment) => (
              <li key={segment.id}>
                <button
                  type="button"
                  onClick={() => onToggleSegment(segment.id)}
                  aria-pressed={segment.completed}
                  className="w-full py-3 flex items-center justify-between gap-3 text-right group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E4D3E]/40 rounded"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                        segment.completed
                          ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                          : 'bg-[#FFFCF7] border-[#C9BEA6] group-hover:border-[#0E4D3E]'
                      }`}
                    >
                      {segment.completed && (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </span>
                    <span
                      className={`text-sm font-medium truncate ${
                        segment.completed ? 'text-[#6E7872] line-through' : 'text-[#1C2521]'
                      }`}
                    >
                      {segment.label}
                    </span>
                  </span>
                  <span className="text-xs text-[#6E7872] tabular-nums whitespace-nowrap shrink-0">
                    {segment.range}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {/* Cycle Overview Strip */}
          <div className="mt-5">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-semibold text-[#4A5751]">{title}</span>
              {focusedItem && (
                <span className="text-xs text-[#6E7872]">
                  {focusedItem.title}: {focusedItem.range}
                  {focusedItem.quality ? ` · ${QUALITY_LABELS[focusedItem.quality]}` : ''}
                </span>
              )}
            </div>
            <div
              className={`grid gap-2 ${
                cycleOverview.length === 4
                  ? 'grid-cols-2 sm:grid-cols-4'
                  : 'grid-cols-3 sm:grid-cols-6'
              }`}
              role="group"
              aria-label="خريطة الدورة الحالية"
            >
              {cycleOverview.map((item) => {
                const isToday = item.status === 'today';
                const isDone = item.status === 'done' || (isToday && allDone);
                const isFocused = focusedCycleId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFocusedCycleId(item.id)}
                    className={`py-2 px-2 rounded-lg border text-center transition-colors cursor-pointer ${
                      isDone
                        ? 'bg-[#EBF3F0] border-[#0E4D3E]/30 text-[#09382D]'
                        : isToday
                        ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                        : 'bg-[#FAF7F0] border-[#E2D8C3] text-[#4A5751] hover:border-[#0E4D3E]/40'
                    } ${isFocused ? 'ring-2 ring-[#B3893B]/60 ring-offset-1 ring-offset-[#FFFCF7]' : ''}`}
                  >
                    <div className="text-xs font-bold whitespace-nowrap">{item.title}</div>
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

        {/* Footer Controls */}
        <div className="pt-4 border-t border-[#EAE2D1] flex items-center justify-between gap-3">
          <span className="text-xs text-[#6E7872] tabular-nums">
            أتممت {toArabicDigits(completedCount)} من {toArabicDigits(segments.length)} أقسام اليوم
          </span>
          <button
            type="button"
            onClick={() => onMarkAllSegments(!allDone)}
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
                <span>اعتماد ورد المراجعة</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
