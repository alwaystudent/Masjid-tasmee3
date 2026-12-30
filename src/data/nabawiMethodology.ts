import {
  CirclePeriodId,
  MutunPlacedLevelId,
  NabawiProgramPath,
  NabawiSetupConfig,
  QuranDirection,
  QuranTierId,
  toArabicDigits,
} from '../types';
import { MUTUN_LIBRARY } from './mutunLibrary';

export interface NabawiPathMeta {
  id: NabawiProgramPath;
  title: string;
  shortTitle: string;
  description: string;
  pillars: string[];
}

export const NABAWI_PATHS: NabawiPathMeta[] = [
  {
    id: 'quran',
    title: 'حلقة القرآن الكريم (حفظ وتثبيت)',
    shortTitle: 'حلقة القرآن الكريم',
    description:
      'منهج الأركان الثلاثة المعتمد في حلقات المسجد النبوي للجمع بين التقدم في الحفظ وصيانة القديم.',
    pillars: [
      'الدرس الجديد (مقدار محدد يومياً مع التلقين)',
      'الربط والمراجعة القريبة (آخر ١٠–٢٠ صفحة دوّارة)',
      'المراجعة البعيدة والختمة الدورية (حزب إلى جزأين يومياً)',
    ],
  },
  {
    id: 'mutun',
    title: 'حلقة المتون العلمية',
    shortTitle: 'حلقة المتون العلمية',
    description:
      'المنهج الرسمي للمستويات الخمسة (من التمهيدي إلى الخامس) مع التجميع التراكمي والاختبار الشامل في ختام كل متن.',
    pillars: [
      'تدرّج منهجي من التمهيدي إلى المستوى الخامس',
      'تجميع يومي تراكمي للباب الواحد مع تكرار ٥ مرات',
      'اختبار تمكين شامل عند إتمام كل باب أو متن',
    ],
  },
  {
    id: 'combined',
    title: 'المسار الجامع (القرآن + المتون)',
    shortTitle: 'المسار الجامع',
    description:
      'خطة يومية متوازنة تجمع بين ورد حلقة القرآن الكريم وورد حلقة المتون العلمية في أوقات الحلقات المعتادة.',
    pillars: [
      'ورد القرآن الجديد والختمة الدورية',
      'دفعة يومية تراكمية من المتن المقرر لمستواك',
      'توزيع منضبط على الفترات الأربع دون تعارض',
    ],
  },
];

export interface CirclePeriodMeta {
  id: CirclePeriodId;
  label: string;
  timeRange: string;
  focusTitle: Record<NabawiProgramPath, string>;
  focusDescription: Record<NabawiProgramPath, string>;
  defaultMinutes: number;
}

export const CIRCLE_PERIODS: CirclePeriodMeta[] = [
  {
    id: 'fajr',
    label: 'فترة الفجر',
    timeRange: 'بعد صلاة الفجر',
    focusTitle: {
      quran: 'الحفظ الجديد والتلقين',
      mutun: 'استماع وحفظ الدفعة الجديدة',
      combined: 'الحفظ الجديد والتلقين (قرآن + متن)',
    },
    focusDescription: {
      quran: 'الاستماع المتكرر وتلقين الصفحة الجديدة مع الإخفاء التدريجي.',
      mutun: 'قراءة ٣ أبيات أو فقرات جديدة واستماعها بتركيز حتى تنضبط.',
      combined: 'صفحة القرآن الجديدة + ٣ أبيات أو فقرات من المتن المقرر.',
    },
    defaultMinutes: 35,
  },
  {
    id: 'duha',
    label: 'فترة الضحى / الظهر',
    timeRange: 'الضحى أو بعد الظهر',
    focusTitle: {
      quran: 'تثبيت الجديد وربط الآيات',
      mutun: 'التجميع التراكمي وتكرار الكتلة',
      combined: 'تثبيت الجديد وربط الآيات / الأبيات',
    },
    focusDescription: {
      quran: 'اجتياز اختبار ربط الآيات وتكرار الصفحة الجديدة ٥ مرات.',
      mutun: 'دمج الجديد مع سابق الباب وتكرار الكتلة الموحدة ٥ مرات.',
      combined: 'اختبار ربط الآيات مع تكرار الكتلة التراكمية للمتن.',
    },
    defaultMinutes: 25,
  },
  {
    id: 'asr',
    label: 'فترة العصر',
    timeRange: 'بعد صلاة العصر',
    focusTitle: {
      quran: 'المراجعة القريبة التراكمية',
      mutun: 'اختبارات التمكين وسرد الباب',
      combined: 'المراجعة القريبة التراكمية والتمكين',
    },
    focusDescription: {
      quran: 'تسميع نافذة آخر ١٠–٢٠ صفحة محفوظة ورصد المشتبهات.',
      mutun: 'إكمال الشطر / استذكار الفقرات وترتيب الأبيات لضبط التسلسل.',
      combined: 'مراجعة آخر ١٠ صفحات دوّارة مع اختبار تمكين سريع للمتن.',
    },
    defaultMinutes: 30,
  },
  {
    id: 'maghrib',
    label: 'فترة المغرب / العشاء',
    timeRange: 'بين المغرب والعشاء',
    focusTitle: {
      quran: 'المراجعة البعيدة والختمة الدورية',
      mutun: 'مراجعة المتون السابقة والإتقان',
      combined: 'المراجعة البعيدة والختمة الدورية',
    },
    focusDescription: {
      quran: 'سرد ورد الختمة الدورية من المحفوظ القديم لتثبيت الرسوخ.',
      mutun: 'جولة سرد من الأبواب والمتون المجتازة سابقاً لعدم التفلت.',
      combined: 'ورد الختمة الدورية من المحفوظ القديم ومراجعة باب من المتون.',
    },
    defaultMinutes: 30,
  },
];

