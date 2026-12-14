// إشعار الخصوصية وإعدادات حفظ التقدم. نص قصير بالعامية، وقرار صريح من المستخدم.
import { icon } from './components.js';
import { syncStatus, leadStatus } from '../core/sync.js';

export function privacyBanner({ compact = false } = {}) {
  if (syncStatus().consent !== 'unset') return '';
  if (compact) {
    return `<section class="privacy-banner privacy-banner--compact" role="dialog" aria-labelledby="privacy-title">
      <div class="privacy-banner__head">${icon('shield', 18)}<strong id="privacy-title">خصوصيتك في نور</strong></div>
      <p>محادثاتك على جهازك فقط. تحب نحفظ تقدم الدروس بشكل مجهول؟</p>
      <div class="privacy-banner__actions">
        <button type="button" class="btn btn--primary" data-action="sync-yes">احفظ تقدمي</button>
        <button type="button" class="btn btn--ghost" data-action="sync-no">على جهازي بس</button>
      </div>
    </section>`;
  }
  return `<section class="privacy-banner" role="dialog" aria-labelledby="privacy-title">
    <div class="privacy-banner__head">${icon('shield', 20)}<strong id="privacy-title">خصوصيتك في نور</strong></div>
    <p>كلامك ومهامك بتفضل على جهازك. مفيش إرسال لأي حد، ومفيش حساب.</p>
    <p>ولو وافقت، بنحفظ خطوات الدروس بس بشكل مجهول عشان ميتوهش لو مسحت بيانات المتصفح، وتقدر تمسحه في أي وقت من «أنا».</p>
    <div class="privacy-banner__actions">
      <button type="button" class="btn btn--primary" data-action="sync-yes">تمام، احفظ تقدمي</button>
      <button type="button" class="btn btn--ghost" data-action="sync-no">لا، على جهازي بس</button>
    </div>
  </section>`;
}

function ago(ts) {
  if (!ts) return 'لسه';
  const mins = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (mins < 1) return 'دلوقتي';
  if (mins < 60) return `من ${mins} دقيقة`;
  const hours = Math.round(mins / 60);
  return hours < 24 ? `من ${hours} ساعة` : `من ${Math.round(hours / 24)} يوم`;
}

export function syncSection() {
  const s = syncStatus();
  const on = s.consent === 'yes';
  const line = on
    ? (s.pending ? `${s.pending} خطوة مستنية النت وهتتبعت لوحدها.` : `آخر حفظ: ${ago(s.lastSync)}.`)
    : 'التقدم على جهازك بس.';
  return `<section class="section">
    <div class="section-head"><h2>حفظ التقدم</h2></div>
    <p class="section-desc">نور شغال أوفلاين دايما. لو وافقت، تقدمك وخطواتك في الدروس بيتحفظوا باسم مجهول (من غير إيميل) وإجاباتك على أسئلة الخدمات، ونستخدمهم نحسّن التجربة ونتواصل معاك لو طلبت. مش بنحفظ نص محادثاتك ولا مسوداتك. الاسم ووسيلة التواصل بيتخزنوا بس لو بعتّ طلب خدمة بموافقتك.</p>
    <div class="settings-list">
      <button type="button" class="settings-row ${on ? 'is-on' : ''}" data-action="sync-toggle" aria-pressed="${on}">
        <span class="settings-row__icon">${icon(on ? 'cloud' : 'cloudOff', 18)}</span>
        <span class="settings-row__body"><strong>${on ? 'الحفظ شغال' : 'الحفظ واقف'}</strong><small>${line}</small></span>
        <span class="switch ${on ? 'is-on' : ''}" aria-hidden="true"><span></span></span>
      </button>
    </div>
    ${on || leadStatus().sent ? `<button type="button" class="btn btn--ghost btn--block" data-action="sync-delete">${icon('trash', 16)} امسح اللي اتحفظ على السيرفر</button>` : ''}
  </section>`;
}
