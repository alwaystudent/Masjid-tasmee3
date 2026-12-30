import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Search,
  Upload,
} from 'lucide-react';
import {
  CustomMatnPayload,
  MatnDefinition,
  MutunLevelId,
  toArabicDigits,
} from '../types';
import { MUTUN_LEVELS, resolveMatnContent } from '../data/mutunLibrary';

interface MutunLibraryViewProps {
  library: MatnDefinition[];
  activeMatnId: string;
  memorizedCountByChapter: Record<string, number>;
  customMutunData?: Record<string, CustomMatnPayload>;
  onSelectMatnForStudy: (matnId: string) => void;
  onOpenImportModal: (matn: MatnDefinition) => void;
}

export function MutunLibraryView({
  library,
  activeMatnId,
  memorizedCountByChapter,
  customMutunData,
  onSelectMatnForStudy,
  onOpenImportModal,
}: MutunLibraryViewProps) {
  const [selectedLevel, setSelectedLevel] = useState<'all' | MutunLevelId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedOutlines, setExpandedOutlines] = useState<Record<string, boolean>>({});

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredLevels = useMemo(() => {
    return MUTUN_LEVELS.filter(
      (lvl) => selectedLevel === 'all' || lvl.id === selectedLevel
    )
      .map((lvl) => {
        const items = library.filter((m) => {
          if (m.levelId !== lvl.id) return false;
          if (!normalizedQuery) return true;
          return (
            m.title.toLowerCase().includes(normalizedQuery) ||
            m.fullTitle.toLowerCase().includes(normalizedQuery) ||
            m.author.toLowerCase().includes(normalizedQuery) ||
            m.discipline.toLowerCase().includes(normalizedQuery)
          );
        });
        return { level: lvl, items };
      })
      .filter((group) => group.items.length > 0);
  }, [library, selectedLevel, normalizedQuery]);

  const totalReadyCount = useMemo(
    () =>
      library.filter((m) => resolveMatnContent(m, customMutunData).hasPlayableContent)
        .length,
    [library, customMutunData]
  );

  const toggleOutline = (matnId: string) => {
    setExpandedOutlines((prev) => ({ ...prev, [matnId]: !prev[matnId] }));
  };

  return (
    <div className="space-y-6 w-full min-w-0">
      {/* Search & Level Filter Bar */}
      <div className="rounded-xl bg-[#FFFCF7] border border-[#E5DCC9] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-[#6E7872] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم المتن، المؤلف، أو الفن (مثل: التجويد، العقيدة، النحو، الحديث)..."
              aria-label="البحث في مكتبة المتون"
              className="w-full min-h-[44px] pr-10 pl-4 py-2 rounded-lg border border-[#E0D6C2] bg-[#FAF7F0] text-sm text-[#1C2521] placeholder:text-[#7E8782] focus:outline-none focus:ring-2 focus:ring-[#0E4D3E]/35"
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4A5751] shrink-0 tabular-nums">
            <span>
              إجمالي المتون:{' '}
              <strong className="text-[#09382D]">{toArabicDigits(library.length)}</strong>
            </span>
            <span aria-hidden="true" className="text-[#C9BEA6]">
              ·
            </span>
            <span>
              متون جاهزة للحفظ:{' '}
              <strong className="text-[#0E4D3E]">{toArabicDigits(totalReadyCount)}</strong>
            </span>
          </div>
        </div>

        {/* Fluid Level Tabs */}
        <div
          role="tablist"
          aria-label="تصفية المتون حسب المستوى العلمي"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedLevel === 'all'}
            onClick={() => setSelectedLevel('all')}
            className={`min-h-[40px] sm:min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              selectedLevel === 'all'
                ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                : 'bg-[#FAF7F0] border-[#E0D6C2] text-[#4A5751] hover:border-[#0E4D3E]/50'
            }`}
          >
            جميع المستويات ({toArabicDigits(library.length)})
          </button>
          {MUTUN_LEVELS.map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              role="tab"
              aria-selected={selectedLevel === lvl.id}
              onClick={() => setSelectedLevel(lvl.id)}
              className={`min-h-[40px] sm:min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                selectedLevel === lvl.id
                  ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                  : 'bg-[#FAF7F0] border-[#E0D6C2] text-[#4A5751] hover:border-[#0E4D3E]/50'
              }`}
            >
              {lvl.title}
            </button>
          ))}
        </div>
      </div>

      {/* Levels & Cards */}
      {filteredLevels.length === 0 ? (
        <div className="rounded-xl bg-[#FFFCF7] border border-[#E5DCC9] p-8 text-center space-y-2">
          <p className="font-amiri text-xl font-bold text-[#09382D]">
            لم يتم العثور على متن مطابق للبحث
          </p>
          <p className="text-sm text-[#6E7872]">
            جرّب البحث بكلمة أخرى أو اختر «جميع المستويات».
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredLevels.map(({ level, items }) => (
            <section key={level.id} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 pb-2 border-b border-[#E5DCC9]">
                <div className="min-w-0">
                  <h3 className="font-amiri type-card-title font-bold text-[#09382D]">
                    {level.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#6E7872] mt-0.5 leading-relaxed">
                    {level.subtitle}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#8F6B29] tabular-nums whitespace-nowrap">
                  {toArabicDigits(items.length)} متون
                </span>
              </div>

              <div className="grid-mutun-fluid gap-4 lg:gap-5 w-full">
                {items.map((matn) => {
                  const resolved = resolveMatnContent(matn, customMutunData);
                  const isActive = matn.id === activeMatnId;
                  const memorizedTotal = resolved.chapters.reduce(
                    (sum, ch) =>
                      sum + Math.min(ch.lines.length, memorizedCountByChapter[ch.id] ?? 0),
                    0
                  );
                  const progressPercent = resolved.hasPlayableContent
                    ? Math.round((memorizedTotal / Math.max(1, resolved.totalUnits)) * 100)
                    : 0;
                  const isExpanded = Boolean(expandedOutlines[matn.id]);

                  return (
                    <article
                      key={matn.id}
                      className={`rounded-xl border transition-colors flex flex-col overflow-hidden min-w-0 ${
                        isActive
                          ? 'bg-[#FFFCF7] border-[#0E4D3E]'
                          : 'bg-[#FFFCF7] border-[#E5DCC9] hover:border-[#0E4D3E]/45'
                      }`}
                    >
                      {/* Top Slim Accent Indicator when active */}
                      {isActive && <div className="h-1 w-full bg-[#0E4D3E]" />}

                      <div className="p-4 sm:p-5 flex-1 flex flex-col gap-3 min-w-0">
                        {/* Metadata Line */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium">
                          <span className="text-[#8F6B29] font-semibold">
                            {matn.discipline} · {resolved.format === 'poetry' ? 'نظم' : 'نثر'}
                          </span>
                          <span
                            className={`tabular-nums font-semibold ${
                              resolved.hasPlayableContent
                                ? 'text-[#0E4D3E]'
                                : 'text-[#6E7872]'
                            }`}
                          >
                            {resolved.isCustom
                              ? 'نص مستورد جاهز'
                              : resolved.hasPlayableContent
                              ? 'نص كامل جاهز'
                              : 'فهرس أبواب'}
                          </span>
                        </div>

                        {/* Title & Author */}
                        <div className="min-w-0">
                          <h4 className="font-amiri text-[clamp(1.25rem,2vw,1.5rem)] font-bold text-[#09382D] leading-snug">
                            {matn.title}
                          </h4>
                          <p className="text-xs text-[#6E7872] mt-0.5 truncate">
                            {matn.author}
                          </p>
                        </div>

                        {/* Summary */}
                        <p className="text-xs sm:text-[13px] text-[#4A5751] leading-relaxed">
                          {matn.summary}
                        </p>

                        {/* Chapter & Units Info */}
                        <div className="text-xs text-[#6E7872] flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                          <span>{toArabicDigits(resolved.chapters.length)} أبواب</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {resolved.hasPlayableContent
                              ? `${toArabicDigits(resolved.totalUnits)} ${
                                  resolved.format === 'poetry' ? 'بيت' : 'فقرة'
                                } متوفرة`
                              : `نحو ${toArabicDigits(matn.estimatedUnits)} ${matn.unitLabel}`}
                          </span>
                        </div>

                        {/* Progress bar for playable Mutun */}
                        {resolved.hasPlayableContent && (
                          <div className="space-y-1 pt-1">
                            <div className="h-1.5 w-full rounded-full bg-[#EFE8D8] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#0E4D3E] transition-all duration-300"
                                style={{ width: `${progressPercent}%` }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-[#6E7872] tabular-nums">
                              <span>
                                المحفوظ: {toArabicDigits(memorizedTotal)} /{' '}
                                {toArabicDigits(resolved.totalUnits)}
                              </span>
                              <span>{toArabicDigits(progressPercent)}٪</span>
                            </div>
                          </div>
                        )}

                        {/* Collapsible Outline Preview */}
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => toggleOutline(matn.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E4D3E] hover:underline underline-offset-4 cursor-pointer"
                          >
                            <span>
                              {isExpanded ? 'إخفاء هيكل الأبواب' : 'عرض هيكل الأبواب'}
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>

                          {isExpanded && (
                            <ul className="mt-2.5 divide-y divide-[#EAE2D1] rounded-lg bg-[#FAF7F0] border border-[#E5DCC9] px-3 py-1">
                              {resolved.chapters.map((ch) => (
                                <li
                                  key={ch.id}
                                  className="py-2 text-xs flex items-start justify-between gap-2"
                                >
                                  <div className="min-w-0">
                                    <div className="font-semibold text-[#09382D]">
                                      {toArabicDigits(ch.order)}. {ch.title}
                                    </div>
                                    <div className="text-[11px] text-[#6E7872] mt-0.5 leading-relaxed">
                                      {ch.subtitle}
                                    </div>
                                  </div>
                                  {ch.lines.length > 0 && (
                                    <span className="text-[11px] text-[#8F6B29] tabular-nums shrink-0">
                                      {toArabicDigits(ch.lines.length)}
                                    </span>
                                  )}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="px-4 py-3 sm:px-5 bg-[#FAF7F0] border-t border-[#EAE2D1] flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-auto">
                        {resolved.hasPlayableContent ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onSelectMatnForStudy(matn.id)}
                              className="flex-1 min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-xs font-semibold hover:bg-[#146350] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              {isActive ? (
                                <>
                                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  <span>متابعة الحفظ التراكمي</span>
                                </>
                              ) : (
                                <>
                                  <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                  <span>ابدأ الحفظ التراكمي</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenImportModal(matn)}
                              title="استيراد أو تحديث نص المتن (PDF رسمي)"
                              className="min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#E0D6C2] bg-[#FFFCF7] text-xs font-semibold text-[#4A5751] hover:text-[#09382D] hover:border-[#0E4D3E]/40 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>استيراد</span>
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onOpenImportModal(matn)}
                            className="w-full min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#F3E5C3] border border-[#C9A455] text-[#5C4112] text-xs font-semibold hover:bg-[#EBD8AC] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>استيراد من PDF رسمي</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