export const QURAN_DIRECTIONS: { id: QuranDirection; label: string; hint: string }[] = [
  {
    id: 'ascending',
    label: 'من الناس إلى البقرة (تصاعدي)',
    hint: 'الأكثر شيوعاً في بداية الحفظ (البدء بجزء عمّ وتبارك)',
  },
  {
    id: 'descending',
    label: 'من البقرة إلى الناس (تنازلي)',
    hint: 'المعتمد لمن يبدأ بترتيب المصحف من أوله',
  },
];

export const JUZ_NAMES: string[] = [
  'الم',
  'سيقول',
  'تلك الرسل',
  'لن تنالوا',
  'والمحصنات',
  'لا يحب الله',
  'وإذا سمعوا',
  'ولو أننا',
  'قال الملأ',
  'واعلموا',
  'يعتذرون',
  'وما من دابة',
  'وما أبرئ',
  'ربما',
  'سبحان الذي',
  'قال ألم',
  'اقترب',
  'قد أفلح',
  'وقال الذين',
  'أمن خلق',
  'اتل ما أوحي',
  'ومن يقنت',
  'وما لي',
  'فمن أظلم',
  'إليه يرد',
  'حم',
  'قال فما خطبكم',
  'قد سمع الله',
  'تبارك الذي',
  'عمّ',
];

export interface QuranTierInfo {
  id: QuranTierId;
  title: string;
  rangeLabel: string;
  description: string;
  nearWindowPages: number;
  dailyFarLabel: string;
}

export function calculateQuranTier(memorizedCount: number): QuranTierInfo {
  if (memorizedCount >= 30) {
    return {
      id: 'khatim',
      title: 'الخاتم المثبِّت',
      rangeLabel: '٣٠ جزءاً كاملةً',
      description: 'تركّز خطتك على الختمة الدورية الأسبوعية أو الشهرية وإتقان المتشابهات.',
      nearWindowPages: 20,
      dailyFarLabel: 'جزءان إلى ٣ أجزاء يومياً',
    };
  }
  if (memorizedCount > 15) {
    return {
      id: 'advanced',
      title: 'المتقدم',
      rangeLabel: 'أكثر من ١٥ جزءاً',
      description: 'نوصي بنافذة مراجعة قريبة من ٢٠ صفحة مع ورد ختمة يومي من جزء إلى جزأين.',
      nearWindowPages: 20,
      dailyFarLabel: 'جزء إلى جزأين يومياً',
    };
  }
  if (memorizedCount >= 5) {
    return {
      id: 'intermediate',
      title: 'المتوسط',
      rangeLabel: '٥ إلى ١٥ جزءاً',
      description: 'نوصي بنافذة مراجعة قريبة من ١٠–١٥ صفحة مع ورد ثابت من المحفوظ القديم.',
      nearWindowPages: 12,
      dailyFarLabel: 'نصف جزء إلى جزء يومياً',
    };
  }
  return {
    id: 'preparatory',
    title: 'التمهيدي',
    rangeLabel: 'أقل من ٥ أجزاء',
    description: 'التركيز على التلقين والربط اليومي وتثبيت كل سورة قبل الانتقال لما بعدها.',
    nearWindowPages: 10,
    dailyFarLabel: 'حزب أو أقل من المحفوظ',
  };
}

