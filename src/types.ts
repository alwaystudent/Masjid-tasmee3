export type AppMode = 'quran' | 'mutun';

export type QualityRating = 'mastered' | 'good' | 'needs_review';

export type SelfRating = 'mastered' | 'hesitation' | 'mistake';

export type BlurLevel = 0 | 1 | 2 | 3;

export type TrackKey = 'new_mem' | 'near_review' | 'far_review';

export type QuranSubTab = 'dashboard' | 'mistakes';

export type MutunSubTab = 'library' | 'stacking' | 'mastery';

export type MutunLevelId =
  | 'preparatory'
  | 'level-1'
  | 'level-2'
  | 'level-3'
  | 'level-4-5';

export type MutunPlacedLevelId =
  | 'preparatory'
  | 'level-1'
  | 'level-2'
  | 'level-3'
  | 'level-4'
  | 'level-5';

export type NabawiProgramPath = 'quran' | 'mutun' | 'combined';

export type QuranDirection = 'ascending' | 'descending';

export type QuranTierId = 'preparatory' | 'intermediate' | 'advanced' | 'khatim';

export type CirclePeriodId = 'fajr' | 'duha' | 'asr' | 'maghrib';

export interface CircleTaskState {
  enabled: boolean;
  minutes: number;
  completedToday: boolean;
}

export interface StageExamRecord {
  id: string;
  kind: 'quran_5juz' | 'mutun_matn';
  title: string;
  scorePercent: number;
  passedAtLabel: string;
}

export interface NabawiSetupConfig {
  configured: boolean;
  programPath: NabawiProgramPath;
  memorizedJuz: number[]; // 1..30
  quranDirection: QuranDirection;
  memorizedMatnIds: string[];
  circleTasks: Record<CirclePeriodId, CircleTaskState>;
  stageExamEnabled: boolean;
  passedStageExams: StageExamRecord[];
}

export type QuranPortionMode = 'pages' | 'surah' | 'ayahs' | 'scattered_surahs';

export interface QuranPortionConfig {
  mode: QuranPortionMode;
  pagesPerDay: number; // for 'pages'
  startPage: number; // 1..604
  surahNumber: number; // for 'surah' and 'ayahs'
  fromAyah: number; // for 'ayahs'
  toAyah: number; // for 'ayahs'
  scatteredSurahNumbers: number[]; // for 'scattered_surahs'
  activeScatteredIndex: number; // pointer inside scatteredSurahNumbers
}

export type MutunPortionMode = 'lines' | 'pages' | 'chapters';

export interface MutunPortionConfig {
  mode: MutunPortionMode;
  linesPerDay: number; // for 'lines'
  pagesPerDay: number; // for 'pages' (≈ 8 poetry lines or 4 prose paragraphs per page)
  selectedChapterIds: string[]; // for 'chapters'
}

export type MutunFormat = 'poetry' | 'prose';

export type MutunMasteryMode = 'hemistich' | 'ordering' | 'exam';

export interface MutunLine {
  number: number;
  label?: string; // Optional heading/label for prose items (e.g., "القاعدة الأولى")
  sadr: string; // First hemistich (صدر البيت) or prose lead/heading
  ajuz: string; // Second hemistich (عجز البيت) or prose continuation/body
}

export interface MutunChapter {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  lines: MutunLine[];
}

export interface MatnDefinition {
  id: string;
  title: string;
  fullTitle: string;
  author: string;
  discipline: string;
  levelId: MutunLevelId;
  levelLabel: string;
  format: MutunFormat;
  estimatedUnits: number;
  unitLabel: string; // 'بيت' | 'فقرة' | 'حديث' | 'باب' | 'فصل'
  summary: string;
  chapters: MutunChapter[];
  outlineOnly?: boolean;
}

export interface CustomMatnPayload {
  chapters: MutunChapter[];
  format: MutunFormat;
  importedAt: string;
}

export interface MutunInteractiveState {
  activeMatnId?: string;
  activeChapterId: string;
  activeChapterIdByMatn?: Record<string, string>;
  memorizedCountByChapter: Record<string, number>;
  stackRepetitionsByChapter: Record<string, number>;
  hemistichRatings: Record<number, 'mastered' | 'needs_review'>;
  unitRatings?: Record<string, 'mastered' | 'needs_review'>;
  chapterChecklist: Record<string, Record<string, boolean>>;
  certifiedChapters: Record<string, boolean>;
  customMutunData?: Record<string, CustomMatnPayload>;
  lastActionNotice: string | null;
}

