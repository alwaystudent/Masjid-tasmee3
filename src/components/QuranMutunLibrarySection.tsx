import { useMemo, useState } from 'react';
import { BookOpen, RefreshCw, ScrollText, Search } from 'lucide-react';
import { CustomMatnPayload, MatnDefinition, toArabicDigits } from '../types';
import { SurahSummary, normalizeArabic } from '../services/quranApi';
import { MutunLibraryView } from './MutunLibraryView';

interface QuranMutunLibrarySectionProps {
  id?: string;
  defaultTab?: 'quran' | 'mutun';
  surahList: SurahSummary[];
  surahListLoading: boolean;
  surahListError: string | null;
  activeSurahNumber: number | null;
  onRetrySurahList: () => void;
  onOpenSurah: (surahNumber: number) => void;
  mutunLibrary: MatnDefinition[];
  activeMatnId: string;
  memorizedCountByChapter: Record<string, number>;
  customMutunData?: Record<string, CustomMatnPayload>;
  onSelectMatnForStudy: (matnId: string) => void;
  onOpenImportModal: (matn: MatnDefinition) => void;
}

export function QuranMutunLibrarySection({
  id = 'library-section',
  defaultTab = 'quran',
  surahList,
  surahListLoading,
  surahListError,
  activeSurahNumber,
  onRetrySurahList,
  onOpenSurah,
  mutunLibrary,
  activeMatnId,
  memorizedCountByChapter,
  customMutunData,
  onSelectMatnForStudy,
  onOpenImportModal,
}: QuranMutunLibrarySectionProps) {
  const [tab, setTab] = useState<'quran' | 'mutun'>(defaultTab);
  const [query, setQuery] = useState('');
  const [revFilter, setRevFilter] = useState<'all' | 'Meccan' | 'Medinan'>('all');

  const filteredSurahs = useMemo(() => {
    const q = normalizeArabic(query.trim());
    return surahList.filter((s) => {
      if (revFilter !== 'all' && s.revelationType !== revFilter) return false;
      if (!q) return true;
      return (
        normalizeArabic(s.name).includes(q) ||
        s.englishName.toLowerCase().includes(query.trim().toLowerCase()) ||
        String(s.number).includes(query.trim())
      );
    });
  }, [surahList, query, revFilter]);

  return (
    <section
      id={id}
      aria-labelledby="library-section-heading"
      className="pt-8 sm:pt-10 border-t border-[#E2D8C3] space-y-6 scroll-mt-20"
    >
      {/* Section Header & Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1">
          <h2
            id="library-section-heading"
            className="font-amiri text-[clamp(1.6rem,3vw,2.15rem)] font-bold text-[#09382D]"
          >
            مكتبة السور والمتون
          </h2>
          <p className="text-sm text-[#4A5751]">
            تصفح جميع سور القرآن الكريم (١١٤ سورة) ومكتبة متون المسجد النبوي المصنّفة في أي وقت.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="التبديل بين مكتبة السور ومكتبة المتون"
          className="grid grid-cols-2 sm:inline-flex p-1 rounded-xl bg-[#EFE8D8] border border-[#E2D8C3] w-full sm:w-auto shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'quran'}
            onClick={() => setTab('quran')}
            className={`min-h-[42px] px-4 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'quran'
                ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                : 'text-[#4A5751] hover:text-[#09382D]'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>السور ({toArabicDigits(surahList.length || 114)})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={tab === 'mutun'}
            onClick={() => setTab('mutun')}
            className={`min-h-[42px] px-4 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'mutun'
                ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                : 'text-[#4A5751] hover:text-[#09382D]'
            }`}
          >
            <ScrollText className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>المتون العلمية</span>
          </button>
        </div>
      </div>

      {tab === 'quran' ? (
        <div className="space-y-5">
          {/* Search & Revelation Filter */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 text-[#6E7872] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث باسم السورة أو رقمها (مثال: الملك، ٦٧)..."
                className="w-full min-h-[44px] pr-10 pl-4 rounded-xl border border-[#DFD5C0] bg-[#FFFCF7] text-sm text-[#1C2521] placeholder:text-[#848C86] focus:outline-none focus:ring-2 focus:ring-[#0E4D3E]/30"
              />
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#EFE8D8] border border-[#E2D8C3] shrink-0 self-start sm:self-auto">
              {(
                [
                  { id: 'all', label: 'الكل' },
                  { id: 'Meccan', label: 'مكية' },
                  { id: 'Medinan', label: 'مدنية' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setRevFilter(f.id)}
                  className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    revFilter === f.id
                      ? 'bg-[#FFFCF7] text-[#09382D] border border-[#DFD5C0]'
                      : 'text-[#4A5751] hover:text-[#09382D]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {surahListLoading && surahList.length === 0 ? (
            <div className="rounded-2xl bg-[#FFFCF7] border border-[#E2D8C3] p-10 text-center text-sm text-[#6E7872]">
              جارٍ تحميل فهرس السور الكريمة...
            </div>
          ) : surahListError && surahList.length === 0 ? (
            <div className="rounded-2xl bg-[#FFFCF7] border border-[#E2D8C3] p-8 text-center space-y-3">
              <p className="text-sm text-[#7A2424]">{surahListError}</p>
              <button
                type="button"
                onClick={onRetrySurahList}
                className="min-h-[42px] px-5 rounded-xl bg-[#0E4D3E] text-[#FFFCF7] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>إعادة المحاولة</span>
              </button>
            </div>
          ) : filteredSurahs.length === 0 ? (
            <div className="rounded-2xl bg-[#FFFCF7] border border-[#E2D8C3] p-8 text-center text-sm text-[#6E7872]">
              لا توجد سورة مطابقة لعبارة البحث «{query}».
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {filteredSurahs.map((s) => {
                const isActive = s.number === activeSurahNumber;
                return (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => onOpenSurah(s.number)}
                    className={`rounded-xl border p-4 text-right flex items-center justify-between gap-3 transition-colors cursor-pointer min-w-0 ${
                      isActive
                        ? 'bg-[#EBF3F0] border-[#0E4D3E]'
                        : 'bg-[#FFFCF7] border-[#E5DCC9] hover:border-[#0E4D3E]/45'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                          isActive
                            ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                            : 'bg-[#EFE8D8] text-[#09382D]'
                        }`}
                      >
                        {toArabicDigits(s.number)}
                      </span>
                      <div className="min-w-0">
                        <div className="font-amiri text-lg font-bold text-[#09382D] truncate">
                          {s.name}
                        </div>
                        <div className="text-xs text-[#6E7872] flex items-center gap-1.5 tabular-nums">
                          <span>{toArabicDigits(s.numberOfAyahs)} آية</span>
                          <span aria-hidden="true">·</span>
                          <span>{s.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <MutunLibraryView
          library={mutunLibrary}
          activeMatnId={activeMatnId}
          memorizedCountByChapter={memorizedCountByChapter}
          customMutunData={customMutunData}
          onSelectMatnForStudy={onSelectMatnForStudy}
          onOpenImportModal={onOpenImportModal}
        />
      )}
    </section>
  );
}