export interface MutunPlacementResult {
  levelId: MutunPlacedLevelId;
  levelTitle: string;
  description: string;
  recommendedMatnId: string;
  recommendedMatnTitle: string;
  completedCount: number;
  totalCatalogCount: number;
}

const MUTUN_LEVEL_GROUPS: {
  id: MutunPlacedLevelId;
  title: string;
  ids: string[];
  description: string;
}[] = [
  {
    id: 'preparatory',
    title: 'المستوى التمهيدي',
    ids: ['nawaqid-al-islam', 'qawaid-al-arba', 'usul-al-thalatha', 'tuhfat-al-atfal'],
    description: 'البداية التأسيسية بمتون العقيدة القصيرة وتحفة الأطفال في التجويد.',
  },
  {
    id: 'level-1',
    title: 'المستوى الأول',
    ids: ['arbain-nawawiyah', 'muqaddimah-jazariyah', 'shurut-al-salah'],
    description: 'الأحاديث الجامعة وضبط مخارج الحروف وشروط الصلاة وأركانها وواجباتها.',
  },
  {
    id: 'level-2',
    title: 'المستوى الثاني',
    ids: ['kitab-al-tawhid', 'bayquniyah', 'ajurrumiyah'],
    description: 'تحقيق التوحيد ومدخل مصطلح الحديث ومبادئ النحو العربي.',
  },
  {
    id: 'level-3',
    title: 'المستوى الثالث',
    ids: ['aqidah-wasitiyah', 'nukhbat-al-fikar', 'waraqat'],
    description: 'ترسيخ العقيدة السلفية وتحرير المصطلح ومدخل أصول الفقه.',
  },
  {
    id: 'level-4',
    title: 'المستوى الرابع',
    ids: ['umdat-al-ahkam', 'alfiyyat-ibn-malik'],
    description: 'أحاديث الأحكام المتفق عليها واستيعاب النحو والتصريف في الألفية.',
  },
  {
    id: 'level-5',
    title: 'المستوى الخامس',
    ids: ['zad-al-mustaqni', 'bulugh-al-maram'],
    description: 'المستوى المتقدم في الفقه الحنبلي وأدلة الأحكام الحديثية.',
  },
];

export function getMutunLevelGroupsForWizard() {
  return MUTUN_LEVEL_GROUPS.map((g) => ({
    ...g,
    items: g.ids
      .map((id) => MUTUN_LIBRARY.find((m) => m.id === id))
      .filter((m): m is NonNullable<typeof m> => Boolean(m)),
  }));
}

export function calculateMutunPlacement(memorizedMatnIds: string[]): MutunPlacementResult {
  const set = new Set(memorizedMatnIds);
  const totalCatalogCount = MUTUN_LIBRARY.length;
  const completedCount = MUTUN_LIBRARY.filter((m) => set.has(m.id)).length;

  for (const grp of MUTUN_LEVEL_GROUPS) {
    const remaining = grp.ids.filter((id) => !set.has(id));
    if (remaining.length > 0) {
      const nextMatn = MUTUN_LIBRARY.find((m) => m.id === remaining[0]) ?? MUTUN_LIBRARY[0];
      return {
        levelId: grp.id,
        levelTitle: grp.title,
        description: grp.description,
        recommendedMatnId: nextMatn.id,
        recommendedMatnTitle: nextMatn.title,
        completedCount,
        totalCatalogCount,
      };
    }
  }

  return {
    levelId: 'level-5',
    levelTitle: 'المستوى الخامس (إتمام المنهج)',
    description: 'ما شاء الله! أتممت جميع المتون المعتمدة في المنهج — خطتك الآن للمراجعة الدورية والإقراء.',
    recommendedMatnId: 'bulugh-al-maram',
    recommendedMatnTitle: 'بلوغ المرام',
    completedCount,
    totalCatalogCount,
  };
}

export interface AvailableStageExam {
  id: string;
  kind: 'quran_5juz' | 'mutun_matn';
  title: string;
  subtitle: string;
  milestoneLabel: string;
  questions: { id: string; prompt: string; detail: string }[];
}

