import { useState } from 'react';
import { Check, Eye, EyeOff, RotateCcw, Trash2 } from 'lucide-react';
import {
  MistakeLogEntry,
  SELF_RATING_LABELS,
  toArabicDigits,
} from '../types';

interface MistakeLogPanelProps {
  entries: MistakeLogEntry[];
  onResolve: (id: string) => void;
  onReopen: (id: string) => void;
  onDelete: (id: string) => void;
  onReturnToDashboard: () => void;
}

type LogFilter = 'active' | 'mistake' | 'hesitation' | 'resolved';

export function MistakeLogPanel({
  entries,
  onResolve,
  onReopen,
  onDelete,
  onReturnToDashboard,
}: MistakeLogPanelProps) {
  const [filter, setFilter] = useState<LogFilter>('active');
  const [blurredIds, setBlurredIds] = useState<Record<string, boolean>>({});

  const activeCount = entries.filter((e) => !e.resolved).length;
  const mistakeCount = entries.filter((e) => !e.resolved && e.rating === 'mistake').length;
  const hesitationCount = entries.filter((e) => !e.resolved && e.rating === 'hesitation').length;
  const resolvedCount = entries.filter((e) => e.resolved).length;

  const filtered = entries
    .filter((e) => {
      if (filter === 'active') return !e.resolved;
      if (filter === 'mistake') return !e.resolved && e.rating === 'mistake';
      if (filter === 'hesitation') return !e.resolved && e.rating === 'hesitation';
      return e.resolved;
    })
    .sort((a, b) => {
      if (a.rating === 'mistake' && b.rating !== 'mistake') return -1;
      if (a.rating !== 'mistake' && b.rating === 'mistake') return 1;
      return 0;
    });

  const toggleBlur = (id: string) => {
    setBlurredIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      aria-labelledby="mistake-log-heading"
      className="w-full min-w-0 rounded-xl bg-[#FFFCF7] border border-[#E5DCC9] overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-5 sm:px-7 border-b border-[#EAE2D1] flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#6E7872] mb-1">
            <span className="text-[#8F6B29] font-semibold">أولوية مراجعة الغد</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{toArabicDigits(activeCount)} موضع يحتاج تثبيتاً</span>
          </div>
          <h2
            id="mistake-log-heading"
            className="font-amiri type-card-title font-bold text-[#09382D]"
          >
            سجل الأخطاء والمشتبهات
          </h2>
          <p className="mt-1 text-sm text-[#4A5751] leading-relaxed">
            تُجمع هنا تلقائياً كل آية أو رابط قيّمته بـ «خطأ» أو «تردد بسيط» لتبدأ بها مراجعتك غداً.
          </p>
        </div>

        {/* Filter Segmented Control */}
        <div
          role="tablist"
          aria-label="تصفية سجل الأخطاء والمشتبهات"
          className="grid grid-cols-2 sm:inline-flex items-center p-1 rounded-lg bg-[#EFE8D8] border border-[#E2D8C3] w-full lg:w-auto gap-1 sm:gap-0"
        >
          {(
            [
              ['active', `النشطة (${toArabicDigits(activeCount)})`],
              ['mistake', `خطأ (${toArabicDigits(mistakeCount)})`],
              ['hesitation', `تردد (${toArabicDigits(hesitationCount)})`],
              ['resolved', `مُثبَّتة (${toArabicDigits(resolvedCount)})`],
            ] as Array<[LogFilter, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              onClick={() => setFilter(key)}
              className={`min-h-[42px] sm:min-h-[36px] px-3 py-1.5 rounded-md text-xs font-semibold tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                filter === key
                  ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                  : 'text-[#4A5751] hover:text-[#09382D]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="px-4 py-12 text-center">
          <p className="font-amiri text-xl text-[#09382D]">
            {filter === 'active'
              ? 'لا توجد أخطاء أو مشتبهات بانتظار المراجعة — ثبت الله حفظك.'
              : 'لا توجد عناصر في هذا التصنيف حالياً.'}
          </p>
          <button
            type="button"
            onClick={onReturnToDashboard}
            className="mt-4 w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold hover:bg-[#146350] transition-colors cursor-pointer"
          >
            العودة إلى المهام اليومية
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-[#EAE2D1]">
          {filtered.map((entry) => {
            const isBlurred = Boolean(blurredIds[entry.id]);
            const isMistake = entry.rating === 'mistake';

            return (
              <li
                key={entry.id}
                className="px-4 py-5 sm:px-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 hover:bg-[#FAF7F0] transition-colors min-w-0"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs mb-2">
                    <span
                      className={`font-bold ${
                        entry.resolved
                          ? 'text-[#0E4D3E]'
                          : isMistake
                          ? 'text-[#8A2C2C]'
                          : 'text-[#8F6B29]'
                      }`}
                    >
                      {entry.resolved ? 'تم تثبيتها' : SELF_RATING_LABELS[entry.rating]}
                    </span>
                    <span aria-hidden="true" className="text-[#C3B9A4]">·</span>
                    <span className="font-semibold text-[#09382D]">
                      {entry.surahName} · آية {toArabicDigits(entry.verseNumber)} · ص{' '}
                      {toArabicDigits(entry.pageNumber)}
                    </span>
                    <span aria-hidden="true" className="text-[#C3B9A4]">·</span>
                    <span className="text-[#6E7872]">{entry.sourceLabel}</span>
                    <span aria-hidden="true" className="text-[#C3B9A4]">·</span>
                    <span className="text-[#6E7872]">{entry.createdAtLabel}</span>
                  </div>

                  {entry.nextCueLabel && (
                    <div className="text-xs text-[#8F6B29] mb-1.5">
                      الربط بعد: «... {entry.nextCueLabel}»
                    </div>
                  )}

                  <p
                    onClick={() => toggleBlur(entry.id)}
                    className={`font-amiri type-quran text-[#1C2521] quran-text-reveal cursor-pointer ${
                      isBlurred ? 'blur-[8px] opacity-35 select-none' : ''
                    }`}
                  >
                    {entry.verseText}
                  </p>

                  {entry.note && (
                    <p className="mt-1.5 text-xs text-[#6E7872] leading-relaxed">{entry.note}</p>
                  )}
                </div>

                {/* Actions (Full-width friendly on mobile) */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0 w-full lg:w-auto">
                  <button
                    type="button"
                    onClick={() => toggleBlur(entry.id)}
                    className="flex-1 sm:flex-initial min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#E0D6C2] bg-[#FAF7F0] text-xs font-semibold text-[#4A5751] hover:text-[#09382D] cursor-pointer whitespace-nowrap"
                  >
                    {isBlurred ? (
                      <>
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>إظهار</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>إخفاء للاختبار</span>
                      </>
                    )}
                  </button>

                  {!entry.resolved ? (
                    <button
                      type="button"
                      onClick={() => onResolve(entry.id)}
                      className="flex-1 sm:flex-initial min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-xs font-semibold hover:bg-[#146350] cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>متقن (إغلاق)</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onReopen(entry.id)}
                      className="flex-1 sm:flex-initial min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#C9A455] bg-[#F6EFE0] text-[#6E5019] text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>إعادة للمراجعة</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onDelete(entry.id)}
                    aria-label="حذف من السجل"
                    className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center rounded-lg border border-[#E2D8C3] sm:border-transparent text-[#6E7872] hover:text-[#8A2C2C] hover:bg-[#F8ECEC] transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
