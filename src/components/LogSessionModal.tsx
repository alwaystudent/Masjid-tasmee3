import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  AppMode,
  QUALITY_LABELS,
  QualityRating,
  SessionRecord,
  TRACK_LABELS,
  TrackKey,
  toArabicDigits,
} from '../types';

interface LogSessionModalProps {
  open: boolean;
  mode: AppMode;
  defaultTitle: string;
  onClose: () => void;
  onSubmit: (session: Omit<SessionRecord, 'id' | 'dateLabel'>) => void;
}

export function LogSessionModal({
  open,
  mode,
  defaultTitle,
  onClose,
  onSubmit,
}: LogSessionModalProps) {
  const [track, setTrack] = useState<TrackKey>('new_mem');
  const [title, setTitle] = useState(defaultTitle);
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [quality, setQuality] = useState<QualityRating>('mastered');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (open) {
      setTitle(defaultTitle);
      setNote('');
      setDurationMinutes(20);
      setQuality('mastered');
    }
  }, [open, defaultTitle]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedTitle = title.trim();
    if (!cleanedTitle) return;
    onSubmit({
      mode,
      track,
      title: cleanedTitle,
      durationMinutes: Math.max(1, Math.min(240, Number(durationMinutes) || 15)),
      quality,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#072B22]/55 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[min(100%,34rem)] max-h-[92dvh] overflow-y-auto rounded-t-2xl sm:rounded-xl bg-[#FFFCF7] border border-[#E5DCC9] shadow-xl">
        <div className="sticky top-0 z-10 bg-[#FFFCF7] px-5 py-4 sm:px-6 border-b border-[#EAE2D1] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-medium text-[#8F6B29]">
              {mode === 'quran' ? 'مسار القرآن الكريم' : 'مسار المتون العلمية'}
            </div>
            <h2
              id="log-modal-title"
              className="font-amiri type-card-title font-bold text-[#09382D]"
            >
              تسجيل جلسة حفظ أو مراجعة
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="min-w-[44px] min-h-[44px] rounded-lg flex items-center justify-center text-[#4A5751] hover:bg-[#EFE8D8] hover:text-[#09382D] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 pb-safe">
          {/* Track selection */}
          <div>
            <label className="block text-xs font-semibold text-[#4A5751] mb-2">
              نوع المسار
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(['new_mem', 'near_review', 'far_review'] as TrackKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTrack(key)}
                  aria-pressed={track === key}
                  className={`min-h-[44px] py-2 px-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                    track === key
                      ? 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                      : 'bg-[#FAF7F0] border-[#E0D6C2] text-[#4A5751] hover:border-[#0E4D3E]/50'
                  }`}
                >
                  {TRACK_LABELS[key]}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label
              htmlFor="session-title"
              className="block text-xs font-semibold text-[#4A5751] mb-1.5"
            >
              المقرر المسمّع أو المراجع
            </label>
            <input
              id="session-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                mode === 'quran'
                  ? 'مثال: سورة الملك — الصفحة ٥٦٢'
                  : 'مثال: تحفة الأطفال — باب النون الساكنة'
              }
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#FAF7F0] border border-[#DFD5C0] text-sm text-[#1C2521] placeholder:text-[#8E9690] focus:outline-none focus:ring-2 focus:ring-[#0E4D3E]/40 focus:border-[#0E4D3E]"
            />
          </div>

          {/* Duration & Quality */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="session-duration"
                className="block text-xs font-semibold text-[#4A5751] mb-1.5"
              >
                المدة (بالدقائق):{' '}
                <span className="tabular-nums text-[#09382D]">
                  {toArabicDigits(durationMinutes)} د
                </span>
              </label>
              <input
                id="session-duration"
                type="number"
                min={1}
                max={240}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#FAF7F0] border border-[#DFD5C0] text-sm text-[#1C2521] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0E4D3E]/40 focus:border-[#0E4D3E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A5751] mb-1.5">
                مستوى الإتقان
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['mastered', 'good', 'needs_review'] as QualityRating[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuality(q)}
                    aria-pressed={quality === q}
                    className={`min-h-[44px] py-2 px-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                      quality === q
                        ? q === 'needs_review'
                          ? 'bg-[#F6EFE0] border-[#B3893B] text-[#7A5920]'
                          : 'bg-[#0E4D3E] border-[#0E4D3E] text-[#FFFCF7]'
                        : 'bg-[#FAF7F0] border-[#E0D6C2] text-[#4A5751]'
                    }`}
                  >
                    {QUALITY_LABELS[q]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Note */}
          <div>
            <label
              htmlFor="session-note"
              className="block text-xs font-semibold text-[#4A5751] mb-1.5"
            >
              ملاحظات وتنبيهات المتشابهات (اختياري)
            </label>
            <textarea
              id="session-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="موضع التوقف، الكلمات التي تحتاج تثبيتاً، أو رابط السورة السابقة..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F0] border border-[#DFD5C0] text-sm text-[#1C2521] placeholder:text-[#8E9690] focus:outline-none focus:ring-2 focus:ring-[#0E4D3E]/40 focus:border-[#0E4D3E] resize-none"
            />
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold text-[#4A5751] hover:bg-[#EFE8D8] transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-sm font-semibold hover:bg-[#146350] transition-colors cursor-pointer"
            >
              حفظ الجلسة
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
