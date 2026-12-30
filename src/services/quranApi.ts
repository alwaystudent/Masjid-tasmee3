import { QuranPageContent, QuranVerse, toArabicDigits } from '../types';
import { SURAH_MULK_PAGES, WINDOW_PAGE_VERSES } from '../data/surahMulkData';

const API_BASE = 'https://api.alquran.cloud/v1';
const SURAH_LIST_KEY = 'al-muthabbit-api-surah-list-v1';
const SURAH_CACHE_PREFIX = 'al-muthabbit-api-surah-v1-';
const PAGE_CACHE_PREFIX = 'al-muthabbit-api-page-v1-';

export interface SurahSummary {
  number: number;
  name: string; // Arabic name e.g. "سُورَةُ ٱلْفَاتِحَةِ"
  englishName: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface FetchResult<T> {
  data: T;
  fromCache: boolean;
  fromFallback?: boolean;
}

interface ApiAyah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  page: number;
  surah?: {
    number: number;
    name: string;
    numberOfAyahs: number;
  };
}

interface ApiSurahResponse {
  code: number;
  status: string;
  data: {
    number: number;
    name: string;
    englishName: string;
    numberOfAyahs: number;
    revelationType: 'Meccan' | 'Medinan';
    ayahs: ApiAyah[];
  };
}

interface ApiPageResponse {
  code: number;
  status: string;
  data: {
    number: number;
    ayahs: ApiAyah[];
  };
}

/** Normalize Arabic text for forgiving search (strips tashkeel, normalizes alif/ya/ta marbuta) */
export function normalizeArabic(input: string): string {
  return input
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\uFEFF]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** Clean Uthmani text from BOM and duplicated leading Bismillah on ayah 1 (except Fatiha & Tawbah) */
function cleanUthmaniAyahText(
  rawText: string,
  surahNumber: number,
  numberInSurah: number
): string {
  let text = rawText.replace(/^\uFEFF/, '').trim();
  if (numberInSurah === 1 && surahNumber !== 1 && surahNumber !== 9) {
    // Strip standard Uthmani or simple Bismillah prefixes if present at start
    const words = text.split(/\s+/);
    if (words.length >= 5) {
      const firstFourNorm = normalizeArabic(words.slice(0, 4).join(' '));
      if (firstFourNorm === 'بسم الله الرحمن الرحيم') {
        text = words.slice(4).join(' ').trim();
      }
    }
  }
  return text;
}

/** Clean surah title into readable Arabic display form */
export function cleanSurahName(name: string): string {
  return name.replace(/^\uFEFF/, '').trim();
}

function safeReadCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWriteCache<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota limits silently
  }
}

/** Fetch all 114 Surahs list with localStorage cache */
export async function fetchAllSurahs(forceRefresh = false): Promise<FetchResult<SurahSummary[]>> {
  if (!forceRefresh) {
    const cached = safeReadCache<SurahSummary[]>(SURAH_LIST_KEY);
    if (cached && Array.isArray(cached) && cached.length === 114) {
      return { data: cached, fromCache: true };
    }
  }

  const response = await fetch(`${API_BASE}/surah`);
  if (!response.ok) {
    throw new Error('تعذر تحميل فهرس السور من الخادم.');
  }
  const json = await response.json();
  if (json.code !== 200 || !Array.isArray(json.data)) {
    throw new Error('تنسيق بيانات فهرس السور غير صالح.');
  }

  const list: SurahSummary[] = json.data.map((s: SurahSummary) => ({
    number: s.number,
    name: cleanSurahName(s.name),
    englishName: s.englishName,
    numberOfAyahs: s.numberOfAyahs,
    revelationType: s.revelationType,
  }));

  safeWriteCache(SURAH_LIST_KEY, list);
  return { data: list, fromCache: false };
}

/** Format an API ayah array into our app's QuranPageContent shape */
function mapAyahsToPageContent(
  pageNumber: number,
  surahName: string,
  surahNumber: number,
  ayahs: ApiAyah[],
  bismillahBefore: boolean
): QuranPageContent {
  const mappedVerses: QuranVerse[] = ayahs.map((a) => {
    const sNum = a.surah?.number ?? surahNumber;
    const sName = cleanSurahName(a.surah?.name ?? surahName);
    return {
      number: a.numberInSurah,
      text: cleanUthmaniAyahText(a.text, sNum, a.numberInSurah),
      surahName: sName,
      surahNumber: sNum,
      pageNumber: a.page || pageNumber,
      juzNumber: a.juz || 1,
    };
  });

  const first = mappedVerses[0];
  const last = mappedVerses[mappedVerses.length - 1];
  const sameSurah = first && last && first.surahNumber === last.surahNumber;
  const ayahRangeLabel =
    first && last
      ? first.number === last.number
        ? `الآية ${toArabicDigits(first.number)}`
        : sameSurah
        ? `الآيات ${toArabicDigits(first.number)} – ${toArabicDigits(last.number)}`
        : `من ${first.surahName} (${toArabicDigits(first.number)}) إلى ${last.surahName} (${toArabicDigits(last.number)})`
      : '';

  return {
    pageNumber,
    surahName: sameSurah
      ? first.surahName
      : Array.from(new Set(mappedVerses.map((v) => v.surahName))).join(' / '),
    juzNumber: first?.juzNumber ?? 1,
    ayahRangeLabel,
    bismillahBefore,
    verses: mappedVerses,
  };
}

