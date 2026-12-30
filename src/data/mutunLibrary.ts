import { MatnDefinition, MutunChapter, MutunLevelId } from '../types';
import {
  NAWAQID_CHAPTERS,
  QAWAID_CHAPTERS,
  USUL_CHAPTERS,
} from './mutunTexts';
import { TUHFAT_CHAPTERS } from './tuhfatData';

export interface MutunLevelMeta {
  id: MutunLevelId;
  title: string;
  subtitle: string;
  badgeText: string;
}

export const MUTUN_LEVELS: MutunLevelMeta[] = [
  {
    id: 'preparatory',
    title: 'المستوى التمهيدي',
    subtitle: 'أصول العقيدة والتجويد المبدئي · نصوص كاملة جاهزة للحفظ والتجميع',
    badgeText: '٤ متون كاملة',
  },
  {
    id: 'level-1',
    title: 'المستوى الأول',
    subtitle: 'الأحاديث الجامعة والقراءات والفقه الأساسي للصلاة',
    badgeText: '٣ متون',
  },
  {
    id: 'level-2',
    title: 'المستوى الثاني',
    subtitle: 'تحقيق التوحيد ومصطلح الحديث وقواعد النحو',
    badgeText: '٣ متون',
  },
  {
    id: 'level-3',
    title: 'المستوى الثالث',
    subtitle: 'العقيدة السلفية وتحرير المصطلح وأصول الفقه',
    badgeText: '٣ متون',
  },
  {
    id: 'level-4-5',
    title: 'المستوى الرابع والخامس',
    subtitle: 'المطوّلات المعتمدة في أحاديث الأحكام والنحو والفقه',
    badgeText: '٤ متون',
  },
];

function makeOutlineChapters(
  matnId: string,
  items: { title: string; subtitle: string }[]
): MutunChapter[] {
  return items.map((item, idx) => ({
    id: `${matnId}-ch-${idx + 1}`,
    order: idx + 1,
    title: item.title,
    subtitle: item.subtitle,
    lines: [],
  }));
}

/**
 * Official catalog of Mutun taught at Al-Masjid An-Nabawi study circles
 * (متون طالب العلم — المسجد النبوي).
 */
