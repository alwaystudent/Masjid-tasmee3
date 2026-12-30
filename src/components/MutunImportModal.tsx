import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  FileCode2,
  FileText,
  FileUp,
  Link2,
  Loader2,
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
import {
  OFFICIAL_MUTUN_PDF_SOURCES,
  extractTextFromPdfFile,
  extractTextFromPdfUrl,
} from '../utils/pdfExtractor';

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

type ImportTab = 'pdf' | 'text' | 'json';

export function MutunImportModal({
  matn,
  isCustom,
  onClose,
  onImport,
  onRestoreDefault,
}: MutunImportModalProps) {
  const [tab, setTab] = useState<ImportTab>('pdf');
  const [format, setFormat] = useState<MutunFormat>(matn.format);
  const [proseSplitMode, setProseSplitMode] = useState<'paragraphs' | 'lines'>(
    'paragraphs'
  );
  const [importMode, setImportMode] = useState<'replace' | 'append'>('replace');
  const [rawText, setRawText] = useState('');
  const [jsonText, setJsonText] = useState('');
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  // Official PDF import states
  const [pdfUrl, setPdfUrl] = useState('');
  const [pdfFromPage, setPdfFromPage] = useState('');
  const [pdfToPage, setPdfToPage] = useState('');
  const [pdfExtracting, setPdfExtracting] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{ cur: number; total: number } | null>(
    null
  );
  const [pdfMeta, setPdfMeta] = useState<{
    sourceName: string;
    totalPages: number;
    fromPage: number;
    toPage: number;
  } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pdfInputRef = useRef<HTMLInputElement | null>(null);

  const previewState = useMemo((): {
    result: ParsedImportResult | null;
    error: string | null;
  } => {
    const input = tab === 'json' ? jsonText : rawText;
    if (!input.trim()) return { result: null, error: null };
    try {
      const result =
        tab === 'json'
          ? parseMutunJson(matn.id, input, format)
          : parseRawMutunText(matn.id, input, format, proseSplitMode);
      return { result, error: null };
    } catch (err) {
      return {
        result: null,
        error: err instanceof Error ? err.message : 'تعذر تحليل النص المدخل.',
      };
    }
  }, [tab, rawText, jsonText, matn.id, format, proseSplitMode]);

  const parsePageOptions = () => {
    const f = Number(pdfFromPage);
    const t = Number(pdfToPage);
    return {
      fromPage: Number.isFinite(f) && f >= 1 ? Math.floor(f) : undefined,
      toPage: Number.isFinite(t) && t >= 1 ? Math.floor(t) : undefined,
      onProgress: (cur: number, total: number) => setPdfProgress({ cur, total }),
    };
  };

  const handlePdfFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfExtracting(true);
    setPdfProgress(null);
    try {
      const res = await extractTextFromPdfFile(file, parsePageOptions());
      setRawText(res.text);
      setPdfMeta({
        sourceName: file.name,
        totalPages: res.totalPages,
        fromPage: res.extractedFromPage,
        toPage: res.extractedToPage,
      });
    } catch (err) {
      setPdfMeta(null);
      setFileError(
        err instanceof Error ? err.message : 'تعذر استخراج النص من ملف PDF.'
      );
    } finally {
      setPdfExtracting(false);
      setPdfProgress(null);
      e.target.value = '';
    }
  };

  const handlePdfUrlFetch = async () => {
    setFileError(null);
    if (!pdfUrl.trim()) {
      setFileError('أدخل الرابط المباشر لملف PDF الرسمي أولاً.');
      return;
    }
    setPdfExtracting(true);
    setPdfProgress(null);
    try {
      const res = await extractTextFromPdfUrl(pdfUrl, parsePageOptions());
      setRawText(res.text);
      setPdfMeta({
        sourceName: pdfUrl.trim().split('/').pop() || 'ملف PDF رسمي',
        totalPages: res.totalPages,
        fromPage: res.extractedFromPage,
        toPage: res.extractedToPage,
      });
    } catch (err) {
      setPdfMeta(null);
      setFileError(
        err instanceof Error ? err.message : 'تعذر جلب ملف PDF من الرابط.'
      );
    } finally {
      setPdfExtracting(false);
      setPdfProgress(null);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf') {
      setTab('pdf');
      await handlePdfFileSelect(e);
      return;
    }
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
    setJsonText(getJsonTemplate(format, matn.title));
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
              استورد المتن مباشرةً من ملفات PDF المنشورة على المواقع الرسمية لمتون طالب العلم بالمسجد النبوي، أو نصاً مباشراً / JSON.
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
          {/* Tabs (PDF Primary + Text + JSON) */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div
              role="tablist"
              aria-label="طريقة استيراد المتن"
              className="grid grid-cols-3 sm:inline-flex p-1 rounded-lg bg-[#EFE8D8] border border-[#E2D8C3] w-full sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'pdf'}
                onClick={() => {
                  setTab('pdf');
                  setFileError(null);
                }}
                className={`min-h-[42px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  tab === 'pdf'
                    ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                    : 'text-[#4A5751] hover:text-[#09382D]'
                }`}
              >
                <FileUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>ملف PDF رسمي</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'text'}
                onClick={() => {
                  setTab('text');
                  setFileError(null);
                }}
                className={`min-h-[42px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  tab === 'text'
                    ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                    : 'text-[#4A5751] hover:text-[#09382D]'
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>نص مباشر</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'json'}
                onClick={() => {
                  setTab('json');
                  setFileError(null);
                }}
                className={`min-h-[42px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  tab === 'json'
                    ? 'bg-[#0E4D3E] text-[#FFFCF7]'
                    : 'text-[#4A5751] hover:text-[#09382D]'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>ملف JSON</span>
              </button>
            </div>

            {tab !== 'pdf' && (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.txt,.json,application/pdf,text/plain,application/json"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full sm:w-auto min-h-[42px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#E0D6C2] bg-[#FAF7F0] text-xs font-semibold text-[#09382D] hover:bg-[#EFE8D8] cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>رفع ملف (PDF / TXT / JSON)</span>
                </button>
              </div>
            )}
          </div>

          {fileError && (
            <div
              role="alert"
              className="rounded-lg bg-[#F8ECEC] border border-[#C99191] px-3.5 py-2.5 text-xs text-[#8A2C2C] flex items-start gap-2 leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{fileError}</span>
            </div>
          )}

          {/* TAB: OFFICIAL PDF */}
          {tab === 'pdf' && (
            <div className="space-y-4">
              {/* Official Published Sources */}
              <div className="rounded-xl bg-[#FAF7F0] border border-[#E5DCC9] p-4 space-y-3">
                <div className="space-y-0.5">
                  <h3 className="text-xs font-bold text-[#09382D]">
                    ١. حمّل ملف PDF من المواقع الرسمية لمتون المسجد النبوي
                  </h3>
                  <p className="text-[11px] text-[#6E7872]">
                    افتح أحد المصادر المعتمدة لتحميل نسخة PDF الخاصة بـ «{matn.title}»، ثم ارفعها هنا لاستخراج النص تلقائياً.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {OFFICIAL_MUTUN_PDF_SOURCES.map((src) => (
                    <a
                      key={src.id}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg border border-[#DFD5C0] bg-[#FFFCF7] px-3 py-2.5 flex items-center justify-between gap-2 text-right hover:border-[#0E4D3E]/50 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#09382D] truncate">
                          {src.title}
                        </div>
                        <div className="text-[11px] text-[#6E7872] truncate">
                          {src.description}
                        </div>
                      </div>
                      <ExternalLink
                        className="w-3.5 h-3.5 text-[#0E4D3E] shrink-0"
                        aria-hidden="true"
                      />
                    </a>
                  ))}
                </div>
              </div>

              {/* Optional Page Range + PDF Upload Dropzone */}
              <div className="rounded-xl bg-[#FFFCF7] border border-dashed border-[#C7BBA2] p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
                  <label className="block space-y-1 text-right">
                    <span className="text-[11px] font-semibold text-[#4A5751]">
                      من صفحة (اختياري)
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={pdfFromPage}
                      onChange={(e) => setPdfFromPage(e.target.value)}
                      placeholder="١"
                      className="w-full min-h-[38px] px-3 rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] text-xs font-bold tabular-nums text-[#09382D]"
                    />
                  </label>
                  <label className="block space-y-1 text-right">
                    <span className="text-[11px] font-semibold text-[#4A5751]">
                      إلى صفحة (اختياري)
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={pdfToPage}
                      onChange={(e) => setPdfToPage(e.target.value)}
                      placeholder="الأخيرة"
                      className="w-full min-h-[38px] px-3 rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] text-xs font-bold tabular-nums text-[#09382D]"
                    />
                  </label>
                </div>

                <input
                  ref={pdfInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={(e) => void handlePdfFileSelect(e)}
                  className="hidden"
                />

                <div className="flex flex-col items-center text-center gap-3">
                  <button
                    type="button"
                    disabled={pdfExtracting}
                    onClick={() => pdfInputRef.current?.click()}
                    className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl bg-[#0E4D3E] text-[#FFFCF7] text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-[#146350] disabled:opacity-60 cursor-pointer"
                  >
                    {pdfExtracting ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Upload className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>
                      {pdfExtracting
                        ? 'جارٍ استخراج النص من ملف PDF...'
                        : '٢. اختر ملف PDF من جهازك'}
                    </span>
                  </button>

                  {pdfProgress && (
                    <div className="w-full max-w-xs space-y-1">
                      <div className="text-[11px] text-[#4A5751] tabular-nums">
                        معالجة الصفحة {toArabicDigits(pdfProgress.cur)} من{' '}
                        {toArabicDigits(pdfProgress.total)}
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#EAE2D1] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0E4D3E] transition-all duration-150"
                          style={{
                            width: `${Math.round(
                              (pdfProgress.cur / Math.max(1, pdfProgress.total)) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {pdfMeta && !pdfExtracting && (
                    <div className="text-xs font-semibold text-[#0E4D3E] inline-flex flex-wrap items-center justify-center gap-1.5">
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>تم استخراج النص من «{pdfMeta.sourceName}»</span>
                      <span aria-hidden="true" className="text-[#8F9992]">
                        ·
                      </span>
                      <span className="tabular-nums">
                        صفحات {toArabicDigits(pdfMeta.fromPage)} –{' '}
                        {toArabicDigits(pdfMeta.toPage)} من أصل{' '}
                        {toArabicDigits(pdfMeta.totalPages)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Direct PDF URL Fetch */}
                <div className="pt-3 border-t border-[#EAE2D1] space-y-1.5">
                  <label
                    htmlFor="official-pdf-url"
                    className="block text-[11px] font-semibold text-[#4A5751]"
                  >
                    أو أدخل رابط ملف PDF مباشر من الموقع الرسمي
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1 min-w-0">
                      <Link2
                        className="w-4 h-4 text-[#6E7872] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="official-pdf-url"
                        type="url"
                        dir="ltr"
                        value={pdfUrl}
                        onChange={(e) => setPdfUrl(e.target.value)}
                        placeholder="https://example.com/matn.pdf"
                        className="w-full min-h-[42px] pr-9 pl-3 rounded-lg border border-[#DFD5C0] bg-[#FAF7F0] text-xs text-[#1C2521] text-left"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={pdfExtracting}
                      onClick={() => void handlePdfUrlFetch()}
                      className="min-h-[42px] px-4 rounded-lg border border-[#0E4D3E]/30 bg-[#EBF3F0] text-xs font-bold text-[#09382D] hover:bg-[#DCEBE4] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                    >
                      جلب واستخراج
                    </button>
                  </div>
                </div>
              </div>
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

            {tab !== 'json' && format === 'prose' ? (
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

          {/* Input / Extracted Text Area */}
          {tab === 'pdf' && rawText.trim() && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="mutun-pdf-extracted"
                  className="text-xs font-semibold text-[#09382D]"
                >
                  النص المستخرج من PDF (يمكنك تعديله أو حذف الترويسات قبل الحفظ)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setRawText('');
                    setPdfMeta(null);
                  }}
                  className="text-xs font-semibold text-[#8A2C2C] hover:underline cursor-pointer"
                >
                  مسح النص
                </button>
              </div>
              <textarea
                id="mutun-pdf-extracted"
                rows={7}
                dir="rtl"
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                className="w-full rounded-xl border border-[#DFD5C0] bg-[#FFFCF7] p-3.5 text-sm font-amiri leading-relaxed text-[#1C2521] focus:outline-none focus:ring-2 focus:ring-[#0E4D3E]/40"
              />
            </div>
          )}

          {tab === 'text' && (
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
          )}

          {tab === 'json' && (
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
              disabled={!previewState.result || pdfExtracting}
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