/** Fetch an entire Surah's Uthmani text and return grouped by Mushaf page numbers */
export interface SurahFullData {
  surahNumber: number;
  surahName: string;
  numberOfAyahs: number;
  pageNumbers: number[];
  pagesByNumber: Record<number, QuranPageContent>;
}

export async function fetchSurahUthmani(surahNumber: number): Promise<FetchResult<SurahFullData>> {
  const key = `${SURAH_CACHE_PREFIX}${surahNumber}`;
  const cached = safeReadCache<SurahFullData>(key);
  if (cached && cached.pageNumbers?.length > 0) {
    return { data: cached, fromCache: true };
  }

  try {
    const response = await fetch(`${API_BASE}/surah/${surahNumber}/quran-uthmani`);
    if (!response.ok) {
      throw new Error('تعذر جلب آيات السورة من الخادم.');
    }
    const json = (await response.json()) as ApiSurahResponse;
    if (json.code !== 200 || !json.data?.ayahs?.length) {
      throw new Error('لم يتم العثور على نص السورة.');
    }

    const sData = json.data;
    const sName = cleanSurahName(sData.name);
    const grouped: Record<number, ApiAyah[]> = {};
    const pageOrder: number[] = [];

    for (const ayah of sData.ayahs) {
      const pNum = ayah.page;
      if (!grouped[pNum]) {
        grouped[pNum] = [];
        pageOrder.push(pNum);
      }
      grouped[pNum].push({
        ...ayah,
        surah: { number: sData.number, name: sName, numberOfAyahs: sData.numberOfAyahs },
      });
    }

    const pagesByNumber: Record<number, QuranPageContent> = {};
    for (const pNum of pageOrder) {
      const pAyahs = grouped[pNum];
      const startsSurah =
        pAyahs[0]?.numberInSurah === 1 && sData.number !== 1 && sData.number !== 9;
      pagesByNumber[pNum] = mapAyahsToPageContent(
        pNum,
        sName,
        sData.number,
        pAyahs,
        startsSurah
      );
    }

    const fullData: SurahFullData = {
      surahNumber: sData.number,
      surahName: sName,
      numberOfAyahs: sData.numberOfAyahs,
      pageNumbers: pageOrder,
      pagesByNumber,
    };

    safeWriteCache(key, fullData);
    return { data: fullData, fromCache: false };
  } catch (err) {
    // Graceful bundled offline fallback for Surah Al-Mulk (67)
    if (surahNumber === 67) {
      return {
        data: {
          surahNumber: 67,
          surahName: 'سورة الملك',
          numberOfAyahs: 30,
          pageNumbers: [562, 563, 564],
          pagesByNumber: SURAH_MULK_PAGES,
        },
        fromCache: true,
        fromFallback: true,
      };
    }
    throw err;
  }
}

/** Fetch a single Mushaf page (1..604) in Uthmani script with localStorage caching */
export async function fetchPageUthmani(pageNumber: number): Promise<FetchResult<QuranPageContent>> {
  const safePage = Math.max(1, Math.min(604, Math.floor(pageNumber)));
  const key = `${PAGE_CACHE_PREFIX}${safePage}`;
  const cached = safeReadCache<QuranPageContent>(key);
  if (cached && cached.verses?.length > 0) {
    return { data: cached, fromCache: true };
  }

  try {
    const response = await fetch(`${API_BASE}/page/${safePage}/quran-uthmani`);
    if (!response.ok) {
      throw new Error('تعذر جلب الصفحة المطلوبة من الخادم.');
    }
    const json = (await response.json()) as ApiPageResponse;
    if (json.code !== 200 || !json.data?.ayahs?.length) {
      throw new Error('بيانات الصفحة غير مكتملة.');
    }

    const ayahs = json.data.ayahs;
    const firstSurah = ayahs[0].surah;
    const firstNum = firstSurah?.number ?? 1;
    const firstName = cleanSurahName(firstSurah?.name ?? '');
    const startsSurah =
      ayahs[0].numberInSurah === 1 && firstNum !== 1 && firstNum !== 9;

    const content = mapAyahsToPageContent(
      safePage,
      firstName,
      firstNum,
      ayahs,
      startsSurah
    );

    safeWriteCache(key, content);
    return { data: content, fromCache: false };
  } catch (err) {
    // Graceful bundled fallback for Surah Al-Mulk or window pages when offline
    if (SURAH_MULK_PAGES[safePage]) {
      return { data: SURAH_MULK_PAGES[safePage], fromCache: true, fromFallback: true };
    }
    if (WINDOW_PAGE_VERSES[safePage]) {
      const verses = WINDOW_PAGE_VERSES[safePage];
      return {
        data: {
          pageNumber: safePage,
          surahName: verses[0].surahName,
          juzNumber: verses[0].juzNumber,
          ayahRangeLabel: `آيات مختارة من الصفحة ${toArabicDigits(safePage)}`,
          verses,
        },
        fromCache: true,
        fromFallback: true,
      };
    }
    throw err;
  }
}

/** Check whether a page is already cached locally */
export function isPageCached(pageNumber: number): boolean {
  return Boolean(safeReadCache(`${PAGE_CACHE_PREFIX}${pageNumber}`));
}

/** Check whether a surah is already cached locally */
export function isSurahCached(surahNumber: number): boolean {
  return Boolean(safeReadCache(`${SURAH_CACHE_PREFIX}${surahNumber}`));
}
