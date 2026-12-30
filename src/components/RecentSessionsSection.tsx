import { Trash2 } from 'lucide-react';
import {
  AppMode,
  QUALITY_LABELS,
  SessionRecord,
  TRACK_LABELS,
  toArabicDigits,
} from '../types';

interface RecentSessionsSectionProps {
  mode: AppMode;
  sessions: SessionRecord[];
  onOpenLogModal: () => void;
  onDeleteSession: (id: string) => void;
}

export function RecentSessionsSection({
  mode,
  sessions,
  onOpenLogModal,
  onDeleteSession,
}: RecentSessionsSectionProps) {
  const filteredSessions = sessions.filter((s) => s.mode === mode);
  const totalMinutes = filteredSessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  return (
    <section
      aria-labelledby="sessions-heading"
      className="w-full min-w-0 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start"
    >
      {/* Recent Sessions (8 cols on desktop, full width on mobile/tablet) */}
      <div className="lg:col-span-8 w-full min-w-0 rounded-xl bg-[#FFFCF7] border border-[#E5DCC9] overflow-hidden">
        <div className="px-4 py-4 sm:px-6 sm:py-5 border-b border-[#EAE2D1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="sessions-heading"
              className="font-amiri type-card-title font-bold text-[#09382D]"
            >
              سجل جلسات الحفظ والمراجعة الأخيرة
            </h2>
            <p className="text-xs text-[#6E7872] mt-0.5 tabular-nums">
              {toArabicDigits(filteredSessions.length)} جلسات مسجلة · بإجمالي{' '}
              {toArabicDigits(totalMinutes)} دقيقة
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLogModal}
            className="w-full sm:w-auto min-h-[44px] sm:min-h-[36px] px-4 py-2 sm:px-0 sm:py-0 rounded-lg sm:rounded-none border border-[#D4E2DC] sm:border-transparent bg-[#EBF3F0]/60 sm:bg-transparent text-xs font-semibold text-[#0E4D3E] hover:text-[#146350] sm:underline sm:underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            إضافة جلسة جديدة
          </button>
        </div>

        {filteredSessions.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-sm text-[#4A5751]">
              لا توجد جلسات مسجلة لهذا المسار بعد.
            </p>
            <button
              type="button"
              onClick={onOpenLogModal}
              className="mt-3 w-full sm:w-auto min-h-[44px] px-4 py-2 rounded-lg bg-[#0E4D3E] text-[#FFFCF7] text-xs font-semibold hover:bg-[#146350] transition-colors cursor-pointer"
            >
              تسجيل أول جلسة
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Stacked List (< 768px) — zero horizontal overflow */}
            <ul className="md:hidden divide-y divide-[#EAE2D1]">
              {filteredSessions.map((session) => (
                <li key={session.id} className="px-4 py-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm text-[#1C2521] break-words">
                        {session.title}
                      </div>
                      {session.note && (
                        <div className="text-xs text-[#6E7872] mt-1 leading-relaxed break-words">
                          {session.note}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteSession(session.id)}
                      aria-label={`حذف جلسة ${session.title}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#6E7872] hover:text-[#8A2C2C] hover:bg-[#F6ECEC] transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4A5751]">
                    <span>{TRACK_LABELS[session.track]}</span>
                    <span aria-hidden="true" className="text-[#C3B9A4]">·</span>
                    <span className="tabular-nums">{toArabicDigits(session.durationMinutes)} دقيقة</span>
                    <span aria-hidden="true" className="text-[#C3B9A4]">·</span>
                    <span
                      className={`font-semibold ${
                        session.quality === 'needs_review' ? 'text-[#8F6B29]' : 'text-[#0E4D3E]'
                      }`}
                    >
                      {QUALITY_LABELS[session.quality]}
                    </span>
                    <span aria-hidden="true" className="text-[#C3B9A4]">·</span>
                    <span className="text-[#6E7872]">{session.dateLabel}</span>
                  </div>
                </li>
              ))}
            </ul>

            {/* Tablet & Desktop Table (>= 768px) */}
            <div className="hidden md:block w-full overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="border-b border-[#EAE2D1] bg-[#F7F2E6] text-xs font-semibold text-[#4A5751]">
                    <th className="py-3 px-5">المقرّر</th>
                    <th className="py-3 px-4 whitespace-nowrap">المسار</th>
                    <th className="py-3 px-4 whitespace-nowrap">المدة</th>
                    <th className="py-3 px-4 whitespace-nowrap">الإتقان</th>
                    <th className="py-3 px-4 whitespace-nowrap">الوقت</th>
                    <th className="py-3 px-3 w-11">
                      <span className="sr-only">حذف</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE2D1] text-sm">
                  {filteredSessions.map((session) => (
                    <tr
                      key={session.id}
                      className="hover:bg-[#FAF7F0] transition-colors align-top"
                    >
                      <td className="py-3.5 px-5 min-w-0">
                        <div className="font-semibold text-[#1C2521] break-words">
                          {session.title}
                        </div>
                        {session.note && (
                          <div className="text-xs text-[#6E7872] mt-0.5 leading-relaxed break-words">
                            {session.note}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#4A5751] whitespace-nowrap">
                        {TRACK_LABELS[session.track]}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#1C2521] tabular-nums whitespace-nowrap">
                        {toArabicDigits(session.durationMinutes)} د
                      </td>
                      <td
                        className={`py-3.5 px-4 text-xs font-semibold whitespace-nowrap ${
                          session.quality === 'needs_review'
                            ? 'text-[#8F6B29]'
                            : 'text-[#0E4D3E]'
                        }`}
                      >
                        {QUALITY_LABELS[session.quality]}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#6E7872] whitespace-nowrap">
                        {session.dateLabel}
                      </td>
                      <td className="py-3.5 px-3 text-left">
                        <button
                          type="button"
                          onClick={() => onDeleteSession(session.id)}
                          aria-label={`حذف جلسة ${session.title}`}
                          className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded text-[#6E7872] hover:text-[#8A2C2C] hover:bg-[#F6ECEC] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Methodology Card (4 cols on desktop, full width below on mobile/tablet) */}
      <aside
        aria-label="منهجية ثلاثية التثبيت"
        className="lg:col-span-4 w-full min-w-0 rounded-xl bg-[#F5F0E4] border border-[#E5DCC9] p-5 sm:p-6"
      >
        <div className="text-xs font-semibold text-[#8F6B29] mb-1">
          منهجية الحلقات النبوية
        </div>
        <h3 className="font-amiri type-card-title font-bold text-[#09382D]">
          كيف تُرسَّخ المحفوظات؟
        </h3>
        <ol className="mt-4 divide-y divide-[#E2D8C3] text-sm">
          <li className="py-3">
            <div className="font-semibold text-[#09382D]">١. الجديد والربط</div>
            <p className="text-xs text-[#4A5751] mt-1 leading-relaxed">
              حفظ يسير متقن مع تكرارٍ مضبوط وربط آخر المحفوظ بأوّل اللاحق لمنع التشتت.
            </p>
          </li>
          <li className="py-3">
            <div className="font-semibold text-[#09382D]">٢. القريب التراكمي</div>
            <p className="text-xs text-[#4A5751] mt-1 leading-relaxed">
              سرد آخر ١٠ صفحات أو دمج الأبيات السابقة مع الجديدة يومياً حتى ترسخ تماماً.
            </p>
          </li>
          <li className="pt-3">
            <div className="font-semibold text-[#09382D]">٣. البعيد الدوري</div>
            <p className="text-xs text-[#4A5751] mt-1 leading-relaxed">
              دورة منتظمة على الأجزاء أو المتون السابقة تحفظ لك البناء السابق من التفلت.
            </p>
          </li>
        </ol>
      </aside>
    </section>
  );
}
