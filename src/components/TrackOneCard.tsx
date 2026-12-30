import { useState } from 'react';
import { Check, Eye, EyeOff, Minus, Plus, RotateCcw } from 'lucide-react';
import {
  NewMemorizationState,
  QUALITY_LABELS,
  QualityRating,
  toArabicDigits,
} from '../types';

interface TrackOneCardProps {
  data: NewMemorizationState;
  progressPercent: number;
  onToggleStep: (stepId: string) => void;
  onChangeReps: (delta: number) => void;
  onResetReps: () => void;
  onSetQuality: (quality: QualityRating) => void;
  onToggleComplete: () => void;
}

export function TrackOneCard({
  data,
  progressPercent,
  onToggleStep,
  onChangeReps,
  onResetReps,
  onSetQuality,
  onToggleComplete,
}: TrackOneCardProps) {
  const [hiddenForRecitation, setHiddenForRecitation] = useState(false);

  return (
    <article
      aria-labelledby="track-1-title"
      className="rounded-xl bg-[#FFFCF7] border border-[#E5DCC9] overflow-hidden"
    >
      {/* Track Header */}
      <div className="px-6 py-5 sm:px-8 border-b border-[#EAE2D1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#6E7872] mb-1">
            <span className="text-[#8F6B29] font-semibold">المهمة اليومية الأولى</span>
            <span aria-hidden="true">·</span>
            <span>{data.completed ? 'مكتمل اليوم' : 'قيد التنفيذ'}</span>
            {data.quality && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#0E4D3E] font-semibold">
                  التقييم: {QUALITY_LABELS[data.quality]}
                </span>
              </>
            )}
          </div>
          <h2
            id="track-1-title"
            className="font-amiri text-2xl sm:text-[26px] font-bold text-[#09382D] leading-snug"
          >
            ٠١. الحفظ الجديد والربط — {data.title}
          </h2>
          <p className="mt-1 text-sm text-[#4A5751]">{data.reference}</p>
        </div>

        {/* Progress Readout & Complete Action */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="text-left">
            <div className="text-xs text-[#6E7872]">إنجاز المهمة</div>
            <div className="text-lg font-bold text-[#09382D] tabular-nums">
              {toArabicDigits(progressPercent)}٪
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleComplete}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E4D3E]/50 ${
              data.completed
                ? 'bg-[#EBF3F0] text-[#09382D] border border-[#0E4D3E]/30 hover:bg-[#DCEAE4]'
                : 'bg-[#0E4D3E] text-[#FFFCF7] hover:bg-[#146350]'
            }`}
          >
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{data.completed ? 'تم الإنجاز' : 'اعتماد الحفظ'}</span>
          </button>
        </div>
      </div>

      {/* Slim Gold/Emerald Progress Bar */}
      <div className="h-1 w-full bg-[#EFE8D8]">
        <div
          className="h-full bg-[#0E4D3E] transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Balanced Split Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 divide-[#EAE2D1]">
        {/* Right Column (7 cols): Authentic Text & Self-Test Recitation Toggle */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:border-l border-[#EAE2D1] flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <span className="text-xs font-semibold text-[#4A5751]">
                نص الحفظ المقرر اليوم
              </span>
              <button
                type="button"
                onClick={() => setHiddenForRecitation((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E4D3E] hover:text-[#146350] underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E4D3E]/40 rounded px-1 py-0.5"
              >
                {hiddenForRecitation ? (
                  <>
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>إظهار النص</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>إخفاء للتسميع غيباً</span>
                  </>
                )}
              </button>
            </div>

            {/* Manuscript Reading Surface */}
            <div className="rounded-lg bg-[#F7F2E6] border border-[#E7DEC9] px-6 py-7 sm:px-8 sm:py-8 text-center">
              <p className="font-amiri text-lg sm:text-xl text-[#8F6B29] mb-4">
                {data.textHeading}
              </p>
              <p
                className={`font-amiri text-[22px] sm:text-[26px] leading-[2.15] text-[#1C2521] quran-text-reveal select-text ${
                  hiddenForRecitation ? 'blur-[9px] opacity-35 select-none' : ''
                }`}
              >
                {data.textBody}
              </p>
              {hiddenForRecitation && (
                <p className="mt-3 text-xs font-medium text-[#4A5751]">
                  النص مخفي لاختبار الحفظ — اضغط «إظهار النص» للمطابقة والتصحيح
                </p>
              )}
              <div className="mt-5 pt-4 border-t border-[#E5DAC2] text-xs text-[#6E7872]">
                {data.textFooter}
              </div>
            </div>
          </div>

          {/* Linking Strip */}
          <div className="pt-4 border-t border-[#EAE2D1]">
            <div className="text-xs font-semibold text-[#8F6B29] mb-1">
              {data.linkReference}
            </div>
            <p className="font-amiri text-lg text-[#4A5751] leading-relaxed">
              {data.linkSnippet}
            </p>
          </div>
        </div>

        {/* Left Column (5 cols): Repetition Counter, Steps Checklist & Quality */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
          {/* Repetition Counter */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="text-xs font-semibold text-[#4A5751]">
                عداد التكرار والتثبيت
              </span>
              <button
                type="button"
                onClick={onResetReps}
                className="inline-flex items-center gap-1 text-xs text-[#6E7872] hover:text-[#09382D] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>تصفير</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5 px-4 rounded-lg bg-[#F5F0E4] border border-[#E5DCC9]">
              <button
                type="button"
                onClick={() => onChangeReps(-1)}
                disabled={data.currentRepetitions <= 0}
                aria-label="إنقاص تكرار واحد"
                className="w-10 h-10 rounded-lg bg-[#FFFCF7] border border-[#DFD5C0] flex items-center justify-center text-[#09382D] hover:bg-[#EFE8D8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>

              <div className="text-center">
                <div className="text-3xl font-bold text-[#09382D] tabular-nums leading-none">
                  {toArabicDigits(data.currentRepetitions)}
                  <span className="text-base font-medium text-[#6E7872] mr-1.5">
                    / {toArabicDigits(data.targetRepetitions)}
                  </span>
                </div>
                <div className="mt-1 text-xs text-[#6E7872]">
                  {data.currentRepetitions >= data.targetRepetitions
                    ? 'اكتمل نصاب التكرار اليوم'
                    : `متبقي ${toArabicDigits(
                        data.targetRepetitions - data.currentRepetitions
                      )} تكراراً`}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onChangeReps(1)}
                aria-label="إضافة تكرار واحد"
                className="w-10 h-10 rounded-lg bg-[#0E4D3E] flex items-center justify-center text-[#FFFCF7] hover:bg-[#146350] active:scale-95 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 3-Step Methodology Checklist */}
          <div>
            <div className="text-xs font-semibold text-[#4A5751] mb-3">
              خطوات الإتقان والربط
            </div>
            <ul className="divide-y divide-[#EAE2D1] border-y border-[#EAE2D1]">
              {data.steps.map((step) => (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() => onToggleStep(step.id)}
                    aria-pressed={step.completed}
                    className="w-full py-3.5 flex items-start gap-3 text-right group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E4D3E]/40 rounded"
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                        step.completed
                          ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                          : 'bg-[#FFFCF7] border-[#C9BEA6] group-hover:border-[#0E4D3E]'
                      }`}
                    >
                      {step.completed && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span
                        className={`block text-sm font-semibold transition-colors ${
                          step.completed ? 'text-[#6E7872] line-through' : 'text-[#1C2521]'
                        }`}
                      >
                        {step.label}
                      </span>
                      <span className="block text-xs text-[#6E7872] mt-0.5 leading-relaxed">
                        {step.detail}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Quality Self-Assessment */}
          <div>
            <div className="text-xs font-semibold text-[#4A5751] mb-2.5">
              تقييم جودة الحفظ بعد التسميع
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['mastered', 'good', 'needs_review'] as QualityRating[]).map((rating) => {
                const isSelected = data.quality === rating;
                return (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => onSetQuality(rating)}
                    aria-pressed={isSelected}
                    className={`py-2 px-2.5 rounded-lg text-xs font-semibold border transition-all whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? rating === 'needs_review'
                          ? 'bg-[#F6EFE0] border-[#B3893B] text-[#7A5920]'
                          : 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                        : 'bg-[#FFFCF7] border-[#E0D6C2] text-[#4A5751] hover:border-[#0E4D3E]/50'
                    }`}
                  >
                    {QUALITY_LABELS[rating]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