export const MUTUN_LIBRARY: MatnDefinition[] = [
  // ===================== المستوى التمهيدي =====================
  {
    id: 'nawaqid-al-islam',
    title: 'نواقض الإسلام',
    fullTitle: 'نواقض الإسلام العشرة',
    author: 'الإمام محمد بن عبد الوهاب',
    discipline: 'العقيدة',
    levelId: 'preparatory',
    levelLabel: 'المستوى التمهيدي',
    format: 'prose',
    estimatedUnits: 12,
    unitLabel: 'فقرة',
    summary: 'بيان النواقض العشرة التي تُبطل الإسلام مع أدلتها من الكتاب والسنة وتحذير المسلم منها.',
    chapters: NAWAQID_CHAPTERS,
    outlineOnly: false,
  },
  {
    id: 'qawaid-al-arba',
    title: 'القواعد الأربع',
    fullTitle: 'متن القواعد الأربع في معرفة التوحيد والشرك',
    author: 'الإمام محمد بن عبد الوهاب',
    discipline: 'العقيدة',
    levelId: 'preparatory',
    levelLabel: 'المستوى التمهيدي',
    format: 'prose',
    estimatedUnits: 9,
    unitLabel: 'فقرة',
    summary: 'أربع قواعد محكمة من القرآن الكريم تميّز التوحيد الخالص عن الشرك والوسائط والشفاعة المنفية.',
    chapters: QAWAID_CHAPTERS,
    outlineOnly: false,
  },
  {
    id: 'usul-al-thalatha',
    title: 'الأصول الثلاثة',
    fullTitle: 'الأصول الثلاثة وأدلتها',
    author: 'الإمام محمد بن عبد الوهاب',
    discipline: 'العقيدة',
    levelId: 'preparatory',
    levelLabel: 'المستوى التمهيدي',
    format: 'prose',
    estimatedUnits: 20,
    unitLabel: 'فقرة',
    summary: 'الرسالة الجامعة في المسائل الأربع والثلاث ومعرفة الرب ودين الإسلام ونبيه محمد ﷺ بالأدلة.',
    chapters: USUL_CHAPTERS,
    outlineOnly: false,
  },
  {
    id: 'tuhfat-al-atfal',
    title: 'تحفة الأطفال',
    fullTitle: 'تحفة الأطفال والغلمان في تجويد القرآن',
    author: 'الشيخ سليمان الجمزوري',
    discipline: 'التجويد',
    levelId: 'preparatory',
    levelLabel: 'المستوى التمهيدي',
    format: 'poetry',
    estimatedUnits: 61,
    unitLabel: 'بيت',
    summary: 'المنظومة الكاملة (٦١ بيتاً) في أحكام النون والميم الساكنتين واللامات والمثلين والمدود.',
    chapters: TUHFAT_CHAPTERS,
    outlineOnly: false,
  },

  // ===================== المستوى الأول =====================
  {
    id: 'arbain-nawawiyah',
    title: 'الأربعون النووية',
    fullTitle: 'الأربعون النووية مع تتمة ابن رجب',
    author: 'الإمام يحيى بن شرف النووي',
    discipline: 'الحديث',
    levelId: 'level-1',
    levelLabel: 'المستوى الأول',
    format: 'prose',
    estimatedUnits: 42,
    unitLabel: 'حديث',
    summary: 'اثنان وأربعون حديثاً جامعة لأصول الإسلام وقواعد الدين وآدابه (جاهزة لاستيراد النص الكامل).',
    outlineOnly: true,
    chapters: makeOutlineChapters('arbain-nawawiyah', [
      { title: 'المقدمة وأحاديث النية ومراتب الدين', subtitle: 'الأحاديث ١ – ٧ (الأعمال بالنيات، جبريل، الدين النصيحة)' },
      { title: 'أحاديث الحلال والحرام والآداب الجامعة', subtitle: 'الأحاديث ٨ – ١٦ (أمرت أن أقاتل، دع ما يريبك، لا تغضب)' },
      { title: 'أحاديث الإحسان والتقوى والمراقبة', subtitle: 'الأحاديث ١٧ – ٢٥ (كتب الإحسان، اتق الله، يا عبادي إني حرمت الظلم)' },
      { title: 'أحاديث الصدقة والعدل وحفظ اللسان', subtitle: 'الأحاديث ٢٦ – ٣٤ (كل سلامى، البر حسن الخلق، من رأى منكم منكراً)' },
      { title: 'أحاديث الأخوة والزهد والقبول والمغفرة', subtitle: 'الأحاديث ٣٥ – ٤٢ (لا تحاسدوا، كن في الدنيا، يا ابن آدم)' },
    ]),
  },
  {
    id: 'muqaddimah-jazariyah',
    title: 'المقدمة الجزرية',
    fullTitle: 'المقدمة فيما يجب على قارئ القرآن أن يعلمه',
    author: 'الإمام محمد بن الجزري',
    discipline: 'التجويد',
    levelId: 'level-1',
    levelLabel: 'المستوى الأول',
    format: 'poetry',
    estimatedUnits: 109,
    unitLabel: 'بيت',
    summary: 'أشهر منظومة جامعة في مخارج الحروف وصفاتها والوقف والابتداء والمقطوع والموصول والرسم.',
    outlineOnly: true,
    chapters: makeOutlineChapters('muqaddimah-jazariyah', [
      { title: 'المقدمة ومخارج الحروف', subtitle: 'بيان المخارج السبعة عشر ومواضعها' },
      { title: 'صفات الحروف والتجويد والترقيق والتفخيم', subtitle: 'الصفات التي لها ضد والتي لا ضد لها وحكم الراءات واللامات' },
      { title: 'الضاد والظاء والنون والميم المشددتين والمدود', subtitle: 'التمييز بين الضاد والظاء وأحكام الغنة والمد والقصر' },
      { title: 'الوقف والابتداء والمقطوع والموصول والتاءات', subtitle: 'معرفة الوقوف ورسم المصحف العثماني وهمز الوصل' },
      { title: 'الوقف على أواخر الكلم والخاتمة', subtitle: 'الروم والإشمام وختام المنظومة' },
    ]),
  },
  {
    id: 'shurut-al-salah',
    title: 'شروط الصلاة وأركانها وواجباتها',
    fullTitle: 'شروط الصلاة وأركانها وواجباتها',
    author: 'الإمام محمد بن عبد الوهاب',
    discipline: 'الفقه',
    levelId: 'level-1',
    levelLabel: 'المستوى الأول',
    format: 'prose',
    estimatedUnits: 32,
    unitLabel: 'فقرة',
    summary: 'متن مختصر متقن في شروط الصلاة التسعة وأركانها الأربعة عشر وواجباتها الثمانية وشرح الفاتحة والتشهد.',
    outlineOnly: true,
    chapters: makeOutlineChapters('shurut-al-salah', [
      { title: 'شروط الصلاة التسعة', subtitle: 'الإسلام والعقل والتمييز ورفع الحدث وإزالة النجاسة وستر العورة' },
      { title: 'أركان الصلاة الأربعة عشر', subtitle: 'القيام مع القدرة وتكبيرة الإحرام والفاتحة والركوع والسجود' },
      { title: 'واجبات الصلاة الثمانية', subtitle: 'التكبيرات والتسميع والتحميد والتشهد الأول والجلوس له' },
      { title: 'معاني الفاتحة والتشهد والصلاة الإبراهيمية', subtitle: 'تأملات في أذكار الصلاة وسننها وأدعيتها' },
    ]),
  },

  // ===================== المستوى الثاني =====================
  {
    id: 'kitab-al-tawhid',
    title: 'كتاب التوحيد',
    fullTitle: 'كتاب التوحيد الذي هو حق الله على العبيد',
    author: 'الإمام محمد بن عبد الوهاب',
    discipline: 'العقيدة',
    levelId: 'level-2',
    levelLabel: 'المستوى الثاني',
    format: 'prose',
    estimatedUnits: 67,
    unitLabel: 'باب',
    summary: 'العمدة في تحقيق توحيد الألوهية والأسماء والصفات والتحذير من الشرك الأكبر والأصغر ووسائله.',
    outlineOnly: true,
    chapters: makeOutlineChapters('kitab-al-tawhid', [
      { title: 'أبواب فضل التوحيد وتحقيقه والخوف من الشرك', subtitle: 'الأبواب ١ – ١٥ (حقيقة التوحيد، الرقى، التمائم، الذبح لغير الله)' },
      { title: 'أبواب النذر والاستعاذة والاستغاثة والشفاعة', subtitle: 'الأبواب ١٦ – ٣٠ (الغلو في الصالحين، سد الذرائع، السحر، التنجيم)' },
      { title: 'أبواب أعمال القلوب وتوحيد الربوبية والطاعة', subtitle: 'الأبواب ٣١ – ٤٥ (المحبة، الخوف، التوكل، الصبر، إطاعة العلماء والأمراء)' },
      { title: 'أبواب الألفاظ المنافية للتوحيد وحفظ الجناب', subtitle: 'الأبواب ٤٦ – ٦٧ (كفر النعمة، الحلف بغير الله، ما شاء الله وشئت، حماية المصطفى جناب التوحيد)' },
    ]),
  },
  {
    id: 'bayquniyah',
    title: 'المنظومة البيقونية',
    fullTitle: 'المنظومة البيقونية في مصطلح الحديث',
    author: 'الإمام عمر بن محمد البيقوني',
    discipline: 'مصطلح الحديث',
    levelId: 'level-2',
    levelLabel: 'المستوى الثاني',
    format: 'poetry',
    estimatedUnits: 34,
    unitLabel: 'بيت',
    summary: 'منظومة رشيقة من ٣٤ بيتاً في أهم مصطلحات علوم الحديث من الصحيح والحسن والضعيف والمرفوع والموقوف.',
    outlineOnly: true,
    chapters: makeOutlineChapters('bayquniyah', [
      { title: 'المقدمة وأقسام الحديث الأصلية', subtitle: 'الصحيح، الحسن، الضعيف، المرفوع، المقطوع، المسند، المتصل' },
      { title: 'أقسام الإسناد والاتصال والعلل', subtitle: 'المسلسل، العزيز، المشهور، المعنعن، المبهم، العالي والنازل' },
      { title: 'الحديث المردود وأنواع الانقطاع', subtitle: 'الموقوف، المرسل، الغريب، المنقطع، المعضل، المدلس، الشاذ' },
      { title: 'المعلل والمضطرب والموضوع والخاتمة', subtitle: 'المقلوب، الفرد، المعلل، المضطرب، المدرج، المدبج، المنكر، المتروك، الموضوع' },
    ]),
  },
  {
    id: 'ajurrumiyah',
    title: 'المقدمة الآجرومية',
    fullTitle: 'المقدمة الآجرومية في مبادئ علم العربية',
    author: 'الإمام محمد بن داود الصنهاجي (ابن آجروم)',
    discipline: 'النحو',
    levelId: 'level-2',
    levelLabel: 'المستوى الثاني',
    format: 'prose',
    estimatedUnits: 26,
    unitLabel: 'باب',
    summary: 'المتن التأسيسي الأول في علم النحو: الكلام، الإعراب وعلاماته، الأفعال، المرفوعات، المنصوبات، والمخفوضات.',
    outlineOnly: true,
    chapters: makeOutlineChapters('ajurrumiyah', [
      { title: 'باب الكلام والإعراب وعلاماته', subtitle: 'أنواع الكلام، علامات الرفع والنصب والخفض والجزم' },
      { title: 'باب الأفعال ومرفوعات الأسماء', subtitle: 'الفاعل، نائب الفاعل، المبتدأ والخبر، النواسخ، النعت والعطف والتوكيد والبدل' },
      { title: 'باب منصوبات الأسماء', subtitle: 'المفعول به، المصدر، الظرف، الحال، التمييز، الاستثناء، لا النافية، المنادى' },
      { title: 'باب مخفوضات الأسماء', subtitle: 'المخفوض بالحرف، وبالإضافة، وبالتبعية للمخفوض' },
    ]),
  },

  // ===================== المستوى الثالث =====================
  {
    id: 'aqidah-wasitiyah',
    title: 'العقيدة الواسطية',
    fullTitle: 'العقيدة الواسطية في اعتقاد أهل السنة والجماعة',
    author: 'شيخ الإسلام ابن تيمية',
    discipline: 'العقيدة',
    levelId: 'level-3',
    levelLabel: 'المستوى الثالث',
    format: 'prose',
    estimatedUnits: 38,
    unitLabel: 'فصل',
    summary: 'دستور معتقد أهل السنة والجماعة في توحيد الأسماء والصفات والإيمان باليوم الآخر والقدر والصحابة والأخلاق.',
    outlineOnly: true,
    chapters: makeOutlineChapters('aqidah-wasitiyah', [
      { title: 'مقدمة أهل السنة وقواعد الأسماء والصفات', subtitle: 'الإثبات بلا تمثيل والتنزيه بلا تعطيل من الكتاب والسنة' },
      { title: 'فصول الإيمان بالقرآن والرؤية واليوم الآخر والقدر', subtitle: 'كلام الله، رؤية المؤمنين لربهم، الشفاعة والحوض والصراط، مراتب القدر' },
      { title: 'فصول الإيمان وموقف أهل السنة من الصحابة والكرامات', subtitle: 'حقيقة الإيمان، عدالة الصحابة، آل البيت، كرامات الأولياء' },
      { title: 'طريق أهل السنة والأخلاق والمنهج', subtitle: 'الأمر بالمعروف، الجهاد، الصبر، محاسن الأخلاق، وسطية أهل السنة' },
    ]),
  },
  {
    id: 'nukhbat-al-fikar',
    title: 'نخبة الفكر',
    fullTitle: 'نخبة الفكر في مصطلح أهل الأثر',
    author: 'الحافظ ابن حجر العسقلاني',
    discipline: 'مصطلح الحديث',
    levelId: 'level-3',
    levelLabel: 'المستوى الثالث',
    format: 'prose',
    estimatedUnits: 24,
    unitLabel: 'فصل',
    summary: 'تحرير دقيق ومبتكر لتقسيم الأخبار وأسباب القبول والرد ومعرفة الرواة وطبقاتهم وأحوالهم.',
    outlineOnly: true,
    chapters: makeOutlineChapters('nukhbat-al-fikar', [
      { title: 'الخبر باعتبار طرق وصوله إلينا', subtitle: 'المتواتر والآحاد: المشهور والعزيز والغريب' },
      { title: 'الخبر باعتبار القبول والرد وأقسام الصحيح والحسن', subtitle: 'الصحيح لذاته ولغيره، الحسن، زيادة الثقة، الشاذ والمحفوظ' },
      { title: 'الرد بسبب السقط في الإسناد أو الطعن في الراوي', subtitle: 'المعلق، المرسل، المعضل، المنقطع، المدلس، الموضوع، المتروك، المعلل' },
      { title: 'معرفة الإسناد والمتن وطبقات الرواة والجرح والتعديل', subtitle: 'العالي والنازل، الصحابة والتابعون، مراتب الجرح والتعديل، الأسماء والكنى' },
    ]),
  },
  {
    id: 'waraqat',
    title: 'الورقات في أصول الفقه',
    fullTitle: 'الورقات في أصول الفقه',
    author: 'إمام الحرمين الجويني',
    discipline: 'أصول الفقه',
    levelId: 'level-3',
    levelLabel: 'المستوى الثالث',
    format: 'prose',
    estimatedUnits: 20,
    unitLabel: 'باب',
    summary: 'المدخل الأصيل إلى علم أصول الفقه: الأحكام التكليفية، دلالات الألفاظ، النسخ، السنة، الإجماع، القياس، والاجتهاد.',
    outlineOnly: true,
    chapters: makeOutlineChapters('waraqat', [
      { title: 'تعريف أصول الفقه والأحكام التكليفية', subtitle: 'الواجب والمندوب والمباح والمحظور والمكروه والصحيح والباطل' },
      { title: 'أبواب الكلام والأمر والنهي والعام والخاص', subtitle: 'الحقيقة والمجاز، المطلق والمقيد، المجمل والمبين، النص والظاهر' },
      { title: 'أبواب الأفعال والنسخ والتعارض والإجماع', subtitle: 'أفعال النبي ﷺ، أحكام النسخ، شروط الإجماع، الأخبار' },
      { title: 'أبواب القياس والحظر والإباحة والاجتهاد والتقليد', subtitle: 'أقسام القياس، الاستصحاب، ترتيب الأدلة، شروط المفتي والمستفتي' },
    ]),
  },

  // ===================== المستوى الرابع والخامس =====================
  {
    id: 'umdat-al-ahkam',
    title: 'عمدة الأحكام',
    fullTitle: 'عمدة الأحكام من كلام خير الأنام ﷺ',
    author: 'الحافظ عبد الغني المقدسي',
    discipline: 'الحديث الفقهي',
    levelId: 'level-4-5',
    levelLabel: 'المستوى الرابع والخامس',
    format: 'prose',
    estimatedUnits: 430,
    unitLabel: 'حديث',
    summary: 'أحاديث الأحكام المتفق عليها بين البخاري ومسلم مرتبة على أبواب الفقه من الطهارة إلى الإقرار والعتق.',
    outlineOnly: true,
    chapters: makeOutlineChapters('umdat-al-ahkam', [
      { title: 'كتاب الطهارة وكتاب الصلاة', subtitle: 'الوضوء، الغسل، التيمم، المواقيت، الأذان، صفة الصلاة، الجمعة والعيدين' },
      { title: 'كتب الجنائز والزكاة والصيام والحج', subtitle: 'أحكام الموتى، أنصبة الزكاة، الصوم والاعتكاف، المناسك' },
      { title: 'كتب البيوع والنكاح والطلاق والرضاع', subtitle: 'الربا، الخيار، الرهن، الشفعة، الصداق، اللعان، العدد' },
      { title: 'كتب القصاص والحدود والأيمان والأطعمة والعتق', subtitle: 'الديات، الحدود، النذور، الصيد والذبائح، القضاء والجامع' },
    ]),
  },
  {
    id: 'alfiyyat-ibn-malik',
    title: 'ألفية ابن مالك',
    fullTitle: 'الخلاصة في النحو والتصريف (ألفية ابن مالك)',
    author: 'الإمام محمد بن عبد الله بن مالك',
    discipline: 'النحو والصرف',
    levelId: 'level-4-5',
    levelLabel: 'المستوى الرابع والخامس',
    format: 'poetry',
    estimatedUnits: 1002,
    unitLabel: 'بيت',
    summary: 'أشهر منظومة في علوم النحو والصرف في تاريخ العربية في قرابة ألف بيت محكمة ومستوعبة.',
    outlineOnly: true,
    chapters: makeOutlineChapters('alfiyyat-ibn-malik', [
      { title: 'الكلام والمعرب والمبني والنكرة والمعرفة', subtitle: 'الأسماء الموصولة، العلم، الإشارة، المعرّف بأداة التعريف' },
      { title: 'الابتداء والنواسخ والفاعل والمفاعيل', subtitle: 'كان وأخواتها، إن وأخواتها، ظن، الفاعل، التنازع، المفعول به والمطلق والظرف' },
      { title: 'الحال والتمييز وحروف الجر والإضافة والتوابع', subtitle: 'الاستثناء، النداء، النعت، التوكيد، العطف، البدل' },
      { title: 'الممنوع من الصرف وإعراب الفعل والتصريف', subtitle: 'العوامل والجوازم، التثنية والجمع، التصغير، النسب، الإعلال والإبدال' },
    ]),
  },
  {
    id: 'zad-al-mustaqni',
    title: 'زاد المستقنع',
    fullTitle: 'زاد المستقنع في اختصار المقنع',
    author: 'العلامة موسى بن أحمد الحجاوي',
    discipline: 'الفقه الحنبلي',
    levelId: 'level-4-5',
    levelLabel: 'المستوى الرابع والخامس',
    format: 'prose',
    estimatedUnits: 31,
    unitLabel: 'كتاب',
    summary: 'المتن المعتمد في الفقه الحنبلي مختصراً من المقنع على القول الراجح في المذهب، من الطهارة إلى الإقرار.',
    outlineOnly: true,
    chapters: makeOutlineChapters('zad-al-mustaqni', [
      { title: 'ربع العبادات', subtitle: 'الطهارة، الصلاة، الجنائز، الزكاة، الصيام، المناسك، الجهاد' },
      { title: 'ربع المعاملات', subtitle: 'البيع، الربا، الرهن، الحجر، الوكالة، الشركة، الإجارة، الوقف، الوصايا، الفرائض' },
      { title: 'ربع الأنكحة والطلاق والرضاع', subtitle: 'النكاح، الصداق، الخلع، الطلاق، الرجعة، الظهار، اللعان، العدد، النفقات' },
      { title: 'ربع الجنايات والحدود والقضاء والشهادات', subtitle: 'الجنايات، الديات، الحدود، الأطعمة، الأيمان، القضاء، الشهادات، الإقرار' },
    ]),
  },
  {
    id: 'bulugh-al-maram',
    title: 'بلوغ المرام',
    fullTitle: 'بلوغ المرام من أدلة الأحكام',
    author: 'الحافظ ابن حجر العسقلاني',
    discipline: 'الحديث الفقهي',
    levelId: 'level-4-5',
    levelLabel: 'المستوى الرابع والخامس',
    format: 'prose',
    estimatedUnits: 1596,
    unitLabel: 'حديث',
    summary: 'موسوعة أدلة الأحكام الحديثية مع بيان المخرّجين ودرجة الحديث وختمها بكتاب الجامع في الآداب والأذكار.',
    outlineOnly: true,
    chapters: makeOutlineChapters('bulugh-al-maram', [
      { title: 'كتب الطهارة والصلاة والجنائز', subtitle: 'المياه، الآنية، نواقض الوضوء، المواقيت، الأذان، صفة الصلاة، صلاة الجماعة والجمعة' },
      { title: 'كتب الزكاة والصيام والحج', subtitle: 'الصدقات، زكاة الفطر، الصوم، ليلة القدر، المواقيت، الفدية، دخول مكة' },
      { title: 'كتب البيوع والنكاح والجنايات والحدود', subtitle: 'البيوع، الخيار، الربا، الشروط في النكاح، القصاص، الديات، الحدود، الجهاد' },
      { title: 'كتب الأطعمة والأيمان والقضاء والعتق والجامع', subtitle: 'الصيد والذبائح، الدعاوى والبينات، الأدب والبر والصلة والزهد والذكر والدعاء' },
    ]),
  },
];

/**
 * Resolve the active Matn's effective chapters & format (merging user-imported custom text if present).
 */
export function resolveMatnContent(
  matn: MatnDefinition,
  customMutunData?: Record<string, { chapters: MutunChapter[]; format: 'poetry' | 'prose'; importedAt: string }>
): {
  chapters: MutunChapter[];
  format: 'poetry' | 'prose';
  isCustom: boolean;
  importedAt?: string;
  totalUnits: number;
  hasPlayableContent: boolean;
} {
  const custom = customMutunData?.[matn.id];
  const chapters = custom?.chapters?.length ? custom.chapters : matn.chapters;
  const format = custom?.format ?? matn.format;
  const totalUnits = chapters.reduce((sum, ch) => sum + ch.lines.length, 0);
  return {
    chapters,
    format,
    isCustom: Boolean(custom?.chapters?.length),
    importedAt: custom?.importedAt,
    totalUnits,
    hasPlayableContent: totalUnits > 0,
  };
}

export function getUnitRatingKey(
  matnId: string,
  chapterId: string,
  lineNumber: number
): string {
  return `${matnId}:${chapterId}:${lineNumber}`;
}
