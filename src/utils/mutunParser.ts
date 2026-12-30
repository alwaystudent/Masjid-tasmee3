import { MutunChapter, MutunFormat, MutunLine } from '../types';

const CHAPTER_HEADER_REGEX =
  /^(?:#{1,3}\s+|\[(.+?)\]$|(?:باب|فصل|كتاب|مقدمة|خاتمة|المقدمة|الخاتمة|الأصل|القاعدة|الناقض|الحديث|المسائل|المسألة|الربع)\b)/;

const POETRY_SPLIT_REGEX = /\s*(?:\.{2,}|…|\||❖|✦|★|\*|—|–|\t|\s{3,})\s*/;

export interface ParsedImportResult {
  chapters: MutunChapter[];
  totalLines: number;
  format: MutunFormat;
}

function splitPoetryLine(raw: string): { label?: string; sadr: string; ajuz: string } {
  const cleaned = raw
    .replace(/^\d+[\s\.\-\):٠-٩]+/, '')
    .trim();

  const parts = cleaned.split(POETRY_SPLIT_REGEX).map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return {
      sadr: parts[0],
      ajuz: parts.slice(1).join(' '),
    };
  }

  // Fallback: split cleanly at midpoint word boundary
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length <= 2) {
    return { sadr: cleaned, ajuz: '' };
  }
  const mid = Math.ceil(words.length / 2);
  return {
    sadr: words.slice(0, mid).join(' '),
    ajuz: words.slice(mid).join(' '),
  };
}

function splitProseUnit(raw: string): { label?: string; sadr: string; ajuz: string } {
  const cleaned = raw.trim();

  // Check for "label: text" or "الأول: ..."
  const colonIdx = cleaned.indexOf(':');
  if (colonIdx > 0 && colonIdx <= 65 && colonIdx < cleaned.length - 8) {
    const lead = cleaned.slice(0, colonIdx + 1).trim();
    const rest = cleaned.slice(colonIdx + 1).trim();
    return {
      label: colonIdx <= 32 ? cleaned.slice(0, colonIdx).trim() : undefined,
      sadr: lead,
      ajuz: rest,
    };
  }

  // Check for first Arabic/English comma or sentence break within a reasonable window
  const commaMatch = cleaned.slice(12, 95).search(/[،.؛]/);
  if (commaMatch >= 0) {
    const cut = 12 + commaMatch + 1;
    return {
      sadr: cleaned.slice(0, cut).trim(),
      ajuz: cleaned.slice(cut).trim(),
    };
  }

  // Fallback: first ~5 words as recall cue, remainder as body
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length <= 6) {
    return { sadr: cleaned, ajuz: '' };
  }
  const leadCount = Math.min(6, Math.max(3, Math.floor(words.length * 0.35)));
  return {
    sadr: words.slice(0, leadCount).join(' '),
    ajuz: words.slice(leadCount).join(' '),
  };
}