export interface MemorizationStep {
  id: string;
  label: string;
  detail: string;
  completed: boolean;
}

export interface NearReviewItem {
  id: string;
  unitNumber: number; // Page number or Hadith/line index
  shortLabel: string; // e.g. "٥٥٢" or "ح ١٠"
  title: string;
  subtitle: string;
  reviewedToday: boolean;
  lastQuality: QualityRating;
  lastSelfRating?: SelfRating;
  daysSinceLastReview: number;
  flaggedVerses?: number[];
  isNewlyAdded?: boolean;
}

export interface CycleSegment {
  id: string;
  label: string;
  range: string;
  completed: boolean;
}

export interface CycleOverviewItem {
  id: string;
  title: string;
  range: string;
  status: 'done' | 'today' | 'upcoming';
  quality?: QualityRating;
}

export interface SessionRecord {
  id: string;
  mode: AppMode;
  track: TrackKey;
  title: string;
  durationMinutes: number;
  quality: QualityRating;
  dateLabel: string;
  note?: string;
}

export interface QuranVerse {
  number: number;
  text: string;
  surahName: string;
  surahNumber: number;
  pageNumber: number;
  juzNumber: number;
}

export interface QuranPageContent {
  pageNumber: number;
  surahName: string;
  juzNumber: number;
  ayahRangeLabel: string;
  bismillahBefore?: boolean;
  verses: QuranVerse[];
  linkFromPreviousLabel?: string;
  linkFromPreviousLastWords?: string;
}

export interface MistakeLogEntry {
  id: string;
  pageNumber: number;
  surahName: string;
  verseNumber: number;
  verseText: string;
  rating: 'hesitation' | 'mistake';
  source: 'new_mem' | 'linking_quiz' | 'near_review' | 'far_review';
  sourceLabel: string;
  createdAtLabel: string;
  nextCueLabel?: string;
  resolved: boolean;
  note?: string;
}

export interface ArchivePageItem {
  id: string;
  pageNumber: number;
  surahName: string;
  ayahRangeLabel: string;
  archivedDateLabel: string;
  lastSelfRating: SelfRating;
  reason?: string;
}

export interface QuranInteractiveState {
  currentPageNumber: number;
  completedQueueNumbers: number[]; // order of pages memorized in session
  pageRepetitions: Record<number, number>; // pageNumber -> 0..5
  verseRepetitions: Record<string, number>; // "page:verse" -> 0..5
  verseRatings: Record<string, SelfRating>; // "page:verse" -> rating
  linkingQuizPassed: Record<string, SelfRating>; // "page:fromVerse" -> rating
  blurLevel: BlurLevel;
  archivePages: ArchivePageItem[];
  mistakeLog: MistakeLogEntry[];
  lastSlideNotice: string | null;
}

export interface NewMemorizationState {
  title: string;
  reference: string;
  linkReference: string;
  linkSnippet: string;
  textHeading: string;
  textBody: string;
  textFooter: string;
  targetRepetitions: number;
  currentRepetitions: number;
  steps: MemorizationStep[];
  quality: QualityRating | null;
  completed: boolean;
}

export interface TrackData {
  mode: AppMode;
  modeTitle: string;
  heroTitle: string;
  heroSubtitle: string;
  streakDays: number;
  memorizedCount: number;
  memorizedUnit: string;
  memorizedTotal: number;
  memorizedContext: string;
  consolidationScore: number;
  dailyTargetMinutes: number;
  newMemorization: NewMemorizationState;
  nearReview: {
    title: string;
    description: string;
    windowLabel: string;
    nextSlideHint: string;
    items: NearReviewItem[];
  };
  farReview: {
    title: string;
    description: string;
    cycleName: string;
    todayBlockTitle: string;
    todayBlockRange: string;
    segments: CycleSegment[];
    cycleOverview: CycleOverviewItem[];
  };
}

export const toArabicDigits = (num: number | string): string => {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/\d/g, (d) => digits[Number(d)]);
};

export const QUALITY_LABELS: Record<QualityRating, string> = {
  mastered: 'متقن',
  good: 'جيد',
  needs_review: 'يحتاج تثبيت',
};

export const SELF_RATING_LABELS: Record<SelfRating, string> = {
  mastered: 'متقن',
  hesitation: 'تردد بسيط',
  mistake: 'خطأ',
};

export const TRACK_LABELS: Record<TrackKey, string> = {
  new_mem: 'الحفظ الجديد والربط',
  near_review: 'المراجعة القريبة',
  far_review: 'المراجعة البعيدة',
};

