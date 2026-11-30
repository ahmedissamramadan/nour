// خيارات التخصيص في الأونبوردينج.
export const GOALS = [
  { id: 'work', label: 'أشتغل أحسن', desc: 'إيميلات، تقارير، مهام يومية', icon: 'briefcase' },
  { id: 'business', label: 'أطوّر بيزنس', desc: 'تسويق، محتوى، خدمة عملاء', icon: 'store' },
  { id: 'learn', label: 'أتعلم وأذاكر', desc: 'تلخيص، شرح، بحث', icon: 'book' },
  { id: 'curious', label: 'فضول ومعرفة', desc: 'أفهم AI من غير تعقيد', icon: 'spark' }
];

export const LEVELS = [
  { id: 'beginner', label: 'مبتدئ خالص', desc: 'لسه ببدأ من الصفر' },
  { id: 'some', label: 'جرّبت شوية', desc: 'استخدمت ChatGPT قبل كده' },
  { id: 'advanced', label: 'متقدم', desc: 'بستخدم أدوات AI في شغلي' }
];

export const USAGE = [
  { id: 'work', label: 'شغل ومكتب' },
  { id: 'content', label: 'محتوى وسوشيال' },
  { id: 'study', label: 'مذاكرة وبحث' },
  { id: 'business', label: 'بيزنس وعملاء' },
  { id: 'personal', label: 'حياة يومية' },
  { id: 'code', label: 'برمجة وتطبيقات' }
];

export const STYLES = [
  { id: 'text', label: 'نص وتفاصيل', desc: 'أقرأ وأفهم على راحتي', icon: 'edit' },
  { id: 'voice', label: 'صوت وسماع', desc: 'أسمع وأنا مشغول', icon: 'volume' },
  { id: 'practice', label: 'تطبيق عملي', desc: 'أجرب على طول', icon: 'tools' }
];

export const GOAL_LABELS = Object.fromEntries(GOALS.map((item) => [item.id, item.label]));
export const LEVEL_LABELS = Object.fromEntries(LEVELS.map((item) => [item.id, item.label]));
export const STYLE_LABELS = Object.fromEntries(STYLES.map((item) => [item.id, item.label]));
export const USAGE_LABELS = Object.fromEntries(USAGE.map((item) => [item.id, item.label]));