function cleanHeading(line: string): string {
  return line
    .replace(/^#{1,3}\s+/, '')
    .replace(/^\[/, '')
    .replace(/\]$/, '')
    .replace(/:$/, '')
    .trim();
}

function isLikelyHeading(line: string, isSingleLineBlock: boolean): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (/^#{1,3}\s+/.test(trimmed)) return true;
  if (/^\[.+\]$/.test(trimmed)) return true;
  if (trimmed.length <= 75 && CHAPTER_HEADER_REGEX.test(trimmed)) {
    // Avoid misclassifying long prose rules that contain a colon with long explanation on same line
    if (trimmed.includes(':') && trimmed.length > 52 && !isSingleLineBlock) {
      return false;
    }
    if (trimmed.length > 55 && trimmed.includes('قال الله')) {
      return false;
    }
    return true;
  }
  return false;
}

/**
 * Automatically splits raw Arabic Matn text into structured chapters and lines/paragraphs.
 */
export function parseRawMutunText(
  matnId: string,
  rawText: string,
  format: MutunFormat,
  proseSplitMode: 'paragraphs' | 'lines' = 'paragraphs'
): ParsedImportResult {
  const normalized = rawText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalized) {
    throw new Error('الرجاء لصق نص المتن أولاً قبل بدء التقسيم.');
  }

  const chapters: { title: string; subtitle: string; lines: MutunLine[] }[] = [];
  let currentChapter: { title: string; subtitle: string; lines: MutunLine[] } | null = null;
  let globalNumber = 1;

  const ensureChapter = (title?: string) => {
    if (!currentChapter || title) {
      currentChapter = {
        title: title || 'المتن',
        subtitle: format === 'poetry' ? 'أبيات مستوردة للتجميع التراكمي' : 'فقرات مستوردة للتجميع التراكمي',
        lines: [],
      };
      chapters.push(currentChapter);
    }
    return currentChapter;
  };

  if (format === 'poetry' || proseSplitMode === 'lines') {
    const rawLines = normalized
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    for (const line of rawLines) {
      if (isLikelyHeading(line, true) && rawLines.length > 1 && line.length <= 75 && !POETRY_SPLIT_REGEX.test(line)) {
        ensureChapter(cleanHeading(line));
        continue;
      }
      const ch = ensureChapter();
      if (format === 'poetry') {
        const { sadr, ajuz } = splitPoetryLine(line);
        ch.lines.push({ number: globalNumber++, sadr, ajuz });
      } else {
        const { label, sadr, ajuz } = splitProseUnit(line);
        ch.lines.push({ number: globalNumber++, label, sadr, ajuz });
      }
    }
  } else {
    // Prose paragraph mode (split by blank lines, recognizing headings inside blocks)
    const blocks = normalized
      .split(/\n\s*\n+/)
      .map((b) => b.trim())
      .filter(Boolean);

    for (const block of blocks) {
      const subLines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      if (subLines.length === 1 && isLikelyHeading(subLines[0], true) && blocks.length > 1) {
        ensureChapter(cleanHeading(subLines[0]));
        continue;
      }

      if (subLines.length >= 2 && isLikelyHeading(subLines[0], false) && subLines[0].length <= 65) {
        ensureChapter(cleanHeading(subLines[0]));
        const body = subLines.slice(1).join(' ');
        const { label, sadr, ajuz } = splitProseUnit(body);
        ensureChapter().lines.push({ number: globalNumber++, label, sadr, ajuz });
        continue;
      }

      const body = subLines.join(' ');
      const { label, sadr, ajuz } = splitProseUnit(body);
      ensureChapter().lines.push({ number: globalNumber++, label, sadr, ajuz });
    }
  }

  // Drop empty heading-only chapters (e.g., trailing heading without body)
  const validChapters: MutunChapter[] = chapters
    .filter((ch) => ch.lines.length > 0)
    .map((ch, idx) => ({
      id: `${matnId}-imp-${Date.now()}-${idx + 1}`,
      order: idx + 1,
      title: ch.title,
      subtitle: `${ch.lines.length} ${format === 'poetry' ? 'أبيات' : 'فقرات'} مستوردة`,
      lines: ch.lines,
    }));

  const totalLines = validChapters.reduce((sum, ch) => sum + ch.lines.length, 0);
  if (totalLines === 0) {
    throw new Error('لم يتم استخراج أي أبيات أو فقرات صالحة من النص المدخل.');
  }

  return { chapters: validChapters, totalLines, format };
}

/**
 * Parses JSON text supporting { format, chapters: [...] }, bare chapter array [...],
 * or { title, lines: [...] } formats.
 */
