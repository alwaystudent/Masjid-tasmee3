import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  WifiOff,
  X,
} from 'lucide-react';
import {
  SurahSummary,
  isPageCached,
  isSurahCached,
  normalizeArabic,
} from '../services/quranApi';
import { toArabicDigits } from '../types';

interface QuranSelectorBarProps {
  surahList: SurahSummary[];
  surahListLoading: boolean;
  surahListError: string | null;
  activeSurahNumber: number | null;
  activePageNumber: number;
  activeSurahName: string;
  surahPageNumbers: number[];
  fromCache: boolean;
  onRetrySurahList: () => void;
  onSelectSurah: (surahNumber: number) => void;
  onSelectPage: (pageNumber: number) => void;
}

export function QuranSelectorBar({
  surahList,
  surahListLoading,
  surahListError,
  activeSurahNumber,
  activePageNumber,
  activeSurahName,
  surahPageNumbers,
  fromCache,
  onRetrySurahList,
  onSelectSurah,
  onSelectPage,
}: QuranSelectorBarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [pageInput, setPageInput] = useState(String(activePageNumber));
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPageInput(String(activePageNumber));
  }, [activePageNumber]);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [dropdownOpen]);

  const filteredSurahs = useMemo(() => {
    const q = normalizeArabic(searchQuery);
    if (!q) return surahList;
    return surahList.filter((s) => {
      const nameNorm = normalizeArabic(s.name);
      const engNorm = s.englishName.toLowerCase();
      return (
        nameNorm.includes(q) ||
        engNorm.includes(q) ||
        String(s.number).includes(q) ||
        toArabicDigits(s.number).includes(searchQuery.trim())
      );
    });
  }, [surahList, searchQuery]);

  const handlePageSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(pageInput.replace(/[^\d]/g, ''), 10);
    if (!Number.isNaN(parsed)) {
      onSelectPage(Math.max(1, Math.min(604, parsed)));
    }
  };

  return (
    <div className="w-full min-w-0 rounded-xl bg-[#FFFCF7] border border-[#E5DCC9] p-4 sm:p-5 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Searchable 114-Surah Selector */}
        <div className="relative flex-1 min-w-0" ref={dropdownRef}>
          <div className="text-xs font-semibold text-[#4A5751] mb-1.5 flex items-center justify-between gap-2">
            <span>اختيار السورة (١١٤ سورة)</span>
            {fromCache && (
              <span className="text-[11px] font-medium text-[#0E4D3E]">
                محفوظة محلياً للعمل بدون إنترنت
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setDropdownOpen((o) => !o)}
            aria-expanded={dropdownOpen}
            aria-haspopup="listbox"
            className="w-full min-h-[46px] px-4 py-2.5 rounded-lg bg-[#FAF7F0] border border-[#DFD5C0] hover:border-[#0E4D3E]/60 flex items-center justify-between gap-3 text-right transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E4D3E]/40"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {surahListLoading ? (
                <Loader2
                  className="w-4 h-4 text-[#0E4D3E] animate-spin shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <Search className="w-4 h-4 text-[#8F6B29] shrink-0" aria-hidden="true" />
              )}
              <span className="font-amiri text-xl font-bold text-[#09382D] truncate">
                {activeSurahNumber
                  ? `${toArabicDigits(activeSurahNumber)}. ${activeSurahName}`
                  : activeSurahName}
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[#4A5751] shrink-0 transition-transform duration-150 ${
                dropdownOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {/* Searchable Dropdown List */}
          {dropdownOpen && (
            <div className="absolute z-40 mt-2 inset-x-0 rounded-xl bg-[#FFFCF7] border border-[#DFD5C0] shadow-xl overflow-hidden">
              {/* Search Box */}
              <div className="p-3 border-b border-[#EAE2D1] bg-[#FAF7F0] flex items-center gap-2">
                <Search className="w-4 h-4 text-[#6E7872] shrink-0" aria-hidden="true" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث باسم السورة أو رقمها (مثال: الملك، الكهف، ٦٧)..."
                  className="w-full min-h-[38px] bg-transparent text-sm text-[#1C2521] placeholder:text-[#8E9690] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="مسح البحث"
                    className="p-1.5 rounded text-[#6E7872] hover:text-[#09382D] cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Error / Loading / List */}
              {surahListLoading ? (
                <div className="py-10 flex flex-col items-center justify-center gap-2 text-xs text-[#4A5751]">
                  <Loader2 className="w-5 h-5 text-[#0E4D3E] animate-spin" aria-hidden="true" />
                  <span>جارٍ تحميل فهرس السور الـ ١١٤...</span>
                </div>
              ) : surahListError && surahList.length === 0 ? (
                <div className="p-6 text-center space-y-3">
                  <WifiOff className="w-6 h-6 text-[#8A2C2C] mx-auto" aria-hidden="true" />
                  <p className="text-xs text-[#4A5751]">{surahListError}</p>
                  <button
                    type="button"
                    onClick={onRetrySurahList}
                    className="min-h-[40px] px-4 py-1.5 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-xs font-semibold cursor-pointer"
                  >
                    إعادة المحاولة
                  </button>
                </div>
              ) : filteredSurahs.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#6E7872]">
                  لا توجد سورة مطابقة للبحث «{searchQuery}»
                </div>
              ) : (
                <ul
                  role="listbox"
                  aria-label="قائمة السور"
                  className="max-h-[min(22rem,55vh)] overflow-y-auto divide-y divide-[#EAE2D1]"
                >
                  {filteredSurahs.map((surah) => {
                    const isActive = activeSurahNumber === surah.number;
                    const cached = isSurahCached(surah.number);
                    return (
                      <li key={surah.number}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onClick={() => {
                            onSelectSurah(surah.number);
                            setDropdownOpen(false);
                            setSearchQuery('');
                          }}
                          className={`w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between gap-3 text-right transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#EBF3F0] text-[#09382D]'
                              : 'hover:bg-[#FAF7F0] text-[#1C2521]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-md text-xs font-bold tabular-nums flex items-center justify-center shrink-0 ${
                                isActive
                                  ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                                  : 'bg-[#F3EDE0] text-[#8F6B29]'
                              }`}
                            >
                              {toArabicDigits(surah.number)}
                            </span>
                            <div className="min-w-0">
                              <div className="font-amiri text-lg font-bold leading-snug truncate">
                                {surah.name}
                              </div>
                              <div className="text-[11px] text-[#6E7872]">
                                {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} ·{' '}
                                {toArabicDigits(surah.numberOfAyahs)} آية
                              </div>
                            </div>
                          </div>
                          {cached && (
                            <span className="text-[11px] font-medium text-[#0E4D3E] whitespace-nowrap shrink-0">
                              محفوظة
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Direct Mushaf Page Picker (1 – 604) */}
        <form
          onSubmit={handlePageSubmit}
          className="w-full lg:w-auto shrink-0"
          aria-label="الانتقال إلى صفحة من المصحف"
        >
          <label
            htmlFor="mushaf-page-input"
            className="text-xs font-semibold text-[#4A5751] mb-1.5 flex items-center justify-between gap-2"
          >
            <span>رقم صفحة المصحف (١ – ٦٠٤)</span>
            {isPageCached(activePageNumber) && (
              <span className="text-[11px] font-medium text-[#0E4D3E]">مخزنة محلياً</span>
            )}
          </label>
          <div className="flex items-center gap-2 w-full">
            <button
              type="button"
              disabled={activePageNumber <= 1}
              onClick={() => onSelectPage(activePageNumber - 1)}
              aria-label="الصفحة السابقة"
              className="min-h-[46px] min-w-[44px] rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] flex items-center justify-center text-[#09382D] hover:bg-[#EFE8D8] disabled:opacity-40 cursor-pointer shrink-0"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <input
              id="mushaf-page-input"
              type="number"
              min={1}
              max={604}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              className="w-20 flex-1 lg:flex-initial min-h-[46px] px-3 py-2 rounded-lg bg-[#FAF7F0] border border-[#DFD5C0] text-center text-sm font-bold text-[#09382D] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0E4D3E]/40"
            />

            <button
              type="button"
              disabled={activePageNumber >= 604}
              onClick={() => onSelectPage(activePageNumber + 1)}
              aria-label="الصفحة التالية"
              className="min-h-[46px] min-w-[44px] rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] flex items-center justify-center text-[#09382D] hover:bg-[#EFE8D8] disabled:opacity-40 cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="submit"
              className="min-h-[46px] px-4 py-2 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-xs sm:text-sm font-semibold whitespace-nowrap hover:bg-[#146350] cursor-pointer shrink-0"
            >
              انتقال
            </button>
          </div>
        </form>
      </div>

      {/* Multi-page tabs inside the currently selected Surah */}
      {surahPageNumbers.length > 1 && (
        <div className="pt-3 border-t border-[#EAE2D1] flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#6E7872] ml-1 whitespace-nowrap">
            صفحات السورة ({toArabicDigits(surahPageNumbers.length)}):
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {surahPageNumbers.slice(0, 12).map((pNum) => (
              <button
                key={pNum}
                type="button"
                onClick={() => onSelectPage(pNum)}
                aria-pressed={activePageNumber === pNum}
                className={`min-h-[36px] px-2.5 py-1 rounded-md text-xs font-semibold tabular-nums border transition-colors cursor-pointer ${
                  activePageNumber === pNum
                    ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                    : 'bg-[#FAF7F0] border-[#DFD5C0] text-[#4A5751] hover:border-[#0E4D3E]/50'
                }`}
              >
                ص {toArabicDigits(pNum)}
              </button>
            ))}
            {surahPageNumbers.length > 12 && (
              <span className="text-xs text-[#6E7872] px-1">
                ... استخدم أسهم رقم الصفحة للتنقل حتى ص{' '}
                {toArabicDigits(surahPageNumbers[surahPageNumbers.length - 1])}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
