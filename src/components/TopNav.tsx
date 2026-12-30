import { BookOpen, Plus, ScrollText } from 'lucide-react';
import { AppMode } from '../types';
import { BrandMark } from './BrandMark';

interface TopNavProps {
  mode: AppMode;
  onModeChange: (mode: AppMode) => void;
  onOpenLogModal: () => void;
}

export function TopNav({ mode, onModeChange, onOpenLogModal }: TopNavProps) {
  return (
    <>
      {/* Desktop & Tablet Fluid Top Navigation Bar (Compact Header on Mobile) */}
      <header className="sticky top-0 z-30 w-full bg-[#FAF7F0]/95 backdrop-blur-md border-b border-[#E5DCC9]">
        <div className="fluid-shell h-14 md:h-[72px] flex items-center justify-between gap-4 md:gap-8">
          {/* Brand Zone */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E4D3E]/40 rounded-md py-1 cursor-pointer min-h-[44px]"
            aria-label="المُثبِّت — العودة إلى الأعلى"
          >
            <BrandMark className="w-7 h-7 md:w-8 md:h-8 shrink-0" />
            <span className="font-amiri text-2xl md:text-[26px] font-bold leading-none text-[#09382D]">
              المُثبِّت
            </span>
          </button>

          {/* Compact Mode Text Label on Mobile */}
          <span className="md:hidden text-xs font-semibold text-[#6E7872] whitespace-nowrap truncate">
            {mode === 'quran' ? 'مسار القرآن الكريم' : 'مسار المتون العلمية'}
          </span>

          {/* Track Mode Switcher (Tablet & Desktop >= 768px) */}
          <nav
            aria-label="التبديل بين مسارات الحفظ"
            className="hidden md:flex items-center p-1 rounded-lg bg-[#EFE8D8] border border-[#E2D8C3] shrink-0"
          >
            <button
              type="button"
              onClick={() => onModeChange('quran')}
              aria-pressed={mode === 'quran'}
              className={`px-5 py-2 rounded-md text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E4D3E]/50 ${
                mode === 'quran'
                  ? 'bg-[#0E4D3E] text-[#FFFCF7] shadow-xs'
                  : 'text-[#4A5751] hover:text-[#09382D]'
              }`}
            >
              مسار القرآن الكريم
            </button>
            <button
              type="button"
              onClick={() => onModeChange('mutun')}
              aria-pressed={mode === 'mutun'}
              className={`px-5 py-2 rounded-md text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E4D3E]/50 ${
                mode === 'mutun'
                  ? 'bg-[#0E4D3E] text-[#FFFCF7] shadow-xs'
                  : 'text-[#4A5751] hover:text-[#09382D]'
              }`}
            >
              مسار المتون العلمية
            </button>
          </nav>

          {/* Primary Action (Tablet & Desktop >= 768px) */}
          <button
            type="button"
            onClick={onOpenLogModal}
            className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold whitespace-nowrap shrink-0 hover:bg-[#146350] active:scale-[0.99] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B3893B] min-h-[44px]"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>تسجيل جلسة</span>
          </button>
        </div>
      </header>

      {/* Clean Fixed Bottom Navigation Bar on Mobile (< 768px) */}
      <nav
        aria-label="التنقل الرئيسي للجوال"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 w-full bg-[#FFFCF7]/98 backdrop-blur-md border-t border-[#DFD5C0] pb-safe"
      >
        <div className="grid grid-cols-3 w-full">
          <button
            type="button"
            onClick={() => {
              onModeChange('quran');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-pressed={mode === 'quran'}
            className={`min-h-[54px] flex flex-col items-center justify-center gap-1 px-2 text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              mode === 'quran'
                ? 'text-[#0E4D3E] bg-[#EBF3F0]/70'
                : 'text-[#6E7872] hover:text-[#09382D]'
            }`}
          >
            <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>القرآن الكريم</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onModeChange('mutun');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-pressed={mode === 'mutun'}
            className={`min-h-[54px] flex flex-col items-center justify-center gap-1 px-2 text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer border-x border-[#EAE2D1] ${
              mode === 'mutun'
                ? 'text-[#0E4D3E] bg-[#EBF3F0]/70'
                : 'text-[#6E7872] hover:text-[#09382D]'
            }`}
          >
            <ScrollText className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>المتون العلمية</span>
          </button>

          <button
            type="button"
            onClick={onOpenLogModal}
            className="min-h-[54px] flex flex-col items-center justify-center gap-1 px-2 text-[11px] font-semibold whitespace-nowrap text-[#0E4D3E] hover:bg-[#F3EDE0] transition-colors cursor-pointer"
          >
            <Plus className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>تسجيل جلسة</span>
          </button>
        </div>
      </nav>
    </>
  );
}