export function parseMutunJson(
  matnId: string,
  jsonText: string,
  fallbackFormat: MutunFormat
): ParsedImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText.trim());
  } catch {
    throw new Error('صيغة JSON غير صحيحة. تأكد من الأقواس والفواصل وعلامات التنصيص.');
  }

  let detectedFormat: MutunFormat = fallbackFormat;
  let rawChapters: unknown[] = [];

  if (Array.isArray(parsed)) {
    rawChapters = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (obj.format === 'poetry' || obj.format === 'prose') {
      detectedFormat = obj.format;
    }
    if (Array.isArray(obj.chapters)) {
      rawChapters = obj.chapters;
    } else if (Array.isArray(obj.lines) || Array.isArray(obj.items)) {
      rawChapters = [obj];
    }
  }

  if (!rawChapters.length) {
    throw new Error('يجب أن يحتوي ملف JSON على مصفوفة chapters أو lines.');
  }

  let globalNumber = 1;
  const chapters: MutunChapter[] = [];

  rawChapters.forEach((entry, idx) => {
    if (!entry || typeof entry !== 'object') return;
    const chObj = entry as Record<string, unknown>;
    const title =
      typeof chObj.title === 'string' && chObj.title.trim()
        ? chObj.title.trim()
        : `الباب ${idx + 1}`;
    const subtitle =
      typeof chObj.subtitle === 'string' && chObj.subtitle.trim()
        ? chObj.subtitle.trim()
        : '';

    const rawItems = Array.isArray(chObj.lines)
      ? chObj.lines
      : Array.isArray(chObj.items)
      ? chObj.items
      : [];

    const lines: MutunLine[] = [];
    for (const item of rawItems) {
      if (typeof item === 'string' && item.trim()) {
        const split =
          detectedFormat === 'poetry'
            ? splitPoetryLine(item)
            : splitProseUnit(item);
        lines.push({
          number: globalNumber++,
          label: 'label' in split ? split.label : undefined,
          sadr: split.sadr,
          ajuz: split.ajuz,
        });
      } else if (item && typeof item === 'object') {
        const lObj = item as Record<string, unknown>;
        const textField =
          typeof lObj.text === 'string' && lObj.text.trim() ? lObj.text.trim() : null;
        if (typeof lObj.sadr === 'string' && lObj.sadr.trim()) {
          lines.push({
            number: globalNumber++,
            label: typeof lObj.label === 'string' ? lObj.label.trim() : undefined,
            sadr: lObj.sadr.trim(),
            ajuz: typeof lObj.ajuz === 'string' ? lObj.ajuz.trim() : '',
          });
        } else if (textField) {
          const split =
            detectedFormat === 'poetry'
              ? splitPoetryLine(textField)
              : splitProseUnit(textField);
          lines.push({
            number: globalNumber++,
            label:
              typeof lObj.label === 'string'
                ? lObj.label.trim()
                : 'label' in split
                ? split.label
                : undefined,
            sadr: split.sadr,
            ajuz: split.ajuz,
          });
        }
      }
    }

    if (lines.length > 0) {
      chapters.push({
        id: `${matnId}-json-${Date.now()}-${idx + 1}`,
        order: chapters.length + 1,
        title,
        subtitle: subtitle || `${lines.length} ${detectedFormat === 'poetry' ? 'أبيات' : 'فقرات'}`,
        lines,
      });
    }
  });

  const totalLines = chapters.reduce((sum, ch) => sum + ch.lines.length, 0);
  if (totalLines === 0) {
    throw new Error('لم يتم العثور على أبيات أو فقرات صالحة داخل ملف JSON.');
  }

  return { chapters, totalLines, format: detectedFormat };
}

export function getJsonTemplate(format: MutunFormat, matnTitle: string): string {
  if (format === 'poetry') {
    return JSON.stringify(
      {
        title: matnTitle,
        format: 'poetry',
        chapters: [
          {
            title: 'المقدمة',
            subtitle: 'مثال لأبيات المنظومة',
            lines: [
              { sadr: 'الشطر الأول من البيت الأول', ajuz: 'الشطر الثاني من البيت الأول' },
              { sadr: 'الشطر الأول من البيت الثاني', ajuz: 'الشطر الثاني من البيت الثاني' },
            ],
          },
        ],
      },
      null,
      2
    );
  }
  return JSON.stringify(
    {
      title: matnTitle,
      format: 'prose',
      chapters: [
        {
          title: 'الباب الأول',
          subtitle: 'مثال لفقرات أو أحاديث المتن',
          lines: [
            {
              label: 'الموضع الأول',
              sadr: 'الحديث الأول: إنما الأعمال بالنيات،',
              ajuz: 'وإنما لكل امرئ ما نوى...',
            },
          ],
        },
      ],
    },
    null,
    2
  );
}
