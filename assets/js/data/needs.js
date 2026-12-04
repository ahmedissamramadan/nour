// أسئلة معرفة الاحتياج: قيم ثابتة بس، من غير أي سؤال شخصي أو حساس.
export const NEEDS_QUESTIONS = [
  { key: 'workType', title: 'شغلك إيه؟', options: [
    ['employee', 'موظف', 'شغال في شركة أو جهة'],
    ['freelancer', 'فريلانسر', 'بشتغل لحسابي مع عملاء'],
    ['owner', 'صاحب شغل', 'عندي مشروع أو شركة'],
    ['student', 'طالب', 'لسه بتعلم'],
    ['other', 'حاجة تانية', '']
  ] },
  { key: 'goal', title: 'عايز تعمل إيه بالـAI؟', options: [
    ['save_time', 'أوفّر وقت', 'أخلّص الشغل المتكرر أسرع'],
    ['grow_business', 'أكبّر شغلي', 'عملاء ومبيعات أكتر'],
    ['build_product', 'أبني حاجة', 'موقع أو أداة أو منتج'],
    ['learn_skill', 'أتعلم مهارة', 'أفهم وأستخدم صح'],
    ['explore', 'بستكشف', 'لسه بجرّب']
  ] },
  { key: 'businessStage', title: 'عندك مشروع أو شغل بتشتغل عليه؟', options: [
    ['none', 'لا', 'مفيش مشروع'],
    ['idea', 'فكرة', 'لسه ما بدأتش'],
    ['running', 'شغّال', 'بيبيع أو بيخدم عملاء'],
    ['growing', 'بيكبر', 'محتاج أنظّمه وأوسّعه']
  ] },
  { key: 'skillLevel', title: 'مستواك مع AI؟', options: [
    ['beginner', 'مبتدئ', 'لسه بجرّب'],
    ['some', 'جرّبت شوية', 'بستخدمه أحيانًا'],
    ['regular', 'بستخدمه كل يوم', 'في شغلي'],
    ['advanced', 'متقدم', 'بكتب برومبتات وأتمتة']
  ] },
  { key: 'blocker', title: 'إيه أكتر حاجة بتعطلك؟', options: [
    ['dont_know_start', 'مش عارف أبدأ منين', ''],
    ['no_time', 'مفيش وقت', ''],
    ['quality', 'النتيجة مش بالجودة اللي عايزها', ''],
    ['tools_choice', 'محتار في الأدوات', ''],
    ['need_implement', 'محتاج حد ينفّذ معايا', '']
  ] }
];

export const NEEDS_ENUM = Object.fromEntries(NEEDS_QUESTIONS.map((q) => [q.key, q.options.map((o) => o[0])]));

export const SERVICES = {
  automation: { label: 'أتمتة الشغل', why: 'نربط أدواتك ونخلّص المهام المتكررة لوحدها.', icon: 'wrench' },
  website: { label: 'موقع أو صفحة هبوط', why: 'نبني لك واجهة تعرض شغلك وتستقبل العملاء.', icon: 'layout' },
  design: { label: 'تصميم وهوية', why: 'نطلّع شكل احترافي متسق لشغلك.', icon: 'spark' },
  content: { label: 'محتوى بالـAI', why: 'نجهز لك محتوى وسكربتات وسير عمل تكتب بيها أسرع وأجود.', icon: 'edit' }
};
export const SERVICE_IDS = Object.keys(SERVICES);
export const CONTACT_METHODS = [['whatsapp', 'واتساب'], ['email', 'إيميل'], ['phone', 'مكالمة']];

export function isValidNeeds(n) {
  return !!n && NEEDS_QUESTIONS.every((q) => NEEDS_ENUM[q.key].includes(n[q.key]));
}

// الخدمة المقترحة بتتحسب من الإجابات، مش بتتسأل.
export function serviceInterest(n) {
  if (!isValidNeeds(n)) return '';
  if (n.goal === 'save_time') return 'automation';
  if (n.goal === 'build_product') return 'website';
  if (n.goal === 'grow_business') return ['running', 'growing'].includes(n.businessStage) ? 'content' : 'website';
  if (n.blocker === 'quality') return 'design';
  if (n.blocker === 'tools_choice' || n.blocker === 'need_implement') return 'automation';
  return 'content';
}
