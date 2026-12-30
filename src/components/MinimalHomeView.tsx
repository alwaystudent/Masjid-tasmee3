import { Check, Settings, SlidersHorizontal } from 'lucide-react';
import { BrandMark } from './BrandMark';

export type DailyFocusSlot = 'new' | 'link' | 'review';

export interface DailyFocusCardData {
  id: DailyFocusSlot;
  title: string; // "الجديد" | "الربط" | "المراجعة"
  subtitle: string; // e.g., "سورة الملك · صفحة ٥٦٢"
  detail: string; // short 1-line helper, e.g., "صفحة واحدة أو ٣ أبيات"
  completedToday: boolean;
}

interface MinimalHomeViewProps {
  cards: DailyFocusCardData[];
  toastMessage: string | null;
  onStartCard: (slot: DailyFocusSlot) => void;
  onOpenQuickSetup: () => void;
  onOpenAdvancedSettings: () => void;
  onDismissToast: () => void;
}

export function MinimalHomeView({
  cards,
  toastMessage,
  onStartCard,
  onOpenQuickSetup,
  onOpenAdvancedSettings,
  onDismissToast,
}: MinimalHomeViewProps) {
  const allDone = cards.every((c) => c.completedToday);

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-[#FAF7F0] flex flex-col">
      {/* Whisper-quiet Minimal Header */}
      <header className="w-full px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <BrandMark className="w-7 h-7 shrink-0" />
          <span className="font-amiri text-2xl font-bold leading-none text-[#09382D]">
            المُثبِّت
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenQuickSetup}
            className="min-h-[42px] sm:min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-lg text-xs font-semibold text-[#4A5751] hover:text-[#09382D] hover:bg-[#EFE8D8]/80 transition-colors cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">إعداد سريع</span>
          </button>

          <button
            type="button"
            onClick={onOpenAdvancedSettings}
            aria-label="الإعدادات المتقدمة"
            title="الإعدادات المتقدمة"
            className="min-w-[42px] min-h-[42px] sm:min-w-[38px] sm:min-h-[38px] inline-flex items-center justify-center rounded-lg text-[#6E7872] hover:text-[#09382D] hover:bg-[#EFE8D8]/80 transition-colors cursor-pointer"
          >
            <Settings className="w-5 h-5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Single Calm Central Focus Area */}
      <main className="flex-1 w-full flex flex-col items-center justify-center px-4 sm:px-8 py-8 sm:py-12">
        <div className="w-full max-w-[68rem] space-y-8 sm:space-y-12">
          {/* Calm Title */}
          <div className="text-center space-y-2.5">
            <h1 className="font-amiri text-[clamp(2rem,4.5vw,3.1rem)] font-bold text-[#09382D] leading-tight">
              اليوم في الحلقة
            </h1>
            <p className="text-sm sm:text-base text-[#6E7872] max-w-md mx-auto leading-relaxed">
              {allDone
                ? 'أتممت وردك لهذا اليوم بحمد الله. يمكنك إعادة أي قسم متى شئت.'
                : 'ثلاث مهام هادئة فقط — ابدأ بما تيسّر وركّز على التلاوة.'}
            </p>
          </div>

          {/* Gentle Completion Feedback */}
          {toastMessage && (
            <div
              role="status"
              className="max-w-xl mx-auto rounded-xl bg-[#EBF3F0] border border-[#C9DFD6] px-4 py-3 flex items-center justify-between gap-3 text-sm text-[#09382D]"
            >
              <span className="inline-flex items-center gap-2 font-medium">
                <Check className="w-4 h-4 text-[#0E4D3E] shrink-0" aria-hidden="true" />
                <span>{toastMessage}</span>
              </span>
              <button
                type="button"
                onClick={onDismissToast}
                className="text-xs font-semibold text-[#0E4D3E] underline underline-offset-4 cursor-pointer shrink-0"
              >
                إغلاق
              </button>
            </div>
          )}

          {/* ONLY 3 Simple Cards for Today */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 w-full">
            {cards.map((card) => (
              <article
                key={card.id}
                className={`rounded-2xl border p-6 sm:p-8 flex flex-col justify-between gap-7 text-center transition-colors min-w-0 ${
                  card.completedToday
                    ? 'bg-[#F3F8F5] border-[#BBD6C9]'
                    : 'bg-[#FFFCF7] border-[#E5DCC9]'
                }`}
              >
                <div className="space-y-3 min-w-0">
                  <div className="flex items-center justify-center gap-2">
                    <h2 className="font-amiri text-[clamp(1.75rem,3vw,2.25rem)] font-bold text-[#09382D] leading-none">
                      {card.title}
                    </h2>
                    {card.completedToday && (
                      <span
                        aria-label="مكتمل اليوم"
                        className="w-6 h-6 rounded-full bg-[#0E4D3E] text-[#FFFCF7] flex items-center justify-center shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <p className="font-amiri text-[clamp(1.15rem,1.8vw,1.35rem)] text-[#1C2521] leading-snug">
                    {card.subtitle}
                  </p>

                  <p className="text-xs sm:text-sm text-[#6E7872] leading-relaxed">
                    {card.detail}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onStartCard(card.id)}
                  className={`w-full min-h-[48px] px-6 py-3 rounded-xl text-sm sm:text-base font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    card.completedToday
                      ? 'bg-[#EBF3F0] border border-[#0E4D3E]/30 text-[#09382D] hover:bg-[#DCEBE4]'
                      : 'bg-[#0E4D3E] text-[#FFFCF7] hover:bg-[#146350]'
                  }`}
                >
                  {card.completedToday ? 'مكتمل — إعادة' : 'ابدأ الآن'}
                </button>
              </article>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
