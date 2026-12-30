import { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  X,
} from 'lucide-react';
import {
  MutunFormat,
  MutunLine,
  QuranPageContent,
  toArabicDigits,
} from '../types';

export interface FocusSessionContent {
  slot: 'new' | 'link' | 'review';
  heading: string; // e.g. "الجديد"
  subheading: string; // e.g. "سورة الملك · صفحة ٥٦٢"
  kind: 'quran' | 'mutun';
  quranPage?: QuranPageContent;
  quranLoading?: boolean;
  quranError?: string | null;
  mutunLines?: MutunLine[];
  mutunFormat?: MutunFormat;
  pageStep?: {
    current: number;
    total: number;
    label: string;
    onPrev?: () => void;
    onNext?: () => void;
  };
}

interface FocusRecitationModeProps {
  content: FocusSessionContent;
  initialReps: number;
  onIncrementRep: () => void;
  onComplete: () => void;
  onClose: () => void;
}

export function FocusRecitationMode({
  content,
  initialReps,
  onIncrementRep,
  onComplete,
  onClose,
}: FocusRecitationModeProps) {
  const [hidden, setHidden] = useState(false);
  const [peeked, setPeeked] = useState(false);

  // Reset peek state whenever switching portions or toggling hide
  useEffect(() => {
    setPeeked(false);
  }, [content.subheading, content.quranPage?.pageNumber, hidden]);

  // Escape key exits cleanly
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const isBlurred = hidden && !peeked;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`وضع التسميع: ${content.heading}`}
      className="fixed inset-0 z-50 bg-[#FAF7F0] flex flex-col w-full max-w-[100vw] overflow-hidden"
    >
      {/* Whisper-quiet Top Row */}
      <header className="w-full px-4 sm:px-8 h-16 flex items-center justify-between gap-4 border-b border-[#EAE2D1] bg-[#FAF7F0]/95 shrink-0">
        <button
          type="button"
          onClick={onClose}
          aria-label="العودة للشاشة الرئيسية"
          className="min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-[#4A5751] hover:text-[#09382D] hover:bg-[#EFE8D8] transition-colors cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="text-center min-w-0 flex-1">
          <div className="text-xs font-semibold text-[#8F6B29]">{content.heading}</div>
          <div className="font-amiri text-lg sm:text-xl font-bold text-[#09382D] truncate">
            {content.subheading}
          </div>
        </div>

        {/* Quiet prev/next only when reviewing a multi-page range */}
        <div className="flex items-center gap-1 shrink-0 min-w-[44px] justify-end">
          {content.pageStep && content.pageStep.total > 1 && (
            <>
              <button
                type="button"
                disabled={!content.pageStep.onPrev}
                onClick={content.pageStep.onPrev}
                aria-label="الصفحة السابقة"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#4A5751] hover:bg-[#EFE8D8] disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={!content.pageStep.onNext}
                onClick={content.pageStep.onNext}
                aria-label="الصفحة التالية"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#4A5751] hover:bg-[#EFE8D8] disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </header>

      {/* Pure Distraction-Free Reading Canvas */}
      <main
        className="flex-1 w-full overflow-y-auto px-5 sm:px-10 py-10 sm:py-16 flex flex-col items-center justify-start sm:justify-center"
        onClick={() => {
          if (hidden) setPeeked((p) => !p);
        }}
      >
        <div className="w-full max-w-[52rem] mx-auto my-auto">
          {content.kind === 'quran' ? (
            content.quranLoading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#4A5751]">
                <Loader2 className="w-7 h-7 animate-spin text-[#0E4D3E]" aria-hidden="true" />
                <span className="text-sm font-medium">جارٍ جلب نص الصفحة بالرسم العثماني...</span>
              </div>
            ) : content.quranError ? (
              <div className="py-16 text-center text-sm text-[#8A2C2C] leading-relaxed">
                {content.quranError}
              </div>
            ) : content.quranPage ? (
              <div className="space-y-8 text-center">
                {content.quranPage.bismillahBefore && (
                  <p className="font-amiri text-[clamp(1.6rem,3vw,2.2rem)] text-[#09382D] leading-relaxed">
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                  </p>
                )}

                <p
                  className={`font-amiri text-[clamp(1.7rem,3.6vw,2.55rem)] leading-[2.35] sm:leading-[2.5] text-[#1C2521] quran-text-reveal select-text ${
                    isBlurred ? 'blur-[12px] opacity-25 select-none cursor-pointer' : ''
                  }`}
                >
                  {content.quranPage.verses.map((v) => (
                    <span key={`${v.surahNumber}:${v.number}`}>
                      {v.text}{' '}
                      <span className="text-[#8F6B29] text-[0.72em] mx-1 tabular-nums">
                        ﴿{toArabicDigits(v.number)}﴾
                      </span>{' '}
                    </span>
                  ))}
                </p>

                {hidden && (
                  <p className="text-xs font-medium text-[#6E7872]">
                    {peeked
                      ? 'اضغط على النص لإخفائه مجدداً'
                      : 'اضغط في أي مكان على النص لإظهاره مؤقتاً'}
                  </p>
                )}
              </div>
            ) : null
          ) : (
            <div className="space-y-8">
              {(content.mutunLines ?? []).map((line) =>
                content.mutunFormat === 'poetry' ? (
                  <div
                    key={line.number}
                    className={`grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 md:gap-8 font-amiri text-[clamp(1.55rem,3.2vw,2.25rem)] leading-[2.1] text-[#1C2521] text-center quran-text-reveal ${
                      isBlurred ? 'blur-[12px] opacity-25 select-none cursor-pointer' : ''
                    }`}
                  >
                    <div className="md:text-right">{line.sadr}</div>
                    <div
                      aria-hidden="true"
                      className="hidden md:block text-[#B3893B] text-base"
                    >
                      ❖
                    </div>
                    <div className="md:text-left">{line.ajuz}</div>
                  </div>
                ) : (
                  <p
                    key={line.number}
                    className={`font-amiri text-[clamp(1.5rem,3vw,2.15rem)] leading-[2.25] text-[#1C2521] text-center quran-text-reveal ${
                      isBlurred ? 'blur-[12px] opacity-25 select-none cursor-pointer' : ''
                    }`}
                  >
                    <strong className="text-[#09382D]">{line.sadr}</strong>{' '}
                    {line.ajuz}
                  </p>
                )
              )}

              {hidden && (
                <p className="text-center text-xs font-medium text-[#6E7872]">
                  {peeked
                    ? 'اضغط على النص لإخفائه مجدداً'
                    : 'اضغط على النص لإظهاره مؤقتاً'}
                </p>
              )}
            </div>
          )}
        </div>
      </main>

      {/* ONLY 3 Minimal Bottom Controls */}
      <footer className="w-full border-t border-[#EAE2D1] bg-[#FFFCF7]/98 px-4 sm:px-8 py-4 pb-safe shrink-0">
        <div className="w-full max-w-[36rem] mx-auto grid grid-cols-3 gap-2.5 sm:gap-3.5">
          <button
            type="button"
            onClick={() => setHidden((h) => !h)}
            className={`min-h-[52px] px-2 sm:px-4 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
              hidden
                ? 'bg-[#F3E5C3] border-[#C9A455] text-[#5C4112]'
                : 'bg-[#FAF7F0] border-[#DFD5C0] text-[#09382D] hover:bg-[#EFE8D8]'
            }`}
          >
            {hidden ? (
              <>
                <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>إظهار النص</span>
              </>
            ) : (
              <>
                <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>إخفاء النص</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onIncrementRep}
            className="min-h-[52px] px-2 sm:px-4 rounded-xl border border-[#DFD5C0] bg-[#FAF7F0] text-[#09382D] hover:bg-[#EFE8D8] text-xs sm:text-sm font-bold tabular-nums inline-flex items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <span>تكرار +{toArabicDigits(1)}</span>
            {initialReps > 0 && (
              <span className="text-[#8F6B29]">({toArabicDigits(initialReps)})</span>
            )}
          </button>

          <button
            type="button"
            onClick={onComplete}
            className="min-h-[52px] px-2 sm:px-4 rounded-xl bg-[#0E4D3E] text-[#FFFCF7] hover:bg-[#146350] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>تم الإنجاز</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
