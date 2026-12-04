import { NEEDS_QUESTIONS, SERVICES, SERVICE_IDS, CONTACT_METHODS, isValidNeeds, serviceInterest } from '../../data/needs.js';
import { appShell, appHeader, brandLockup, bottomNav, icon } from '../components.js';
import { PERSONA } from '../../data/persona.js';
import { escapeAttr, formatText, whatsappUrl } from '../../core/utils.js';
import { leadStatus } from '../../core/sync.js';

function header(back) {
  return appHeader({
    start: back
      ? `<button type="button" class="icon-btn" data-action="needs-back" aria-label="رجوع">${icon('arrowRight', 20)}</button>`
      : brandLockup({ size: 30, label: PERSONA.appName, tagline: PERSONA.studioLine }),
    center: '', end: '', className: 'app-header--focus'
  });
}

function questionView(state, ui) {
  const step = Math.min(ui.needs.step, NEEDS_QUESTIONS.length - 1);
  const q = NEEDS_QUESTIONS[step];
  const cur = ui.needs.answers[q.key] || '';
  const last = step === NEEDS_QUESTIONS.length - 1;
  const main = `<section class="onboard needs-screen">
    <p class="eyebrow">سؤال ${step + 1} من ${NEEDS_QUESTIONS.length}</p>
    <div class="progress-line" aria-hidden="true"><span style="width:${Math.round(((step + 1) / NEEDS_QUESTIONS.length) * 100)}%"></span></div>
    <h1>${formatText(q.title)}</h1>
    <div class="start-task-list">
      ${q.options.map(([v, label, hint]) => `<button type="button" class="start-task-card ${cur === v ? 'is-selected' : ''}" data-action="needs-pick" data-key="${q.key}" data-value="${v}" aria-pressed="${cur === v}">
        <span class="start-task-card__body"><strong>${formatText(label)}</strong>${hint ? `<small>${formatText(hint)}</small>` : ''}</span>
      </button>`).join('')}
    </div>
    ${last ? `<label class="field" for="needs-note"><span class="field__label">حاجة تضيفها؟ (اختياري)</span>
      <input class="input" id="needs-note" maxlength="140" data-input="needs-note" value="${escapeAttr(ui.needs.note || '')}" placeholder="جملة قصيرة. بتفضل على جهازك إلا لو بعتّ طلب خدمة.">
    </label>` : ''}
    <p class="privacy-note">${icon('shield', 14)} مفيش أسئلة شخصية. الإجابات اختيارات بس.</p>
    <div class="needs-actions">
      <button type="button" class="btn btn--primary btn--lg" data-action="needs-next" ${cur ? '' : 'disabled'}>${last ? 'شوف الخدمة المناسبة' : 'التالي'}</button>
    </div>
  </section>`;
  return appShell({ header: header(true), main, nav: bottomNav('services'), className: 'app-frame--needs' });
}

function leadForm(state, ui, service) {
  const ls = leadStatus();
  if (ls.sent) {
    return `<section class="lead-card lead-card--done">
      <h3>${icon('check', 18)} طلبك وصل</h3>
      <p>هنتواصل معاك على ${formatText(ls.methodLabel || 'الوسيلة اللي اخترتها')}. تقدر تمسح الطلب من صفحة «أنا».</p>
      <a class="btn btn--outline btn--small" href="${escapeAttr(whatsappUrl(PERSONA.support.whatsapp, 'أهلاً، أنا بعتّ طلب خدمة من تطبيق نور: ' + SERVICES[service].label))}" target="_blank" rel="noopener noreferrer">كلّمنا على واتساب دلوقتي (اختياري)</a>
    </section>`;
  }
  const l = ui.lead;
  return `<section class="lead-card">
    <h3>اطلب الخدمة دي</h3>
    <p class="muted">طلب واحد بسيط. مش هنكلمك غير لو طلبت.</p>
    <label class="field" for="lead-name"><span class="field__label">اسمك</span>
      <input class="input" id="lead-name" maxlength="60" autocomplete="name" data-input="lead-name" value="${escapeAttr(l.name)}"></label>
    <div class="field"><span class="field__label">تحب نتواصل إزاي؟</span>
      <div class="seg" role="group">${CONTACT_METHODS.map(([v, t]) => `<button type="button" class="seg__btn ${l.method === v ? 'is-selected' : ''}" data-action="lead-method" data-value="${v}" aria-pressed="${l.method === v}">${t}</button>`).join('')}</div></div>
    <label class="field" for="lead-contact"><span class="field__label">${l.method === 'email' ? 'الإيميل' : 'رقم الموبايل'}</span>
      <input class="input" id="lead-contact" maxlength="80" inputmode="${l.method === 'email' ? 'email' : 'tel'}" dir="ltr" data-input="lead-contact" value="${escapeAttr(l.contact)}"></label>
    <label class="check-row"><input type="checkbox" data-input="lead-consent" ${l.consent ? 'checked' : ''}>
      <span>موافق إن اسمي ووسيلة التواصل واختيار الخدمة يتخزنوا، ويتواصل معايا فريق Artelligence بخصوص الطلب ده بس.</span></label>
    <button type="button" class="btn btn--primary btn--lg btn--block" data-action="lead-submit">ابعت الطلب</button>
    <p class="tiny-muted">مش بنبعت محادثاتك ولا مسوداتك. تقدر تمسح الطلب في أي وقت.</p>
  </section>`;
}

export function renderServices(state, ui) {
  const needs = state.profile.needs;
  if (ui.needs.active || !isValidNeeds(needs)) {
    if (!ui.needs.active && !isValidNeeds(needs)) {
      const main = `<section class="onboard needs-screen">
        <p class="eyebrow">خدمات Artelligence</p>
        <h1>نعرف احتياجك الأول</h1>
        <p class="start-lead">٥ أسئلة سريعة، اختيارات بس، عشان نقترح عليك الخدمة اللي تناسبك.</p>
        <button type="button" class="btn btn--primary btn--lg btn--block" data-action="needs-start">ابدأ</button>
        <p class="privacy-note">${icon('shield', 14)} مفيش أسئلة شخصية أو حساسة.</p>
      </section>`;
      return appShell({ header: header(false), main, nav: bottomNav('services'), className: 'app-frame--needs' });
    }
    return questionView(state, ui);
  }
  const rec = serviceInterest(needs);
  const s = SERVICES[rec];
  const main = `<section class="services-screen">
    <p class="eyebrow">خدمات Artelligence</p>
    <h1>الأنسب لك</h1>
    <div class="service-hero">
      <span class="service-hero__icon">${icon(s.icon, 26)}</span>
      <div><h2>${formatText(s.label)}</h2><p>${formatText(s.why)}</p></div>
    </div>
    ${leadForm(state, ui, rec)}
    <h3 class="services-all">كل الخدمات</h3>
    <div class="service-list">${SERVICE_IDS.filter((id) => id !== rec).map((id) => `<div class="service-row"><span>${icon(SERVICES[id].icon, 18)}</span><div><strong>${formatText(SERVICES[id].label)}</strong><small>${formatText(SERVICES[id].why)}</small></div></div>`).join('')}</div>
    <button type="button" class="btn btn--ghost btn--block" data-action="needs-redo">${icon('refresh', 16)} غيّر إجاباتي</button>
  </section>`;
  return appShell({ header: header(false), main, nav: bottomNav('services'), className: 'app-frame--services' });
}