export const BLUR_LEVEL_LABELS: Record<BlurLevel, string> = {
  0: 'كامل',
  1: 'بداية الآية',
  2: 'أول وآخر كلمة',
  3: 'مخفي كلياً',
};

export const SOURCE_LABELS: Record<MistakeLogEntry['source'], string> = {
  new_mem: 'الحفظ الجديد',
  linking_quiz: 'اختبار ربط الآيات',
  near_review: 'المراجعة القريبة',
  far_review: 'المحفوظ القديم',
};

export function getWords(text: string): string[] {
  return text
    .replace(/[ۖۗۚۛۜ۞]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function getLastNWords(text: string, count = 3): string {
  const words = getWords(text);
  return words.slice(Math.max(0, words.length - count)).join(' ');
}

export function getFirstNWords(text: string, count = 4): string {
  const words = getWords(text);
  return words.slice(0, count).join(' ');
}

export function selfRatingToQuality(rating: SelfRating): QualityRating {
  if (rating === 'mastered') return 'mastered';
  if (rating === 'hesitation') return 'good';
  return 'needs_review';
}

export type LearnerLevel = 'beginner' | 'intermediate' | 'advanced';

export interface LearnerLevelMeta {
  id: LearnerLevel;
  title: string;
  badgeLabel: string;
  description: string;
  dailyPaceLabel: string;
  recommendedPagesPerDay: number;
  recommendedLinesPerDay: number;
  recommendedMatnId: string;
  recommendedJuzPreset: number[];
  recommendedStartPage: number;
  recommendedSurah: number;
}

export const LEARNER_LEVELS: LearnerLevelMeta[] = [
  {
    id: 'beginner',
    title: 'مبتدئ / تأسيس',
    badgeLabel: 'المستوى المبتدئ',
    description: 'أبدأ الحفظ من الصفر أو أحفظ أجزاءً يسيرة (ورد يومي خفيف ومركز).',
    dailyPaceLabel: 'صفحة واحدة أو ٣ أبيات يومياً',
    recommendedPagesPerDay: 1,
    recommendedLinesPerDay: 3,
    recommendedMatnId: 'usul-al-thalatha',
    recommendedJuzPreset: [30],
    recommendedStartPage: 582, // جزء عمّ
    recommendedSurah: 78,
  },
  {
    id: 'intermediate',
    title: 'متوسط / حلقات',
    badgeLabel: 'المستوى المتوسط',
    description: 'أحفظ عدة أجزاء أو متونًا أولية وأسعى للجمع بين الحفظ والتثبيت.',
    dailyPaceLabel: 'صفحة إلى صفحتين أو ٥ أبيات يومياً',
    recommendedPagesPerDay: 1,
    recommendedLinesPerDay: 5,
    recommendedMatnId: 'tuhfat-al-atfal',
    recommendedJuzPreset: [26, 27, 28, 29, 30],
    recommendedStartPage: 562, // سورة الملك
    recommendedSurah: 67,
  },
  {
    id: 'advanced',
    title: 'متقدم / إتقان',
    badgeLabel: 'المستوى المتقدم',
    description: 'أحفظ قدرًا كبيرًا أو أتممت الحفظ وأركز على التثبيت المتقن والمراجعة الدورية.',
    dailyPaceLabel: 'صفحتان أو باب كامل مع ختمة مراجعة',
    recommendedPagesPerDay: 2,
    recommendedLinesPerDay: 8,
    recommendedMatnId: 'muqaddimah-jazariyah',
    recommendedJuzPreset: Array.from({ length: 30 }, (_, i) => i + 1),
    recommendedStartPage: 1,
    recommendedSurah: 2,
  },
];

export const LEARNER_LEVEL_MAP: Record<LearnerLevel, LearnerLevelMeta> = {
  beginner: LEARNER_LEVELS[0],
  intermediate: LEARNER_LEVELS[1],
  advanced: LEARNER_LEVELS[2],
};

export type MutunPriorMode =
  | 'by_matn'
  | 'by_level'
  | 'by_pages'
  | 'by_lines'
  | 'by_chapters';

export interface MutunPriorMemorizedConfig {
  mode: MutunPriorMode;
  memorizedMatnIds: string[];
  memorizedLevelIds: MutunLevelId[];
  memorizedPagesCount: number;
  memorizedLinesCount: number;
  memorizedChapterIds: string[];
}


