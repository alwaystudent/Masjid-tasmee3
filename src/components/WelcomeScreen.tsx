import { ArrowLeft, BookOpen } from 'lucide-react';
import { BrandMark } from './BrandMark';

const HERO_IMAGE_SRC = '/src/assets/images/welcome_courtyard_arch_1798617572365.jpg';

interface WelcomeScreenProps {
  onStartOnboarding: () => void;
  onBrowseLibrary: () => void;
}

export function WelcomeScreen({
  onStartOnboarding,
  onBrowseLibrary,
}: WelcomeScreenProps) {
  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-[#FAF7F0] flex flex-col">
      {/* Quiet Single-Row Top Bar */}
      <header className="w-full px-5 sm:px-10 h-16 border-b border-[#E8E0CE]/80 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <BrandMark className="w-7 h-7 shrink-0" />
          <span className="font-amiri text-2xl font-bold leading-none text-[#09382D] whitespace-nowrap">
            المُثبِّت
          </span>
        </div>

        <button
          type="button"
          onClick={onBrowseLibrary}
          className="text-sm font-medium text-[#4A5751] hover:text-[#09382D] hover:underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          تصفح المكتبة
        </button>
      </header>

      {/* Main Centered Editorial Split */}
      <main className="flex-1 w-full flex flex-col justify-center">
        <div className="w-full max-w-[76rem] mx-auto px-5 sm:px-10 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Editorial Copy & Primary CTA */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6 text-right">
              <p className="text-xs sm:text-sm font-semibold text-[#8F6B29]">
                حفظ القرآن الكريم · المتون العلمية · منهجية المسجد النبوي
              </p>

              <h1 className="font-amiri text-[clamp(2rem,4.2vw,3.35rem)] font-bold text-[#09382D] leading-[1.28] text-balance">
                المُثبِّت — لحفظ وتثبيت القرآن الكريم والمتون العلمية
              </h1>

              <p className="text-base sm:text-lg text-[#4A5751] leading-[1.85] max-w-xl">
                منهجية عملية تجمع بين الحفظ الجديد، والربط التراكمي، والمراجعة
                المنتظمة على طريقة حلقات المسجد النبوي.
              </p>

              {/* ONE clear primary CTA + secondary link */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={onStartOnboarding}
                  className="w-full sm:w-auto min-h-[52px] px-7 py-3 rounded-xl bg-[#0E4D3E] text-[#FFFCF7] text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2.5 hover:bg-[#146350] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>ابدأ بتحديد مستواك وبناء خطتك</span>
                  <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onBrowseLibrary}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#4A5751] hover:text-[#09382D] underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>تصفح السور والمتون مباشرة</span>
                </button>
              </div>
            </div>

            {/* Serene Architectural Courtyard Image */}
            <div className="lg:col-span-6 flex">
              <div className="relative w-full min-h-[240px] sm:min-h-[320px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-[#E2D8C3] bg-gradient-to-br from-[#0E4D3E] via-[#09382D] to-[#2B4239]">
                <img
                  src={HERO_IMAGE_SRC}
                  alt="رواق مشرق مستلهم من عمارة المسجد النبوي وأقواسه الزمردية"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#09382D]/65 via-[#09382D]/10 to-transparent pointer-events-none"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-[#FFFCF7]">
                  <p className="font-amiri text-lg sm:text-xl leading-relaxed">
                    «تعاهدوا القرآن، فوالذي نفسي بيده لهو أشد تفلتاً من الإبل في عقلها»
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quiet 3-Pillar Methodology Strip (No Nested Card Boxes) */}
          <div className="mt-12 sm:mt-16 pt-8 border-t border-[#E2D8C3] grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="space-y-1.5">
              <h2 className="font-amiri text-xl font-bold text-[#09382D]">
                ١. الحفظ الجديد
              </h2>
              <p className="text-sm text-[#4A5751] leading-relaxed">
                مقدار يومي مضبوط بالصفحات أو السور أو الآيات أو الأبيات مع تكرار وإخفاء تدريجي.
              </p>
            </div>
            <div className="space-y-1.5">
              <h2 className="font-amiri text-xl font-bold text-[#09382D]">
                ٢. الربط التراكمي
              </h2>
              <p className="text-sm text-[#4A5751] leading-relaxed">
                تجميع المحفوظ القريب تلقائياً لترسيخ الترابط بين الآيات وأبواب المتون قبل التقدم.
              </p>
            </div>
            <div className="space-y-1.5">
              <h2 className="font-amiri text-xl font-bold text-[#09382D]">
                ٣. المراجعة المنتظمة
              </h2>
              <p className="text-sm text-[#4A5751] leading-relaxed">
                دورة مراجعة هادئة ومستمرة تبقي القرآن الكريم والمتون المحفوظة ثابتة في الصدر.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
