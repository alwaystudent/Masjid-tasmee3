import { SlidersHorizontal, X } from 'lucide-react';

interface SetupRequiredModalProps {
  onOpenSetup: () => void;
  onClose: () => void;
}

export function SetupRequiredModal({
  onOpenSetup,
  onClose,
}: SetupRequiredModalProps) {
  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="setup-required-title"
      aria-describedby="setup-required-desc"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#09382D]/50 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl bg-[#FFFCF7] border border-[#E2D8C3] overflow-hidden">
        <div className="px-5 py-4 sm:px-6 border-b border-[#EAE2D1] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-full bg-[#F3E5C3] border border-[#C9A455]/50 text-[#8F6B29] flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            </span>
            <h2
              id="setup-required-title"
              className="font-amiri text-xl sm:text-2xl font-bold text-[#09382D] truncate"
            >
              اضبط إعداداتك أولاً
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق التنبيه"
            className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#6E7872] hover:text-[#09382D] hover:bg-[#EFE8D8] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 py-5 sm:px-6 space-y-5">
          <p
            id="setup-required-desc"
            className="text-sm text-[#4A5751] leading-relaxed"
          >
            لم تقم بضبط مسارك ومقدار الحفظ اليومي بعد. اختر إعدادات القرآن الكريم أو
            المتون العلمية لتظهر لك مهامك المخصصة عند البدء.
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5 pb-safe">
            <button
              type="button"
              onClick={onOpenSetup}
              className="w-full min-h-[48px] px-5 rounded-xl bg-[#0E4D3E] text-[#FFFCF7] text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#146350] transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>ضبط الإعدادات الآن</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto min-h-[46px] px-5 rounded-xl bg-[#FAF7F0] border border-[#DFD5C0] text-sm font-semibold text-[#4A5751] hover:text-[#09382D] hover:border-[#0E4D3E]/40 transition-colors cursor-pointer whitespace-nowrap"
            >
              لاحقاً
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
