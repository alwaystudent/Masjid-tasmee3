import {
  AlertTriangle,
  Award,
  BookOpen,
  Download,
  LayoutDashboard,
  Library,
  RotateCcw,
  SlidersHorizontal,
  Upload,
  X,
} from 'lucide-react';
import { toArabicDigits } from '../types';

interface AdvancedSettingsDrawerProps {
  windowSize: number;
  cycleDays: number;
  mistakeCount: number;
  onChangeWindowSize: (size: number) => void;
  onChangeCycleDays: (days: number) => void;
  onOpenFullWizard: () => void;
  onOpenMutunLibrary: () => void;
  onOpenImportMatn: () => void;
  onOpenMistakeLog: () => void;
  onOpenStageExam: () => void;
  onOpenFullDashboard: () => void;
  onExportBackup: () => void;
  onResetAll: () => void;
  onClose: () => void;
}

export function AdvancedSettingsDrawer({
  windowSize,
  cycleDays,
  mistakeCount,
  onChangeWindowSize,
  onChangeCycleDays,
  onOpenFullWizard,
  onOpenMutunLibrary,
  onOpenImportMatn,
  onOpenMistakeLog,
  onOpenStageExam,
  onOpenFullDashboard,
  onExportBackup,
  onResetAll,
  onClose,
}: AdvancedSettingsDrawerProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="advanced-settings-title"
      className="fixed inset-0 z-50 flex justify-start bg-[#09382D]/45 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md h-full bg-[#FFFCF7] border-l border-[#E2D8C3] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EAE2D1] bg-[#FAF7F0] flex items-center justify-between gap-3 shrink-0">
          <h2
            id="advanced-settings-title"
            className="font-amiri text-2xl font-bold text-[#09382D]"
          >
            الإعدادات المتقدمة
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الإعدادات المتقدمة"
            className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#6E7872] hover:text-[#09382D] hover:bg-[#EFE8D8] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* Silent Scheduling Parameters */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold text-[#8F6B29]">
              جدولة المراجعة التلقائية (تعمل في الخلفية)
            </h3>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#4A5751]">
                <span>حجم نافذة الربط (آخر الصفحات)</span>
                <span className="font-bold text-[#09382D] tabular-nums">
                  {toArabicDigits(windowSize)} صفحات
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[10, 15, 20].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => onChangeWindowSize(size)}
                    className={`min-h-[40px] rounded-lg border text-xs font-bold tabular-nums cursor-pointer ${
                      windowSize === size
                        ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                        : 'bg-[#FAF7F0] border-[#DFD5C0] text-[#4A5751]'
                    }`}
                  >
                    {toArabicDigits(size)} صفحة
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#4A5751]">
                <span>طول دورة المراجعة البعيدة</span>
                <span className="font-bold text-[#09382D] tabular-nums">
                  {toArabicDigits(cycleDays)} يوماً
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[7, 14, 30].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => onChangeCycleDays(days)}
                    className={`min-h-[40px] rounded-lg border text-xs font-bold tabular-nums cursor-pointer ${
                      cycleDays === days
                        ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                        : 'bg-[#FAF7F0] border-[#DFD5C0] text-[#4A5751]'
                    }`}
                  >
                    {toArabicDigits(days)} يوماً
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Tools & Content Management */}
          <section className="space-y-2 pt-4 border-t border-[#EAE2D1]">
            <h3 className="text-xs font-bold text-[#8F6B29] mb-3">
              المكتبة والأدوات المتقدمة
            </h3>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullWizard();
              }}
              className="w-full min-h-[48px] px-4 rounded-xl border border-[#E5DCC9] bg-[#FAF7F0] hover:bg-[#EFE8D8] flex items-center gap-3 text-sm font-semibold text-[#09382D] cursor-pointer text-right"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#8F6B29] shrink-0" aria-hidden="true" />
              <span>تحديد الأجزاء الـ ٣٠ وأوقات الحلقات</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenMutunLibrary();
              }}
              className="w-full min-h-[48px] px-4 rounded-xl border border-[#E5DCC9] bg-[#FAF7F0] hover:bg-[#EFE8D8] flex items-center gap-3 text-sm font-semibold text-[#09382D] cursor-pointer text-right"
            >
              <Library className="w-4 h-4 text-[#8F6B29] shrink-0" aria-hidden="true" />
              <span>مكتبة المتون العلمية (١٧ متناً)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenImportMatn();
              }}
              className="w-full min-h-[48px] px-4 rounded-xl border border-[#E5DCC9] bg-[#FAF7F0] hover:bg-[#EFE8D8] flex items-center gap-3 text-sm font-semibold text-[#09382D] cursor-pointer text-right"
            >
              <Upload className="w-4 h-4 text-[#8F6B29] shrink-0" aria-hidden="true" />
              <span>استيراد متن من ملف PDF رسمي (أو نص / JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenMistakeLog();
              }}
              className="w-full min-h-[48px] px-4 rounded-xl border border-[#E5DCC9] bg-[#FAF7F0] hover:bg-[#EFE8D8] flex items-center justify-between gap-3 text-sm font-semibold text-[#09382D] cursor-pointer text-right"
            >
              <span className="inline-flex items-center gap-3">
                <AlertTriangle className="w-4 h-4 text-[#8A2C2C] shrink-0" aria-hidden="true" />
                <span>سجل الأخطاء والمشتبهات</span>
              </span>
              {mistakeCount > 0 && (
                <span className="text-xs font-bold text-[#8A2C2C] tabular-nums">
                  {toArabicDigits(mistakeCount)}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenStageExam();
              }}
              className="w-full min-h-[48px] px-4 rounded-xl border border-[#E5DCC9] bg-[#FAF7F0] hover:bg-[#EFE8D8] flex items-center gap-3 text-sm font-semibold text-[#09382D] cursor-pointer text-right"
            >
              <Award className="w-4 h-4 text-[#8F6B29] shrink-0" aria-hidden="true" />
              <span>اختبار اجتياز المرحلة</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenFullDashboard();
              }}
              className="w-full min-h-[48px] px-4 rounded-xl border border-[#E5DCC9] bg-[#FAF7F0] hover:bg-[#EFE8D8] flex items-center gap-3 text-sm font-semibold text-[#09382D] cursor-pointer text-right"
            >
              <LayoutDashboard className="w-4 h-4 text-[#0E4D3E] shrink-0" aria-hidden="true" />
              <span>عرض اللوحة التفصيلية الكاملة</span>
            </button>
          </section>

          {/* Backup & Reset */}
          <section className="space-y-2 pt-4 border-t border-[#EAE2D1]">
            <button
              type="button"
              onClick={onExportBackup}
              className="w-full min-h-[44px] px-4 rounded-xl border border-[#E5DCC9] bg-[#FFFCF7] hover:bg-[#EFE8D8] flex items-center gap-3 text-xs font-semibold text-[#4A5751] cursor-pointer text-right"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>تصدير نسخة احتياطية (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onResetAll();
                onClose();
              }}
              className="w-full min-h-[44px] px-4 rounded-xl border border-[#E5DCC9] bg-[#FFFCF7] hover:bg-[#F8ECEC] flex items-center gap-3 text-xs font-semibold text-[#8A2C2C] cursor-pointer text-right"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>استعادة البيانات الافتراضية</span>
            </button>
          </section>
        </div>

        <div className="px-5 py-3.5 border-t border-[#EAE2D1] bg-[#FAF7F0] flex items-center gap-2 text-[11px] text-[#6E7872] pb-safe">
          <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>تُحفظ بياناتك تلقائياً على هذا الجهاز</span>
        </div>
      </div>
    </div>
  );
}
