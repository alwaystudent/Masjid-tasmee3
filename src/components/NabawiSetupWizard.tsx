import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Clock,
  Layers,
  Minus,
  Plus,
  ScrollText,
  X,
} from 'lucide-react';
import {
  CirclePeriodId,
  NabawiProgramPath,
  NabawiSetupConfig,
  toArabicDigits,
} from '../types';
import {
  CIRCLE_PERIODS,
  JUZ_NAMES,
  NABAWI_PATHS,
  QURAN_DIRECTIONS,
  calculateMutunPlacement,
  calculateQuranTier,
  getMutunLevelGroupsForWizard,
} from '../data/nabawiMethodology';

interface NabawiSetupWizardProps {
  initialConfig: NabawiSetupConfig;
  onClose: () => void;
  onSave: (config: NabawiSetupConfig) => void;
}

type WizardStep = 1 | 2 | 3;

export function NabawiSetupWizard({
  initialConfig,
  onClose,
  onSave,
}: NabawiSetupWizardProps) {
  const [step, setStep] = useState<WizardStep>(1);
  const [draft, setDraft] = useState<NabawiSetupConfig>(() => ({
    ...initialConfig,
    memorizedJuz: [...initialConfig.memorizedJuz],
    memorizedMatnIds: [...initialConfig.memorizedMatnIds],
    circleTasks: {
      fajr: { ...initialConfig.circleTasks.fajr },
      duha: { ...initialConfig.circleTasks.duha },
      asr: { ...initialConfig.circleTasks.asr },
      maghrib: { ...initialConfig.circleTasks.maghrib },
    },
    passedStageExams: [...initialConfig.passedStageExams],
  }));

  const showQuran = draft.programPath === 'quran' || draft.programPath === 'combined';
  const showMutun = draft.programPath === 'mutun' || draft.programPath === 'combined';

  const quranTier = useMemo(
    () => calculateQuranTier(draft.memorizedJuz.length),
    [draft.memorizedJuz.length]
  );

  const mutunPlacement = useMemo(
    () => calculateMutunPlacement(draft.memorizedMatnIds),
    [draft.memorizedMatnIds]
  );

  const mutunGroups = useMemo(() => getMutunLevelGroupsForWizard(), []);

  const totalDailyMinutes = CIRCLE_PERIODS.reduce(
    (sum, p) => sum + (draft.circleTasks[p.id].enabled ? draft.circleTasks[p.id].minutes : 0),
    0
  );

  const toggleJuz = (juz: number) => {
    setDraft((prev) => {
      const exists = prev.memorizedJuz.includes(juz);
      const next = exists
        ? prev.memorizedJuz.filter((n) => n !== juz)
        : [...prev.memorizedJuz, juz].sort((a, b) => a - b);
      return { ...prev, memorizedJuz: next };
    });
  };

  const setJuzPreset = (list: number[]) => {
    setDraft((prev) => ({ ...prev, memorizedJuz: [...list].sort((a, b) => a - b) }));
  };

  const toggleMatn = (matnId: string) => {
    setDraft((prev) => {
      const exists = prev.memorizedMatnIds.includes(matnId);
      const next = exists
        ? prev.memorizedMatnIds.filter((id) => id !== matnId)
        : [...prev.memorizedMatnIds, matnId];
      return { ...prev, memorizedMatnIds: next };
    });
  };

  const updateCircleMinutes = (periodId: CirclePeriodId, delta: number) => {
    setDraft((prev) => ({
      ...prev,
      circleTasks: {
        ...prev.circleTasks,
        [periodId]: {
          ...prev.circleTasks[periodId],
          minutes: Math.max(10, Math.min(120, prev.circleTasks[periodId].minutes + delta)),
        },
      },
    }));
  };

  const toggleCircleEnabled = (periodId: CirclePeriodId) => {
    setDraft((prev) => ({
      ...prev,
      circleTasks: {
        ...prev.circleTasks,
        [periodId]: {
          ...prev.circleTasks[periodId],
          enabled: !prev.circleTasks[periodId].enabled,
        },
      },
    }));
  };

  const getPathIcon = (id: NabawiProgramPath) => {
    if (id === 'quran') return <BookOpen className="w-5 h-5" aria-hidden="true" />;
    if (id === 'mutun') return <ScrollText className="w-5 h-5" aria-hidden="true" />;
    return <Layers className="w-5 h-5" aria-hidden="true" />;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="nabawi-wizard-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#09382D]/60 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-4xl max-h-[94dvh] rounded-t-2xl sm:rounded-2xl bg-[#FFFCF7] border border-[#E2D8C3] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-4 sm:px-7 border-b border-[#EAE2D1] flex items-start justify-between gap-3 shrink-0 bg-[#FAF7F0]">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#8F6B29] mb-0.5">
              إعداد منهجية حلقات المسجد النبوي
            </div>
            <h2
              id="nabawi-wizard-title"
              className="font-amiri type-card-title font-bold text-[#09382D]"
            >
              {step === 1
                ? '١. اختيار المسار المعتمد'
                : step === 2
                ? '٢. تحديد المحفوظ والمستوى'
                : '٣. توزيع الورد على أوقات الحلقات'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق معالج الإعداد"
            className="min-w-[40px] min-h-[40px] rounded-lg border border-[#E2D8C3] bg-[#FFFCF7] flex items-center justify-center text-[#4A5751] hover:text-[#09382D] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Clean 3-Step Progress Stepper */}
        <div className="px-4 py-3 sm:px-7 border-b border-[#EAE2D1] bg-[#FFFCF7] shrink-0">
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 1 as WizardStep, label: 'المسار المعتمد' },
              { id: 2 as WizardStep, label: 'المحفوظ والمستوى' },
              { id: 3 as WizardStep, label: 'أوقات الحلقات' },
            ].map((s) => {
              const active = step === s.id;
              const done = step > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`flex items-center justify-center gap-2 min-h-[40px] px-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                      : done
                      ? 'bg-[#EBF3F0] border-[#B7D5C8] text-[#09382D]'
                      : 'bg-[#FAF7F0] border-[#E5DCC9] text-[#6E7872]'
                  }`}
                >
                  <span className="tabular-nums font-bold">
                    {done ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : toArabicDigits(s.id)}
                  </span>
                  <span className="hidden sm:inline whitespace-nowrap">{s.label}</span>
                  <span className="sm:hidden text-[11px] leading-tight truncate">{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6 space-y-6">
          {/* STEP 1: Official Nabawi Paths */}
          {step === 1 && (
            <div className="space-y-4">
              <p className="text-sm text-[#4A5751] leading-relaxed">
                اختر المسار الدراسي الموافق لبرامج حلقات المسجد النبوي؛ وسيتكيّف جدولك اليومي ولوحة المهام تلقائياً معه.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {NABAWI_PATHS.map((path) => {
                  const selected = draft.programPath === path.id;
                  return (
                    <button
                      key={path.id}
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, programPath: path.id }))}
                      aria-pressed={selected}
                      className={`text-right rounded-xl p-5 border transition-all flex flex-col gap-3 cursor-pointer min-w-0 ${
                        selected
                          ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                          : 'bg-[#FFFCF7] border-[#E2D8C3] text-[#1C2521] hover:border-[#0E4D3E]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            selected
                              ? 'bg-[#FFFCF7]/15 text-[#F3DFB0]'
                              : 'bg-[#EBF3F0] text-[#0E4D3E]'
                          }`}
                        >
                          {getPathIcon(path.id)}
                        </div>
                        {selected && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F3DFB0]">
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>مُختار</span>
                          </span>
                        )}
                      </div>

                      <h3 className="font-amiri text-[clamp(1.2rem,1.8vw,1.38rem)] font-bold leading-snug">
                        {path.title}
                      </h3>

                      <p
                        className={`text-xs leading-relaxed ${
                          selected ? 'text-[#DCE9E4]' : 'text-[#4A5751]'
                        }`}
                      >
                        {path.description}
                      </p>

                      <ul
                        className={`mt-auto pt-3 border-t space-y-1.5 text-xs ${
                          selected
                            ? 'border-[#FFFCF7]/15 text-[#EDF4F1]'
                            : 'border-[#EAE2D1] text-[#6E7872]'
                        }`}
                      >
                        {path.pillars.map((pillar) => (
                          <li key={pillar} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className={selected ? 'text-[#E6D19A]' : 'text-[#8F6B29]'}
                            >
                              ❖
                            </span>
                            <span className="leading-relaxed">{pillar}</span>
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: Current Memorization & Automatic Level Placement */}
          {step === 2 && (
            <div className="space-y-7">
              {/* QURAN: 30-Juz Visual Grid + Direction + Tier */}
              {showQuran && (
                <section className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 pb-2 border-b border-[#EAE2D1]">
                    <div>
                      <h3 className="font-amiri text-xl font-bold text-[#09382D]">
                        تحديد المحفوظ السابق من القرآن الكريم (٣٠ جزءاً)
                      </h3>
                      <p className="text-xs text-[#6E7872] mt-0.5">
                        اضغط على كل جزء أتممت حفظه ليتم تحديد مرحلتك تلقائياً.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setJuzPreset([26, 27, 28, 29, 30])}
                        className="min-h-[34px] px-2.5 rounded-md border border-[#DFD5C0] bg-[#FAF7F0] text-[11px] font-semibold text-[#4A5751] hover:text-[#09382D] cursor-pointer"
                      >
                        آخر ٥ أجزاء
                      </button>
                      <button
                        type="button"
                        onClick={() => setJuzPreset(Array.from({ length: 15 }, (_, i) => i + 1))}
                        className="min-h-[34px] px-2.5 rounded-md border border-[#DFD5C0] bg-[#FAF7F0] text-[11px] font-semibold text-[#4A5751] hover:text-[#09382D] cursor-pointer"
                      >
                        أول ١٥ جزءاً
                      </button>
                      <button
                        type="button"
                        onClick={() => setJuzPreset(Array.from({ length: 30 }, (_, i) => i + 1))}
                        className="min-h-[34px] px-2.5 rounded-md border border-[#DFD5C0] bg-[#FAF7F0] text-[11px] font-semibold text-[#4A5751] hover:text-[#09382D] cursor-pointer"
                      >
                        الكل (٣٠)
                      </button>
                      <button
                        type="button"
                        onClick={() => setJuzPreset([])}
                        className="min-h-[34px] px-2.5 rounded-md border border-[#DFD5C0] bg-[#FAF7F0] text-[11px] font-semibold text-[#6E7872] hover:text-[#8A2C2C] cursor-pointer"
                      >
                        إلغاء الكل
                      </button>
                    </div>
                  </div>

                  {/* Live Quran Tier Placement Banner */}
                  <div className="rounded-xl bg-[#EBF3F0] border border-[#C9DFD6] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#0E4D3E]">
                        المرحلة المحسوبة تلقائياً ({toArabicDigits(draft.memorizedJuz.length)} / ٣٠ جزءاً)
                      </div>
                      <div className="font-amiri text-xl font-bold text-[#09382D] mt-0.5">
                        المستوى {quranTier.title}{' '}
                        <span className="text-sm font-sans font-medium text-[#4A5751]">
                          ({quranTier.rangeLabel})
                        </span>
                      </div>
                      <p className="text-xs text-[#4A5751] mt-1 leading-relaxed">
                        {quranTier.description}
                      </p>
                    </div>
                    <div className="text-xs font-semibold text-[#09382D] tabular-nums sm:text-left shrink-0 space-y-0.5">
                      <div>المراجعة القريبة: {toArabicDigits(quranTier.nearWindowPages)} صفحة</div>
                      <div className="text-[#8F6B29]">الختمة: {quranTier.dailyFarLabel}</div>
                    </div>
                  </div>

                  {/* Visual 30-Juz Grid */}
                  <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2">
                    {JUZ_NAMES.map((name, idx) => {
                      const juz = idx + 1;
                      const selected = draft.memorizedJuz.includes(juz);
                      return (
                        <button
                          key={juz}
                          type="button"
                          onClick={() => toggleJuz(juz)}
                          aria-pressed={selected}
                          className={`min-h-[54px] rounded-lg border px-2 py-2 text-center transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                              : 'bg-[#FAF7F0] border-[#E0D6C2] text-[#4A5751] hover:border-[#0E4D3E]/50'
                          }`}
                        >
                          <div className="text-xs font-bold tabular-nums">
                            جزء {toArabicDigits(juz)}
                          </div>
                          <div
                            className={`text-[10px] truncate mt-0.5 ${
                              selected ? 'text-[#DCE9E4]' : 'text-[#6E7872]'
                            }`}
                          >
                            {name}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Starting Direction */}
                  <div className="space-y-2 pt-2">
                    <div className="text-xs font-semibold text-[#09382D]">
                      اتجاه الحفظ المعتمد في الحلقة
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {QURAN_DIRECTIONS.map((dir) => {
                        const selected = draft.quranDirection === dir.id;
                        return (
                          <button
                            key={dir.id}
                            type="button"
                            onClick={() =>
                              setDraft((prev) => ({ ...prev, quranDirection: dir.id }))
                            }
                            aria-pressed={selected}
                            className={`min-h-[56px] rounded-lg border p-3.5 text-right transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#F3E5C3] border-[#C9A455] text-[#4A350E]'
                                : 'bg-[#FFFCF7] border-[#E0D6C2] text-[#4A5751] hover:border-[#0E4D3E]/40'
                            }`}
                          >
                            <div className="text-sm font-bold flex items-center justify-between gap-2">
                              <span>{dir.label}</span>
                              {selected && (
                                <Check className="w-4 h-4 text-[#8F6B29] shrink-0" aria-hidden="true" />
                              )}
                            </div>
                            <div className="text-[11px] opacity-85 mt-1">{dir.hint}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </section>
              )}

              {/* MUTUN: Official Curriculum Level Placement Checklist */}
              {showMutun && (
                <section className="space-y-4">
                  <div className="pb-2 border-b border-[#EAE2D1]">
                    <h3 className="font-amiri text-xl font-bold text-[#09382D]">
                      تحديد المتون المحفوظة مسبقاً والتسكين في المستوى النبوي
                    </h3>
                    <p className="text-xs text-[#6E7872] mt-0.5">
                      ضع علامة أمام كل متن أتممت حفظه ليتم تحديد مستواك الرسمي (التمهيدي – الخامس) تلقائياً.
                    </p>
                  </div>

                  {/* Live Mutun Placement Banner */}
                  <div className="rounded-xl bg-[#FBF6E9] border border-[#DFC994] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#8F6B29]">
                        المستوى المعتمد تلقائياً ({toArabicDigits(mutunPlacement.completedCount)} /{' '}
                        {toArabicDigits(mutunPlacement.totalCatalogCount)} متون محفوظة)
                      </div>
                      <div className="font-amiri text-xl font-bold text-[#09382D] mt-0.5">
                        {mutunPlacement.levelTitle}
                      </div>
                      <p className="text-xs text-[#4A5751] mt-1 leading-relaxed">
                        {mutunPlacement.description}
                      </p>
                    </div>
                    <div className="text-xs font-semibold text-[#09382D] sm:text-left shrink-0">
                      <span className="block text-[#6E7872] font-medium">المتن المقترح القادم</span>
                      <span className="font-amiri text-lg font-bold text-[#0E4D3E]">
                        {mutunPlacement.recommendedMatnTitle}
                      </span>
                    </div>
                  </div>

                  {/* Official Levels Checklist */}
                  <div className="space-y-4">
                    {mutunGroups.map((group) => (
                      <div
                        key={group.id}
                        className="rounded-xl bg-[#FAF7F0] border border-[#E5DCC9] p-3.5 sm:p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#09382D]">
                          <span>{group.title}</span>
                          <span className="tabular-nums text-[#8F6B29]">
                            {toArabicDigits(
                              group.items.filter((m) => draft.memorizedMatnIds.includes(m.id)).length
                            )}{' '}
                            / {toArabicDigits(group.items.length)}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                          {group.items.map((matn) => {
                            const checked = draft.memorizedMatnIds.includes(matn.id);
                            return (
                              <button
                                key={matn.id}
                                type="button"
                                onClick={() => toggleMatn(matn.id)}
                                aria-pressed={checked}
                                className={`min-h-[46px] rounded-lg border px-3 py-2 text-right flex items-center gap-2.5 transition-colors cursor-pointer ${
                                  checked
                                    ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                                    : 'bg-[#FFFCF7] border-[#DFD5C0] text-[#1C2521] hover:border-[#0E4D3E]/50'
                                }`}
                              >
                                <span
                                  className={`w-4.5 h-4.5 rounded flex items-center justify-center shrink-0 border ${
                                    checked
                                      ? 'bg-[#D7BE83] border-[#D7BE83] text-[#09382D]'
                                      : 'border-[#C3B9A4] bg-[#FFFCF7]'
                                  }`}
                                >
                                  {checked && <Check className="w-3 h-3" aria-hidden="true" />}
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-xs font-bold truncate">
                                    {matn.title}
                                  </span>
                                  <span
                                    className={`block text-[10px] truncate ${
                                      checked ? 'text-[#DCE9E4]' : 'text-[#6E7872]'
                                    }`}
                                  >
                                    {matn.discipline}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}

          {/* STEP 3: Nabawi Circle Timings & Optional Stage Exam System */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-2 border-b border-[#EAE2D1]">
                <div>
                  <h3 className="font-amiri text-xl font-bold text-[#09382D]">
                    توزيع الورد اليومي على أوقات الحلقات في المسجد النبوي
                  </h3>
                  <p className="text-xs text-[#6E7872] mt-0.5">
                    فعّل الفترات المناسبة ليومك وحدد مدة كل فترة، وستظهر مرتبة في لوحة المتابعة اليومية.
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E4D3E] tabular-nums whitespace-nowrap">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  <span>المجموع اليومي: {toArabicDigits(totalDailyMinutes)} دقيقة</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {CIRCLE_PERIODS.map((period) => {
                  const cfg = draft.circleTasks[period.id];
                  return (
                    <div
                      key={period.id}
                      className={`rounded-xl border p-4 transition-colors space-y-3 ${
                        cfg.enabled
                          ? 'bg-[#FFFCF7] border-[#0E4D3E]/40'
                          : 'bg-[#F5F0E4] border-[#E0D6C2] opacity-75'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#8F6B29]">
                            {period.label} · {period.timeRange}
                          </div>
                          <h4 className="font-amiri text-lg font-bold text-[#09382D] mt-0.5">
                            {period.focusTitle[draft.programPath]}
                          </h4>
                          <p className="text-xs text-[#4A5751] mt-1 leading-relaxed">
                            {period.focusDescription[draft.programPath]}
                          </p>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={cfg.enabled}
                          onClick={() => toggleCircleEnabled(period.id)}
                          className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border cursor-pointer shrink-0 ${
                            cfg.enabled
                              ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                              : 'bg-[#FFFCF7] border-[#C9BEA6] text-[#6E7872]'
                          }`}
                        >
                          {cfg.enabled ? 'مفعّلة' : 'موقوفة'}
                        </button>
                      </div>

                      {cfg.enabled && (
                        <div className="pt-2 border-t border-[#EAE2D1] flex items-center justify-between gap-3">
                          <span className="text-xs text-[#6E7872]">المدة المخصصة يومياً</span>
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              aria-label={`تقليل مدة ${period.label}`}
                              onClick={() => updateCircleMinutes(period.id, -5)}
                              className="w-8 h-8 rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] flex items-center justify-center text-[#4A5751] hover:text-[#09382D] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span className="text-sm font-bold text-[#09382D] tabular-nums min-w-[4rem] text-center">
                              {toArabicDigits(cfg.minutes)} دقيقة
                            </span>
                            <button
                              type="button"
                              aria-label={`زيادة مدة ${period.label}`}
                              onClick={() => updateCircleMinutes(period.id, 5)}
                              className="w-8 h-8 rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] flex items-center justify-center text-[#4A5751] hover:text-[#09382D] cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Optional Stage Exam System Toggle */}
              <div className="rounded-xl bg-[#FBF6E9] border border-[#DFC994] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[#0E4D3E] text-[#F3DFB0] flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-amiri text-lg font-bold text-[#09382D]">
                      نظام الاختبار المرحلي (شارة الإجازة واجتياز المرحلة)
                    </h4>
                    <p className="text-xs text-[#4A5751] mt-1 leading-relaxed">
                      بعد إتمام كل ٥ أجزاء من القرآن الكريم أو إنهاء أي متن علمي، يُفتح لك تلقائياً «اختبار إجازة / اجتياز المرحلة» للتحقق من الرسوخ قبل الانتقال للمستوى التالي.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={draft.stageExamEnabled}
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      stageExamEnabled: !prev.stageExamEnabled,
                    }))
                  }
                  className={`w-full sm:w-auto min-h-[42px] px-4 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    draft.stageExamEnabled
                      ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                      : 'bg-[#FFFCF7] border-[#C9BEA6] text-[#6E7872]'
                  }`}
                >
                  {draft.stageExamEnabled ? 'مفعّل — يُنصح به' : 'غير مفعّل'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-4 py-3.5 sm:px-7 bg-[#FAF7F0] border-t border-[#EAE2D1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 shrink-0 pb-safe">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as WizardStep)}
                className="w-full sm:w-auto min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 rounded-lg border border-[#E0D6C2] bg-[#FFFCF7] text-sm font-semibold text-[#4A5751] hover:text-[#09382D] cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                <span>السابق</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto min-h-[44px] sm:min-h-[40px] px-4 rounded-lg border border-[#E0D6C2] bg-[#FFFCF7] text-sm font-semibold text-[#4A5751] hover:text-[#09382D] cursor-pointer"
              >
                إلغاء
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s + 1) as WizardStep)}
                className="w-full sm:w-auto min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-1.5 px-6 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold hover:bg-[#146350] cursor-pointer"
              >
                <span>التالي</span>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSave({ ...draft, configured: true })}
                className="w-full sm:w-auto min-h-[44px] sm:min-h-[40px] inline-flex items-center justify-center gap-2 px-6 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold hover:bg-[#146350] cursor-pointer"
              >
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>اعتماد الخطة وتطبيقها</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
