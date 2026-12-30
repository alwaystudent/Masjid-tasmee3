import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  FileCode2,
  FileText,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import { MatnDefinition, MutunFormat, toArabicDigits } from '../types';
import {
  ParsedImportResult,
  getJsonTemplate,
  parseMutunJson,
  parseRawMutunText,
} from '../utils/mutunParser';

interface MutunImportModalProps {
  matn: MatnDefinition;
  isCustom: boolean;
  onClose: () => void;
  onImport: (
    matnId: string,
    result: ParsedImportResult,
    mode: 'replace' | 'append'
  ) => void;
  onRestoreDefault: (matnId: string) => void;
}

type ImportTab = 'text' | 'json';

export function MutunImportModal({
  matn,
  isCustom,
  onClose,
  onImport,
  onRestoreDefault,
}: MutunImportModalProps) {
  const [tab, setTab] = useState<ImportTab>('text');
  const [format, setFormat] = useState<MutunFormat>(matn.format);
  const [proseSplitMode, setProseSplitMode] = useState<'paragraphs' | 'lines'>(
    'paragraphs'
  );
  const [importMode, setImportMode] = useState<'replace' | 'append'>(
    matn.outlineOnly && !isCustom ? 'replace' : 'replace'
  );
  const [rawText, setRawText] = useState('');
  const [jsonText, setJsonText] = useState('');
  const [copiedTemplate, setCopiedTemplate] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const previewState = useMemo((): {
    result: ParsedImportResult | null;
    error: string | null;
  } => {
    const input = tab === 'text' ? rawText : jsonText;
    if (!input.trim()) return { result: null, error: null };
    try {
      const result =
        tab === 'text'
          ? parseRawMutunText(matn.id, input, format, proseSplitMode)
          : parseMutunJson(matn.id, input, format);
      return { result, error: null };
    } catch (err) {
      return {
        result: null,
        error: err instanceof Error ? err.message : 'تعذر تحليل النص المدخل.',
      };
    }
  }, [tab, rawText, jsonText, matn.id, format, proseSplitMode]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      if (file.name.toLowerCase().endsWith('.json')) {
        setTab('json');
        setJsonText(content);
      } else {
        setTab('text');
        setRawText(content);
      }
    } catch {
      setFileError('تعذر قراءة الملف المحدد. جرب لصق النص مباشرة.');
    } finally {
      e.target.value = '';
    }
  };

  const handleInsertSampleJson = () => {
    const tpl = getJsonTemplate(format, matn.title);
    setJsonText(tpl);
  };

  const handleCopyTemplate = async () => {
    try {
      await navigator.clipboard.writeText(getJsonTemplate(format, matn.title));
      setCopiedTemplate(true);
      setTimeout(() => setCopiedTemplate(false), 1800);
    } catch {
      handleInsertSampleJson();
    }
  };

  const handleConfirm = () => {
    if (!previewState.result) return;
    onImport(matn.id, previewState.result, importMode);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-matn-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#09382D]/55 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-3xl max-h-[92dvh] rounded-t-2xl sm:rounded-2xl bg-[#FFFCF7] border border-[#E2D8C3] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-4 sm:px-6 border-b border-[#EAE2D1] flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#8F6B29] mb-0.5">
              استيراد نص المتن · {matn.levelLabel}
            </div>
            <h2
              id="import-matn-title"
              className="font-amiri type-card-title font-bold text-[#09382D]"
            >
              {matn.title}
            </h2>
            <p className="text-xs text-[#6E7872] mt-0.5 leading-relaxed">
              الصق النص العربي أو ارفع ملف TXT / JSON ليتم تقسيمه تلقائياً إلى أبواب{' '}
              {format === 'poetry' ? 'وأبيات شعرية' : 'وفقرات علمية'} جاهزة للتجميع التراكمي.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الاستيراد"
            className="min-w-[40px] min-h-[40px] rounded-lg border border-[#E2D8C3] flex items-center justify-center text-[#4A5751] hover:text-[#09382D] hover:bg-[#EFE8D8] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 space-y-5">
          {/* Tabs + File Upload */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div
              role="tablist"
              aria-label="طريقة استيراد المتن"
              className="grid grid-cols-2 sm:inline-flex p-1 rounded-lg bg-[#EFE8D8] border border-[#E2D8C3] w-full sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'text'}
                onClick={() => setTab('text')}
                className={`min-h-[42px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  tab === 'text'
                    ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                    : 'text-[#4A5751] hover:text-[#09382D]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>نص مباشر</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'json'}
                onClick={() => setTab('json')}
                className={`min-h-[42px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  tab === 'json'
                    ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                    : 'text-[#4A5751] hover:text-[#09382D]'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>ملف / نص JSON</span>
              </button>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.json,text/plain,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full sm:w-auto min-h-[42px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#E0D6C2] bg-[#FAF7F0] text-xs font-semibold text-[#09382D] hover:bg-[#EFE8D8] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>رفع ملف (TXT / JSON)</span>
              </button>
            </div>
          </div>

          {fileError && (
            <div className="rounded-lg bg-[#F8ECEC] border border-[#C99191] px-3.5 py-2.5 text-xs text-[#8A2C2C] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{fileError}</span>
            </div>
          )}

          {/* Format & Split Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#FAF7F0] border border-[#E5DCC9]">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#09382D]">
                طبيعة المتن
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setFormat('poetry')}
                  className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                    format === 'poetry'
                      ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                      : 'bg-[#FFFCF7] border-[#DFD5C0] text-[#4A5751]'
                  }`}
                >
                  نظم شعري (أبيات)
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('prose')}
                  className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                    format === 'prose'
                      ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                      : 'bg-[#FFFCF7] border-[#DFD5C0] text-[#4A5751]'
                  }`}
                >
                  نثر علمي (فقرات)
                </button>
              </div>
            </div>

            {tab === 'text' && format === 'prose' ? (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#09382D]">
                  طريقة فصل الفقرات
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setProseSplitMode('paragraphs')}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      proseSplitMode === 'paragraphs'
                        ? 'bg-[#F3E5C3] border-[#C9A455] text-[#6E5019]'
                        : 'bg-[#FFFCF7] border-[#DFD5C0] text-[#4A5751]'
                    }`}
                  >
                    سطر فارغ بين الفقرات
                  </button>
                  <button
                    type="button"
                    onClick={() => setProseSplitMode('lines')}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      proseSplitMode === 'lines'
                        ? 'bg-[#F3E5C3] border-[#C9A455] text-[#6E5019]'
                        : 'bg-[#FFFCF7] border-[#DFD5C0] text-[#4A5751]'
                    }`}
                  >
                    كل سطر وحدة
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#09382D]">
                  أسلوب الحفظ عند الاستيراد
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setImportMode('replace')}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      importMode === 'replace'
                        ? 'bg-[#F3E5C3] border-[#C9A455] text-[#6E5019]'
                        : 'bg-[#FFFCF7] border-[#DFD5C0] text-[#4A5751]'
                    }`}
                  >
                    استبدال المحتوى
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(matn.outlineOnly && !isCustom)}
                    onClick={() => setImportMode('append')}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      importMode === 'append'
                        ? 'bg-[#F3E5C3] border-[#C9A455] text-[#6E5019]'
                        : 'bg-[#FFFCF7] border-[#DFD5C0] text-[#4A5751]'
                    }`}
                  >
                    إضافة للأبواب الحالية
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Input Textarea */}
          {tab === 'text' ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="mutun-raw-textarea"
                  className="text-xs font-semibold text-[#09382D]"
                >
                  الصق نص «{matn.title}» هنا
                </label>
                <span className="text-[11px] text-[#6E7872]">
                  {format === 'poetry'
                    ? 'افصل الشطرين بـ «...» أو «|» أو «*» واكتب عنوان الباب في سطر يبدأ بـ «باب» أو «#»'
                    : 'اترك سطراً فارغاً بين كل فقرة/حديث، وابدأ عنوان الباب بـ «باب» أو «فصل» أو «#»'}
                </span>
              </div>
              <textarea
                id="mutun-raw-textarea"
                rows={8}
                dir="rtl"
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={
                  format === 'poetry'
                    ? 'المقدمة\nيَقُولُ رَاجِي عَفْوِ رَبٍّ سَامِعِ ... مُحَمَّدُ بْنُ الْجَزَرِيِّ الشَّافِعِي\nالْحَمْدُ لِلَّهِ وَصَلَّى اللَّهُ ... عَلَى نَبِيِّهِ وَمُصْطَفَاهُ'
                    : 'باب النية والإخلاص\n\nالحديث الأول: عن أمير المؤمنين أبي حفص عمر بن الخطاب رضي الله عنه قال: سمعت رسول الله ﷺ يقول: إنما الأعمال بالنيات...'
                }
                className="w-full rounded-xl border border-[#DFD5C0] bg-[#FFFCF7] p-3.5 text-sm font-amiri leading-relaxed text-[#1C2521] placeholder:text-[#9AA19C] focus:outline-none focus:ring-2 focus:ring-[#0E4D3E]/40"
              />
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="mutun-json-textarea"
                  className="text-xs font-semibold text-[#09382D]"
                >
                  الصق بيانات JSON المنظمة
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleInsertSampleJson}
                    className="text-xs font-semibold text-[#0E4D3E] underline underline-offset-4 cursor-pointer"
                  >
                    إدراج نموذج
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopyTemplate()}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A5751] hover:text-[#09382D] cursor-pointer"
                  >
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    <span>{copiedTemplate ? 'تم النسخ' : 'نسخ النموذج'}</span>
                  </button>
                </div>
              </div>
              <textarea
                id="mutun-json-textarea"
                rows={8}
                dir="ltr"
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                placeholder='{"format": "poetry", "chapters": [{"title": "المقدمة", "lines": [{"sadr": "...", "ajuz": "..."}]}]}'
                className="w-full rounded-xl border border-[#DFD5C0] bg-[#FAF7F0] p-3.5 text-xs font-mono leading-relaxed text-[#1C2521] placeholder:text-[#9AA19C] focus:outline-none focus:ring-2 focus:ring-[#0E4D3E]/40"
              />
            </div>
          )}

          {/* Live Validation Error or Preview */}
          {previewState.error && (
            <div
              role="alert"
              className="rounded-lg bg-[#F8ECEC] border border-[#C99191] px-3.5 py-2.5 text-xs text-[#8A2C2C] flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{previewState.error}</span>
            </div>
          )}

          {previewState.result && (
            <div className="rounded-xl bg-[#EBF3F0] border border-[#C9DFD6] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#09382D]">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#0E4D3E]" aria-hidden="true" />
                  <span>معاينة التقسيم التلقائي جاهزة</span>
                </span>
                <span className="tabular-nums text-[#0E4D3E]">
                  {toArabicDigits(previewState.result.chapters.length)} أبواب ·{' '}
                  {toArabicDigits(previewState.result.totalLines)}{' '}
                  {previewState.result.format === 'poetry' ? 'أبيات' : 'فقرات'}
                </span>
              </div>

              <div className="max-h-44 overflow-y-auto divide-y divide-[#C9DFD6] rounded-lg bg-[#FFFCF7] border border-[#D4E4DD] px-3">
                {previewState.result.chapters.map((ch) => (
                  <div key={ch.id} className="py-2.5 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2 font-semibold text-[#09382D]">
                      <span>
                        {toArabicDigits(ch.order)}. {ch.title}
                      </span>
                      <span className="tabular-nums text-[#6E7872]">
                        {toArabicDigits(ch.lines.length)}{' '}
                        {previewState.result?.format === 'poetry' ? 'أبيات' : 'فقرات'}
                      </span>
                    </div>
                    {ch.lines[0] && (
                      <div className="font-amiri text-sm text-[#4A5751] truncate">
                        {ch.lines[0].sadr}{' '}
                        {ch.lines[0].ajuz ? `❖ ${ch.lines[0].ajuz}` : ''}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3.5 sm:px-6 bg-[#FAF7F0] border-t border-[#EAE2D1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 shrink-0 pb-safe">
          <div className="flex items-center gap-2">
            {isCustom && (
              <button
                type="button"
                onClick={() => onRestoreDefault(matn.id)}
                className="w-full sm:w-auto min-h-[42px] sm:min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E0D6C2] bg-[#FFFCF7] text-xs font-semibold text-[#6E5019] hover:bg-[#F3E5C3]/60 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>استعادة الأصل</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-lg border border-[#E0D6C2] bg-[#FFFCF7] text-xs sm:text-sm font-semibold text-[#4A5751] hover:text-[#09382D] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={!previewState.result}
              onClick={handleConfirm}
              className="min-h-[44px] sm:min-h-[38px] px-5 py-2 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-xs sm:text-sm font-semibold hover:bg-[#146350] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
            >
              حفظ واستخدام في التجميع
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
