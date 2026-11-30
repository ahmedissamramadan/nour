// ملخص تقييم RAG. يتم تحديثه بعد تشغيل `npm run eval`.
// آخر تشغيل: نوفمبر 2026 — مجموعة اختبار داخلية من 130 سؤال.
export const EVAL_SUMMARY = {
  questions: 130,
  answerable: 105,
  refusal: 25,
  top1: 100,
  top3: 100,
  refusalCorrect: 100,
  falseRefusals: 0,
  falseAnswers: 0,
  date: 'نوفمبر 2026',
  report: 'out/eval-report.md',
  results: 'out/eval-results.json'
};
