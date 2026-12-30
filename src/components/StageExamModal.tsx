import { useState } from 'react';
import { Award, Check, X } from 'lucide-react';
import { SelfRating, StageExamRecord, toArabicDigits } from '../types';
import { AvailableStageExam } from '../data/nabawiMethodology';

interface StageExamModalProps {
  exam: AvailableStageExam;
  existingRecord?: StageExamRecord;
  onClose: () => void;
  onComplete: (record: StageExamRecord) => void;
}

const RATING_POINTS: Record<SelfRating, number> = {
  mastered: 25,
  hesitation: 18,
  mistake: 8,
};

export function StageExamModal({
  exam,
  existingRecord,
  onClose,
  onComplete,
}: StageExamModalProps) {
  const [ratings, setRatings] = useState<Record<string, SelfRating>>({});

  const answeredCount = Object.keys(ratings).length;
  const allAnswered = answeredCount === exam.questions.length;

  const scorePercent = allAnswered
    ? Math.round(
        (exam.questions.reduce(
          (sum, q) => sum + RATING_POINTS[ratings[q.id] ?? 'mistake'],
          0
        ) /
          (exam.questions.length * 25)) *
          100
      )
    : 0;

  const passed = allAnswered && scorePercent >= 75;

  const handleSubmit = () => {
    if (!allAnswered) return;
    onComplete({
      id: exam.id,
      kind: exam.kind,
      title: exam.title,
      scorePercent,
      passedAtLabel: 'اليوم · معتمد',
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stage-exam-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#09382D]/60 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-2xl max-h-[92dvh] rounded-t-2xl sm:rounded-2xl bg-[#FFFCF7] border border-[#E2D8C3] flex flex-col overflow-hidden">
        <div className="px-4 py-4 sm:px-6 border-b border-[#EAE2D1] bg-[#FAF7F0] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#8F6B29] mb-0.5">
              اختبار إجازة واجتياز المرحلة · {exam.milestoneLabel}
            </div>
            <h2
              id="stage-exam-title"
              className="font-amiri type-card-title font-bold text-[#09382D]"
            >
              {exam.title}
            </h2>
            <p className="text-xs text-[#6E7872] mt-0.5 leading-relaxed">
              {exam.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق اختبار المرحلة"
            className="min-w-[40px] min-h-[40px] rounded-lg border border-[#E2D8C3] bg-[#FFFCF7] flex items-center justify-center text-[#4A5751] hover:text-[#09382D] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 space-y-4">
          {existingRecord && (
            <div className="rounded-xl bg-[#EBF3F0] border border-[#B7D5C8] p-4 flex items-center gap-3">
              <Award className="w-6 h-6 text-[#0E4D3E] shrink-0" aria-hidden="true" />
              <div className="text-xs sm:text-sm text-[#09382D]">
                <strong>تم اجتياز هذه المرحلة مسبقاً</strong> بدرجة{' '}
                <span className="tabular-nums font-bold">
                  {toArabicDigits(existingRecord.scorePercent)}٪
                </span>{' '}
                ({existingRecord.passedAtLabel}). يمكنك إعادة الاختبار للتثبيت.
              </div>
            </div>
          )}

          <p className="text-xs sm:text-sm text-[#4A5751] leading-relaxed">
            قيّم أداءك الذاتي بأمانة في كل محور من محاور الاختبار التالية (درجة الاجتياز: ٧٥٪ فأكثر):
          </p>

          <ul className="space-y-3">
            {exam.questions.map((q, idx) => {
              const chosen = ratings[q.id];
              return (
                <li
                  key={q.id}
                  className="rounded-xl border border-[#E5DCC9] bg-[#FAF7F0] p-4 space-y-3"
                >
                  <div>
                    <div className="text-sm font-bold text-[#09382D] leading-snug">
                      {toArabicDigits(idx + 1)}. {q.prompt}
                    </div>
                    <p className="text-xs text-[#6E7872] mt-1 leading-relaxed">
                      {q.detail}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'mastered', label: 'متقن' },
                        { id: 'hesitation', label: 'تردد بسيط' },
                        { id: 'mistake', label: 'خطأ' },
                      ] as { id: SelfRating; label: string }[]
                    ).map((opt) => {
                      const active = chosen === opt.id;
                      const activeStyles =
                        opt.id === 'mastered'
                          ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                          : opt.id === 'hesitation'
                          ? 'bg-[#F3E5C3] border-[#C9A455] text-[#5C4112]'
                          : 'bg-[#8A2C2C] border-[#8A2C2C] text-[#FFFCF7]';
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setRatings((prev) => ({ ...prev, [q.id]: opt.id }))
                          }
                          aria-pressed={active}
                          className={`min-h-[42px] px-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? activeStyles
                              : 'bg-[#FFFCF7] border-[#DFD5C0] text-[#4A5751] hover:border-[#0E4D3E]/50'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </li>
              );
            })}
          </ul>

          {allAnswered && (
            <div
              className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${
                passed
                  ? 'bg-[#EBF3F0] border-[#B7D5C8] text-[#09382D]'
                  : 'bg-[#FBF6E9] border-[#DFC994] text-[#5C4112]'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-bold">
                {passed ? (
                  <Award className="w-5 h-5 text-[#0E4D3E]" aria-hidden="true" />
                ) : (
                  <Check className="w-5 h-5 text-[#8F6B29]" aria-hidden="true" />
                )}
                <span>
                  {passed
                    ? 'مبارك! اجتزت متطلبات المرحلة بنجاح'
                    : 'ننصح بمزيد من التثبيت قبل الترقية للمرحلة التالية'}
                </span>
              </div>
              <span className="text-lg font-bold tabular-nums">
                {toArabicDigits(scorePercent)}٪
              </span>
            </div>
          )}
        </div>

        <div className="px-4 py-3.5 sm:px-6 bg-[#FAF7F0] border-t border-[#EAE2D1] flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2 shrink-0 pb-safe">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[44px] sm:min-h-[38px] px-4 rounded-lg border border-[#E0D6C2] bg-[#FFFCF7] text-sm font-semibold text-[#4A5751] cursor-pointer"
          >
            إغلاق
          </button>
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmit}
            className="w-full sm:w-auto min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-5 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold hover:bg-[#146350] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
          >
            <Award className="w-4 h-4" aria-hidden="true" />
            <span>{passed ? 'اعتماد شارة اجتياز المرحلة' : 'تسجيل نتيجة الاختبار'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
