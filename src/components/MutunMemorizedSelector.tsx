import { useMemo, useState } from 'react';
import { Check, Minus, Plus, Search, X } from 'lucide-react';
import {
  CustomMatnPayload,
  MutunLevelId,
  MutunPriorMemorizedConfig,
  MutunPriorMode,
  toArabicDigits,
} from '../types';
import { MUTUN_LEVELS, MUTUN_LIBRARY, resolveMatnContent } from '../data/mutunLibrary';
import { normalizeArabic } from '../services/quranApi';

interface MutunMemorizedSelectorProps {
  activeMatnId: string;
  customMutunData?: Record<string, CustomMatnPayload>;
  value: MutunPriorMemorizedConfig;
  onChange: (next: MutunPriorMemorizedConfig) => void;
}

const MODE_OPTIONS: { id: MutunPriorMode; label: string }[] = [
  { id: 'by_matn', label: 'باسم المتن' },
  { id: 'by_level', label: 'بالمستوى' },
  { id: 'by_pages', label: 'بالصفحة' },
  { id: 'by_lines', label: 'بالأسطر' },
  { id: 'by_chapters', label: 'بالأبواب' },
];

export function MutunMemorizedSelector({
  activeMatnId,
  customMutunData,
  value,
  onChange,
}: MutunMemorizedSelectorProps) {
  const [matnQuery, setMatnQuery] = useState('');

  const activeMatnDef = useMemo(
    () => MUTUN_LIBRARY.find((m) => m.id === activeMatnId) ?? MUTUN_LIBRARY[3],
    [activeMatnId]
  );
  const activeMatnContent = useMemo(
    () => resolveMatnContent(activeMatnDef, customMutunData),
    [activeMatnDef, customMutunData]
  );

  const isPoetry = activeMatnContent.format === 'poetry';
  const unitsPerPage = isPoetry ? 8 : 4;
  const maxUnits = Math.max(1, activeMatnContent.totalUnits || activeMatnDef.estimatedUnits);
  const maxPages = Math.max(1, Math.ceil(maxUnits / unitsPerPage));

  const filteredMutun = useMemo(() => {
    const q = normalizeArabic(matnQuery.trim());
    if (!q) return MUTUN_LIBRARY;
    return MUTUN_LIBRARY.filter(
      (m) =>
        normalizeArabic(m.title).includes(q) ||
        normalizeArabic(m.author).includes(q) ||
        normalizeArabic(m.levelLabel).includes(q) ||
        normalizeArabic(m.discipline).includes(q)
    );
  }, [matnQuery]);

  const toggleMatn = (id: string) => {
    const exists = value.memorizedMatnIds.includes(id);
    const nextIds = exists
      ? value.memorizedMatnIds.filter((x) => x !== id)
      : [...value.memorizedMatnIds, id];
    onChange({ ...value, memorizedMatnIds: nextIds });
  };

  const toggleLevel = (lvlId: MutunLevelId) => {
    const exists = value.memorizedLevelIds.includes(lvlId);
    const nextLevels = exists
      ? value.memorizedLevelIds.filter((x) => x !== lvlId)
      : [...value.memorizedLevelIds, lvlId];

    // Keep memorizedMatnIds synchronized with toggled levels
    const levelMatnIds = MUTUN_LIBRARY.filter((m) => m.levelId === lvlId).map((m) => m.id);
    const nextMatns = exists
      ? value.memorizedMatnIds.filter((id) => !levelMatnIds.includes(id))
      : Array.from(new Set([...value.memorizedMatnIds, ...levelMatnIds]));

    onChange({
      ...value,
      memorizedLevelIds: nextLevels,
      memorizedMatnIds: nextMatns,
    });
  };

  const toggleChapter = (chapterId: string) => {
    const exists = value.memorizedChapterIds.includes(chapterId);
    const nextIds = exists
      ? value.memorizedChapterIds.filter((x) => x !== chapterId)
      : [...value.memorizedChapterIds, chapterId];
    onChange({ ...value, memorizedChapterIds: nextIds });
  };

  const selectAllChapters = () => {
    const allIds = activeMatnContent.chapters.map((c) => c.id);
    const allSelected =
      allIds.length > 0 && allIds.every((id) => value.memorizedChapterIds.includes(id));
    onChange({ ...value, memorizedChapterIds: allSelected ? [] : allIds });
  };

  return (
    <div className="pt-4 border-t border-[#EAE2D1] space-y-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-xs sm:text-sm font-bold text-[#09382D]">
          تحديد محفوظك السابق في المتون
        </span>
        <span className="text-[11px] text-[#6E7872]">
          اختر الطريقة الأنسب لتسجيل ما سبق حفظه
        </span>
      </div>

      {/* 5 Mode Switcher Tabs */}
      <div
        role="tablist"
        aria-label="طريقة تحديد المحفوظ السابق في المتون"
        className="grid grid-cols-2 sm:grid-cols-5 gap-1 p-1 rounded-xl bg-[#EFE8D8] border border-[#E2D8C3]"
      >
        {MODE_OPTIONS.map((opt) => {
          const active = value.mode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange({ ...value, mode: opt.id })}
              className={`min-h-[38px] px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                  : 'text-[#4A5751] hover:text-[#09382D]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* MODE 1: BY MATN NAME */}
      {value.mode === 'by_matn' && (
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DCC9] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#4A5751]">
              اختر المتون التي أتممت حفظها أو تحفظ أجزاءً منها
            </span>
            <span className="font-bold text-[#0E4D3E] tabular-nums">
              المختار: {toArabicDigits(value.memorizedMatnIds.length)} متن
            </span>
          </div>

          {value.memorizedMatnIds.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {value.memorizedMatnIds.map((id) => {
                const m = MUTUN_LIBRARY.find((x) => x.id === id);
                if (!m) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleMatn(id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0E4D3E] text-[#FFFCF7] text-[11px] font-semibold cursor-pointer"
                  >
                    <span>{m.title}</span>
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          )}

          <div className="relative">
            <Search
              className="w-4 h-4 text-[#6E7872] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={matnQuery}
              onChange={(e) => setMatnQuery(e.target.value)}
              placeholder="ابحث باسم المتن أو المؤلف أو الفن..."
              className="w-full min-h-[40px] pr-9 pl-3 rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] text-xs text-[#1C2521]"
            />
          </div>

          <div className="max-h-48 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-1">
            {filteredMutun.map((m) => {
              const picked = value.memorizedMatnIds.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleMatn(m.id)}
                  aria-pressed={picked}
                  className={`min-h-[42px] px-3 py-2 rounded-lg border text-right flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    picked
                      ? 'bg-[#EBF3F0] border-[#0E4D3E] text-[#09382D]'
                      : 'bg-[#FFFCF7] border-[#E5DCC9] text-[#4A5751] hover:border-[#0E4D3E]/40'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{m.title}</div>
                    <div className="text-[11px] text-[#6E7872] truncate">
                      {m.levelLabel} · {m.discipline}
                    </div>
                  </div>
                  {picked && <Check className="w-4 h-4 text-[#0E4D3E] shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 2: BY LEVEL */}
      {value.mode === 'by_level' && (
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DCC9] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#4A5751]">
              حدّد المستويات العلمية التي أتممت حفظ متونها
            </span>
            <span className="font-bold text-[#0E4D3E] tabular-nums">
              {toArabicDigits(value.memorizedLevelIds.length)} /{' '}
              {toArabicDigits(MUTUN_LEVELS.length)} مستويات
            </span>
          </div>

          <div className="space-y-1.5">
            {MUTUN_LEVELS.map((lvl) => {
              const picked = value.memorizedLevelIds.includes(lvl.id);
              const matnsInLvl = MUTUN_LIBRARY.filter((m) => m.levelId === lvl.id);
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => toggleLevel(lvl.id)}
                  aria-pressed={picked}
                  className={`w-full min-h-[50px] px-3.5 py-2.5 rounded-lg border text-right flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    picked
                      ? 'bg-[#EBF3F0] border-[#0E4D3E] text-[#09382D]'
                      : 'bg-[#FFFCF7] border-[#E5DCC9] text-[#4A5751] hover:border-[#0E4D3E]/40'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-xs sm:text-sm font-bold">{lvl.title}</div>
                    <div className="text-[11px] text-[#6E7872] truncate">
                      {matnsInLvl.map((m) => m.title).join(' · ')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] text-[#6E7872] tabular-nums">
                      {toArabicDigits(matnsInLvl.length)} متون
                    </span>
                    {picked && <Check className="w-4 h-4 text-[#0E4D3E]" aria-hidden="true" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 3: BY PAGES */}
      {value.mode === 'by_pages' && (
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DCC9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs sm:text-sm font-semibold text-[#09382D]">
              وصلت في حفظ «{activeMatnDef.title}» إلى الصفحة
            </div>
            <div className="text-[11px] text-[#6E7872] tabular-nums">
              الإجمالي التقديري: {toArabicDigits(maxPages)} صفحة (نحو{' '}
              {toArabicDigits(unitsPerPage)} {isPoetry ? 'أبيات' : 'فقرات'} لكل صفحة)
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              aria-label="تقليل الصفحات المحفوظة"
              onClick={() =>
                onChange({
                  ...value,
                  memorizedPagesCount: Math.max(0, value.memorizedPagesCount - 1),
                })
              }
              className="w-10 h-10 rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] flex items-center justify-center text-[#09382D] cursor-pointer"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <input
              type="number"
              min={0}
              max={maxPages}
              value={value.memorizedPagesCount}
              onChange={(e) => {
                const val = Math.max(0, Math.min(maxPages, Number(e.target.value) || 0));
                onChange({ ...value, memorizedPagesCount: val });
              }}
              aria-label="عدد الصفحات المحفوظة"
              className="w-16 min-h-[40px] px-2 text-center rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] text-sm font-bold tabular-nums text-[#09382D]"
            />
            <button
              type="button"
              aria-label="زيادة الصفحات المحفوظة"
              onClick={() =>
                onChange({
                  ...value,
                  memorizedPagesCount: Math.min(maxPages, value.memorizedPagesCount + 1),
                })
              }
              className="w-10 h-10 rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] flex items-center justify-center text-[#09382D] cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* MODE 4: BY LINES / VERSES */}
      {value.mode === 'by_lines' && (
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DCC9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs sm:text-sm font-semibold text-[#09382D]">
              عدد {isPoetry ? 'الأبيات / الأسطر' : 'الفقرات / الأسطر'} المحفوظة من «
              {activeMatnDef.title}»
            </div>
            <div className="text-[11px] text-[#6E7872] tabular-nums">
              من أصل {toArabicDigits(maxUnits)} {isPoetry ? 'بيتاً' : 'فقرة / سطراً'}
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              aria-label="تقليل الأسطر المحفوظة"
              onClick={() =>
                onChange({
                  ...value,
                  memorizedLinesCount: Math.max(0, value.memorizedLinesCount - 1),
                })
              }
              className="w-10 h-10 rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] flex items-center justify-center text-[#09382D] cursor-pointer"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <input
              type="number"
              min={0}
              max={maxUnits}
              value={value.memorizedLinesCount}
              onChange={(e) => {
                const val = Math.max(0, Math.min(maxUnits, Number(e.target.value) || 0));
                onChange({ ...value, memorizedLinesCount: val });
              }}
              aria-label="عدد الأسطر المحفوظة"
              className="w-20 min-h-[40px] px-2 text-center rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] text-sm font-bold tabular-nums text-[#09382D]"
            />
            <button
              type="button"
              aria-label="زيادة الأسطر المحفوظة"
              onClick={() =>
                onChange({
                  ...value,
                  memorizedLinesCount: Math.min(maxUnits, value.memorizedLinesCount + 1),
                })
              }
              className="w-10 h-10 rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] flex items-center justify-center text-[#09382D] cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* MODE 5: BY CHAPTERS */}
      {value.mode === 'by_chapters' && (
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DCC9] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#4A5751]">
              حدّد الأبواب المحفوظة سابقاً في «{activeMatnDef.title}»
            </span>
            {activeMatnContent.chapters.length > 0 && (
              <button
                type="button"
                onClick={selectAllChapters}
                className="font-bold text-[#0E4D3E] hover:underline underline-offset-4 cursor-pointer"
              >
                {activeMatnContent.chapters.every((c) =>
                  value.memorizedChapterIds.includes(c.id)
                )
                  ? 'إلغاء تحديد الكل'
                  : 'تحديد جميع الأبواب'}
              </button>
            )}
          </div>

          {activeMatnContent.chapters.length === 0 ? (
            <p className="text-xs text-[#6E7872]">
              لا توجد أبواب مضافة لهذا المتن حالياً.
            </p>
          ) : (
            <div className="max-h-48 overflow-y-auto space-y-1.5 pl-1">
              {activeMatnContent.chapters.map((ch) => {
                const picked = value.memorizedChapterIds.includes(ch.id);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => toggleChapter(ch.id)}
                    aria-pressed={picked}
                    className={`w-full min-h-[42px] px-3 py-2 rounded-lg border text-right flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer ${
                      picked
                        ? 'bg-[#EBF3F0] border-[#0E4D3E] text-[#09382D]'
                        : 'bg-[#FFFCF7] border-[#E5DCC9] text-[#4A5751] hover:border-[#0E4D3E]/40'
                    }`}
                  >
                    <span className="truncate">
                      {toArabicDigits(ch.order)}. {ch.title}
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0 tabular-nums text-[11px] text-[#6E7872]">
                      {ch.lines.length > 0 && (
                        <span>
                          {toArabicDigits(ch.lines.length)}{' '}
                          {isPoetry ? 'أبيات' : 'فقرات'}
                        </span>
                      )}
                      {picked && <Check className="w-3.5 h-3.5 text-[#0E4D3E]" aria-hidden="true" />}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