export function getAvailableStageExams(
  setup: NabawiSetupConfig
): AvailableStageExam[] {
  const exams: AvailableStageExam[] = [];

  if (setup.programPath === 'quran' || setup.programPath === 'combined') {
    const juzCount = setup.memorizedJuz.length;
    const completedBlocks = Math.floor(juzCount / 5);
    if (completedBlocks > 0) {
      const milestoneJuz = completedBlocks * 5;
      exams.push({
        id: `exam-quran-${milestoneJuz}juz`,
        kind: 'quran_5juz',
        title: `اختبار اجتياز مرحلة ${toArabicDigits(milestoneJuz)} أجزاء`,
        subtitle: `يُفتح تلقائياً بعد كل ٥ أجزاء لإثبات الرسوخ قبل الانتقال إلى المرحلة التالية`,
        milestoneLabel: `${toArabicDigits(milestoneJuz)} / ٣٠ جزءاً`,
        questions: [
          {
            id: 'q-recite',
            prompt: `سرد ٣ مواضع عشوائية من نطاق الـ ${toArabicDigits(milestoneJuz)} أجزاء غيباً`,
            detail: 'اختبر انتقالك من وسط الصفحة إلى نهايتها دون تلعثم.',
          },
          {
            id: 'q-linking',
            prompt: 'ربط بداية كل سورة وآياتها الأولى بختام السورة السابقة',
            detail: 'التثبيت في مواضع الانتقال بين الأجزاء والأرباع.',
          },
          {
            id: 'q-mutashabihat',
            prompt: 'تمييز الآيات المتشابهات داخل هذه المرحلة',
            detail: 'مراجعة سجل الأخطاء والمشتبهات للتأكد من عدم تكرار الوهم.',
          },
          {
            id: 'q-tajweed',
            prompt: 'الالتزام بأحكام التجويد ومخارج الحروف والوقف والابتداء',
            detail: 'التلاوة بترتيل متقن يحاكي عرضك على شيخ الحلقة.',
          },
        ],
      });
    }
  }

  if (setup.programPath === 'mutun' || setup.programPath === 'combined') {
    for (const id of setup.memorizedMatnIds.slice(0, 3)) {
      const matn = MUTUN_LIBRARY.find((m) => m.id === id);
      if (!matn) continue;
      exams.push({
        id: `exam-matn-${matn.id}`,
        kind: 'mutun_matn',
        title: `اختبار إجازة متن «${matn.title}»`,
        subtitle: `${matn.levelLabel} · اختبار شامل لكامل المتن قبل الترقية للمتن التالي`,
        milestoneLabel: matn.discipline,
        questions: [
          {
            id: 'm-full',
            prompt: `سرد متن «${matn.title}» من بدايته إلى خاتمته غيباً`,
            detail: 'بدون النظر إلى النسخة المكتوبة وبترتيب الأبواب الصحيح.',
          },
          {
            id: 'm-jump',
            prompt: 'استحضار أي باب أو بيت/فقرة عند السؤال عن مطلعها',
            detail: 'اختبار الاسترجاع المباشر دون الاعتماد على السرد من أول الباب.',
          },
          {
            id: 'm-evidences',
            prompt: 'ضبط الألفاظ الدقيقة والأدلة أو التقسيمات الواردة في المتن',
            detail: 'التحقق من عدم إسقاط كلمة أو تبديل حكم أو رقم.',
          },
          {
            id: 'm-review',
            prompt: 'اجتياز اختباري التمكين (إكمال الشطر/الفقرة والترتيب)',
            detail: 'اعتماد الإتقان وإدراجه في جدول المراجعة الدورية للمتون.',
          },
        ],
      });
    }
  }

  return exams;
}

export const DEFAULT_NABAWI_SETUP: NabawiSetupConfig = {
  configured: true,
  programPath: 'combined',
  // Reflects existing mock progress (561 memorized pages ≈ Juz 1..28, starting Juz 29 Surah Al-Mulk)
  memorizedJuz: Array.from({ length: 28 }, (_, i) => i + 1),
  quranDirection: 'descending',
  memorizedMatnIds: ['nawaqid-al-islam', 'qawaid-al-arba'],
  circleTasks: {
    fajr: { enabled: true, minutes: 35, completedToday: false },
    duha: { enabled: true, minutes: 25, completedToday: false },
    asr: { enabled: true, minutes: 30, completedToday: false },
    maghrib: { enabled: true, minutes: 30, completedToday: false },
  },
  stageExamEnabled: true,
  passedStageExams: [],
};
