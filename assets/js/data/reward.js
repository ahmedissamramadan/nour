// مكافأة الكتاب: كل الإعدادات هنا في مكان واحد.
// mode: 'redeem' = الكتاب بيتفتح بالنقاط. غيّرها لـ 'sell' لما تقرر تبيعه (بيظهر زر الشراء بدل الـredeem).
// الكتاب لسه مش منشور، فالنص في الواجهة بيقول ده صريح: الكود بيتحفظ، والكتاب بيتفتح أول ما ينزل.
// لما يبقى فيه رابط، حطه في bookUrl وهيتفتح على طول.
export const BOOK_REWARD = {
  mode: 'redeem',
  threshold: 200,          // عدد الـXP المطلوب لفتح الكتاب
  bookUrl: '',             // لما الكتاب يجهز: رابط الصفحة، وهيفتح بعد الـredeem
  sellUrl: ''              // لو mode = 'sell': رابط الشراء
};

export function bookReward(state) {
  const xp = state.progress?.xp || 0;
  const t = BOOK_REWARD.threshold;
  const r = state.profile?.bookRedeem || null;
  return {
    ...BOOK_REWARD, xp, left: Math.max(0, t - xp), pct: Math.min(100, Math.round((xp / t) * 100)),
    unlocked: xp >= t, redeemed: !!r, code: r?.code || ''
  };
}

export function makeCode() {
  const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return 'NOUR-' + [...bytes].map((b) => A[b % A.length]).join('');
}
