import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface OfficialMutunPdfSource {
  id: string;
  title: string;
  description: string;
  url: string;
}

export const OFFICIAL_MUTUN_PDF_SOURCES: OfficialMutunPdfSource[] = [
  {
    id: 'alqasim',
    title: 'الموقع الرسمي للشيخ د. عبد المحسن القاسم',
    description: 'الكتب والتحقيقات الرسمية لمتون طالب العلم (المسجد النبوي)',
    url: 'https://a-alqasim.com',
  },
  {
    id: 'sharh-qm',
    title: 'منصة شروح متون طالب العلم',
    description: 'ملفات المتون والشروح المفرّغة بصيغة PDF',
    url: 'https://sharh.qm.edu.sa',
  },
  {
    id: 'motoon-app',
    title: 'بوابة الحافظ لمتون طالب العلم',
    description: 'مكتبة متون حلقات المسجد النبوي المعتمدة',
    url: 'https://motoon.app',
  },
  {
    id: 'waqfeya',
    title: 'المكتبة الوقفية (نسخ PDF)',
    description: 'نسخ مصوّرة ونصية لمتون طالب العلم',
    url: 'https://waqfeya.net',
  },
];

export interface PdfExtractOptions {
  fromPage?: number;
  toPage?: number;
  onProgress?: (currentPage: number, totalPages: number) => void;
}

export interface PdfExtractResult {
  text: string;
  totalPages: number;
  extractedFromPage: number;
  extractedToPage: number;
}

interface PdfTextItemLike {
  str?: string;
  hasEOL?: boolean;
  transform?: number[];
}

function cleanExtractedArabicLine(line: string): string {
  return line
    .replace(/\u200F|\u200E|\u202A|\u202B|\u202C/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function extractTextFromPdfBytes(
  data: ArrayBuffer,
  options: PdfExtractOptions = {}
): Promise<PdfExtractResult> {
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(data) });
  const pdf = await loadingTask.promise;
  const totalPages = pdf.numPages;

  const start = Math.max(1, Math.min(totalPages, options.fromPage ?? 1));
  const end = Math.max(start, Math.min(totalPages, options.toPage ?? totalPages));

  const pagesText: string[] = [];

  for (let p = start; p <= end; p++) {
    options.onProgress?.(p - start + 1, end - start + 1);
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const lines: string[] = [];
    let currentLine = '';
    let lastY: number | null = null;

    for (const rawItem of content.items) {
      const item = rawItem as PdfTextItemLike;
      const chunk = typeof item.str === 'string' ? item.str : '';
      const y = Array.isArray(item.transform) ? Math.round(item.transform[5] / 4) : null;

      if (lastY !== null && y !== null && Math.abs(y - lastY) >= 2) {
        const cleaned = cleanExtractedArabicLine(currentLine);
        if (cleaned) lines.push(cleaned);
        currentLine = chunk;
      } else {
        currentLine += (currentLine && chunk && !currentLine.endsWith(' ') && !chunk.startsWith(' ') ? ' ' : '') + chunk;
      }

      if (item.hasEOL) {
        const cleaned = cleanExtractedArabicLine(currentLine);
        if (cleaned) lines.push(cleaned);
        currentLine = '';
        lastY = null;
      } else {
        lastY = y;
      }
    }

    const tail = cleanExtractedArabicLine(currentLine);
    if (tail) lines.push(tail);

    if (lines.length > 0) {
      pagesText.push(lines.join('\n'));
    }
  }

  const combined = pagesText.join('\n\n').trim();
  if (combined.length < 15) {
    throw new Error(
      'يبدو أن ملف PDF هذا عبارة عن صور ممسوحة ضوئياً لا تحتوي على نص قابل للاستخراج. جرّب ملفاً نصياً من الموقع الرسمي أو الصق النص يدوياً.'
    );
  }

  return {
    text: combined,
    totalPages,
    extractedFromPage: start,
    extractedToPage: end,
  };
}

export async function extractTextFromPdfFile(
  file: File,
  options: PdfExtractOptions = {}
): Promise<PdfExtractResult> {
  if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
    throw new Error('يرجى اختيار ملف بصيغة PDF فقط.');
  }
  const buffer = await file.arrayBuffer();
  return extractTextFromPdfBytes(buffer, options);
}

export async function extractTextFromPdfUrl(
  rawUrl: string,
  options: PdfExtractOptions = {}
): Promise<PdfExtractResult> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('يرجى إدخال رابط مباشر صحيح يبدأ بـ https://');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('يجب أن يبدأ رابط الملف بـ https:// أو http://');
  }

  let response: Response;
  try {
    response = await fetch(parsed.toString());
  } catch {
    throw new Error(
      'يمنع الموقع الرسمي جلب الملف مباشرة عبر المتصفح (سياسة CORS). حمّل ملف PDF من الرابط الرسمي ثم ارفعه مباشرةً في الخانة أعلاه.'
    );
  }

  if (!response.ok) {
    throw new Error('تعذر تحميل ملف PDF من الرابط المدخل. تأكد من أن الرابط مباشر ويعمل.');
  }

  const buffer = await response.arrayBuffer();
  return extractTextFromPdfBytes(buffer, options);
}
