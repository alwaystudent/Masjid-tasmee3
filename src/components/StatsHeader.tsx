import { useState } from 'react';
import { TrackData, toArabicDigits } from '../types';

interface StatsHeaderProps {
  data: TrackData;
  dailyProgressPercent: number;
  completedTracksCount: number;
}

const BANNER_SRC = '/src/assets/images/nabawi_arches_banner_1798614605482.jpg';

export function StatsHeader({
  data,
  dailyProgressPercent,
  completedTracksCount,
}: StatsHeaderProps) {
  const [imageError, setImageError] = useState(false);
  const memorizedRatio = Math.round((data.memorizedCount / data.memorizedTotal) * 100);

  return (
    <section
      aria-label="ملخص المسار والإحصائيات"
      className="w-full min-w-0 rounded-xl overflow-hidden bg-[#FFFCF7] border border-[#E5DCC9]"
    >
      {/* Serene Architectural Banner */}
      <div className="relative w-full min-h-[12rem] sm:min-h-[14.5rem] flex flex-col justify-end overflow-hidden bg-[#0E4D3E]">
        {!imageError ? (
          <img
            src={BANNER_SRC}
            alt="أقواس معمارية مستلهمة من المسجد النبوي الشريف بنور الصباح"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-l from-[#09382D] via-[#0E4D3E] to-[#1A6351]"
          />
        )}

        {/* Measured Contrast Scrim for WCAG AA */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-l from-[#072B22]/92 via-[#0E4D3E]/78 to-[#072B22]/52"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#072B22]/65 to-transparent"
        />

        {/* Banner Content */}
        <div className="relative z-10 w-full px-4 py-6 sm:px-7 sm:py-8 lg:px-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div className="min-w-0 flex-1 max-w-[min(100%,46rem)]">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-[13px] text-[#E6D19A] font-medium mb-2.5">
              <span>منهجية حلقات المسجد النبوي</span>
              <span aria-hidden="true">·</span>
              <span>الثلاثاء ١٨ جمادى الآخرة ١٤٤٨ هـ</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                الهدف اليومي {toArabicDigits(data.dailyTargetMinutes)} دقيقة
              </span>
            </div>

            <h1 className="font-amiri type-hero font-bold text-[#FFFCF7] [text-wrap:balance]">
              {data.heroTitle}
            </h1>
            <p className="mt-2 text-sm sm:text-[15px] text-[#E8EEEB] leading-relaxed">
              {data.heroSubtitle}
            </p>
          </div>

          {/* Today's Overall Progress Readout (Fluid width) */}
          <div className="w-full lg:w-[min(100%,21rem)] shrink-0 bg-[#072B22]/60 backdrop-blur-xs border border-[#D7BE83]/30 rounded-lg p-4">
            <div className="flex items-baseline justify-between gap-3 mb-2">
              <span className="text-xs font-medium text-[#E8EEEB]">تقدّم مهام اليوم</span>
              <span className="text-xl font-bold text-[#F3DFB0] tabular-nums">
                {toArabicDigits(dailyProgressPercent)}٪
              </span>
            </div>
            <div
              className="h-2 w-full rounded-full bg-[#FFFCF7]/20 overflow-hidden"
              role="progressbar"
              aria-valuenow={dailyProgressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="نسبة إنجاز المهام اليومية الثلاث"
            >
              <div
                className="h-full rounded-full bg-[#D7BE83] transition-all duration-300 ease-out"
                style={{ width: `${dailyProgressPercent}%` }}
              />
            </div>
            <div className="mt-2 text-xs text-[#DCE5E1] tabular-nums">
              أُنجز {toArabicDigits(completedTracksCount)} من {toArabicDigits(3)} مسارات يومية
            </div>
          </div>
        </div>
      </div>

      {/* Fluid Adaptive Statistics Grid */}
      <div className="grid-stats-fluid w-full bg-[#FFFCF7] divide-y sm:divide-y-0 divide-[#EAE2D1]">
        {/* Stat 1: Streak */}
        <div className="min-w-0 px-4 py-4 sm:px-6 sm:py-5 border-b lg:border-b-0 sm:border-l border-[#EAE2D1]">
          <div className="text-xs font-medium text-[#6E7872]">سلسلة الاستمرار اليومي</div>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
            <span className="text-[clamp(1.65rem,2.4vw,2rem)] font-bold text-[#09382D] tabular-nums leading-none">
              {toArabicDigits(data.streakDays)}
            </span>
            <span className="text-xs sm:text-sm font-medium text-[#4A5751]">يوماً متتالياً</span>
          </div>
          <div className="mt-1.5 text-xs text-[#6E7872] tabular-nums">
            أطول سلسلة مسجلة: {toArabicDigits(21)} يوماً
          </div>
        </div>

        {/* Stat 2: Total Memorized */}
        <div className="min-w-0 px-4 py-4 sm:px-6 sm:py-5 border-b lg:border-b-0 lg:border-l border-[#EAE2D1]">
          <div className="text-xs font-medium text-[#6E7872]">إجمالي المحفوظ</div>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
            <span className="text-[clamp(1.65rem,2.4vw,2rem)] font-bold text-[#09382D] tabular-nums leading-none">
              {toArabicDigits(data.memorizedCount)}
            </span>
            <span className="text-xs sm:text-sm font-medium text-[#4A5751]">
              {data.memorizedUnit}
            </span>
          </div>
          <div className="mt-1.5 text-xs text-[#6E7872] leading-relaxed break-words">
            {toArabicDigits(memorizedRatio)}٪ من أصل {toArabicDigits(data.memorizedTotal)} ·{' '}
            {data.memorizedContext}
          </div>
        </div>

        {/* Stat 3: Consolidation Score */}
        <div className="min-w-0 px-4 py-4 sm:px-6 sm:py-5 sm:border-l border-[#EAE2D1]">
          <div className="text-xs font-medium text-[#6E7872]">نسبة الإتقان والتثبيت</div>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
            <span className="text-[clamp(1.65rem,2.4vw,2rem)] font-bold text-[#8F6B29] tabular-nums leading-none">
              {toArabicDigits(data.consolidationScore)}٪
            </span>
            <span className="text-xs sm:text-sm font-medium text-[#4A5751]">راسخ ومتقن</span>
          </div>
          <div className="mt-1.5 text-xs text-[#6E7872]">
            مبني على تقييم آخر ١٠ مراجعات
          </div>
        </div>

        {/* Stat 4: Active Cycle */}
        <div className="min-w-0 px-4 py-4 sm:px-6 sm:py-5">
          <div className="text-xs font-medium text-[#6E7872]">حالة الدورة الحالية</div>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
            <span className="text-[clamp(1.15rem,1.6vw,1.375rem)] font-bold text-[#09382D] leading-tight">
              {data.farReview.todayBlockTitle}
            </span>
          </div>
          <div className="mt-2 text-xs text-[#6E7872] leading-relaxed break-words">
            {data.farReview.cycleName}
          </div>
        </div>
      </div>
    </section>
  );
}
