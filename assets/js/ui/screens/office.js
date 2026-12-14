// مكتب الوكلاء: لوب وكيل واحد جوّه نور.
// ست خطوات: تفكيك الشغل، العقد، المعيار، التشغيل، السجل، القرار.
// السجل والقرار كل واحد فيهم مقسوم على شاشتين، عشان مفيش شاشة أطول من شاشة موبايل.
// التطبيق مش بيشغّل موديل: المستخدم بينسخ العقد ويلصقه في أداة مجانية، وبيرجع بالمخرج.

import { appShell, appHeader, brandLockup, icon, sectionHeader } from '../components.js';
import { PERSONA } from '../../data/persona.js';
import { escapeAttr, formatText, copyPrivacyNote } from '../../core/utils.js';

export const OFFICE_STEPS = 6;

export const OFFICE_KINDS = [
  { value: 'agent', label: 'ينفع وكيل' },
  { value: 'rule', label: 'قاعدة ثابتة' },
  { value: 'human', label: 'لازم أنا' }
];

export const OFFICE_ERRORS = [
  { value: 'fact', label: 'معلومة غلط' },
  { value: 'source', label: 'مصدر ضعيف' },
  { value: 'shape', label: 'شكل مش مطابق' },
  { value: 'access', label: 'تجاوز صلاحية' },
  { value: 'madeup', label: 'اختلاق' },
  { value: 'ignored', label: 'تجاهل قاعدة' }
];

export const OFFICE_LEVELS = [
  { value: 1, label: '١ · يقترح' },
  { value: 2, label: '٢ · مسودة' },
  { value: 3, label: '٣ · يقف قبل الإرسال' },
  { value: 4, label: '٤ · يراجع بالعينة' },
  { value: 5, label: '٥ · تقرير استثناءات' }
];

const CONTRACT_FIELDS = [
  { key: 'role', label: '١ · الدور', hint: 'كاتب ردود على استفسارات العملاء', required: true },
  { key: 'job', label: '٢ · المهمة والمدخلات', hint: 'رسالة العميل + سجل الطلب', required: true },
  { key: 'sources', label: '٣ · المصادر والأدوات المسموحة', hint: 'صفحة الأسعار المعتمدة فقط', required: true },
  { key: 'output', label: '٤ · شكل المخرج', hint: '٨٠ كلمة + سبب + سؤال متابعة', required: true },
  { key: 'forbidden', label: '٥ · الممنوعات', hint: 'ميعِدش بمدة تسليم', required: true },
  { key: 'escalate', label: '٦ · التوقف والتصعيد', hint: 'سعر أو شكوى ← إنسان', required: true },
  { key: 'criterion', label: '٧ · معيار القبول', hint: 'كل رقم في الرد ليه مصدر', required: true },
  { key: 'owner', label: '٨ · المسؤول البشري', hint: 'أنا', required: true },
  { key: 'cost', label: '٩ · التكلفة المتوقعة', hint: 'وقت + اشتراك', required: false },
  { key: 'review', label: '١٠ · تاريخ المراجعة الجاية', hint: 'كل أسبوع', required: false }
];

const CRITERIA_FIELDS = [
  { key: 'outC', label: 'معيار المخرج', hint: 'كل رقم في الرد ليه مصدر', required: true },
  { key: 'resultC', label: 'معيار النتيجة · بعد التسليم', hint: 'العميل رد بطلب تفاصيل', required: false },
  { key: 'normal', label: 'الحالة العادية', hint: 'رسالة فيها سؤال سعر واضح', required: true },
  { key: 'missing', label: 'الحالة الناقصة · مدخل مش كامل', hint: 'رسالة من غير رقم طلب', required: true },
  { key: 'conflict', label: 'الحالة المتعارضة · مصدرين مختلفين', hint: 'رسالتين بسعرين مختلفين', required: true }
];

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
export function arNum(n) {
  return String(n).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)]);
}

// صور الشخصية: ست تعبيرات، كل واحدة مربوطة بحالة في اللوب.
const CHAR_IMG = {
  listen: 'assets/img/office/listen.jpg',
  ask: 'assets/img/office/ask.jpg',
  anchor: 'assets/img/office/anchor.jpg',
  run: 'assets/img/office/run.jpg',
  review: 'assets/img/office/review.jpg',
  decide: 'assets/img/office/decide.jpg'
};

function officeChar(kind, line) {
  const key = CHAR_IMG[kind] ? kind : 'listen';
  return `<div class="office-char">
    <span class="office-char__img office-char__img--${key}" role="img" aria-hidden="true"></span>
    <p class="office-char__line">${formatText(line)}</p>
  </div>`;
}

function officeProgress(step, sub) {
  const total = OFFICE_STEPS;
  const done = Math.min(Math.max((step - 1) + (sub > 1 ? 0.5 : 0), 0), total);
  const pct = Math.round((done / total) * 100);
  return `<div class="office-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="خطوة ${arNum(step)} من ${arNum(total)}">
    <span class="office-progress__fill" style="width:${Math.max(pct, 2)}%"></span>
    <span class="office-progress__dot" style="inset-inline-start:${Math.max(pct, 2)}%"></span>
  </div>`;
}

function filled(value) {
  return String(value || '').trim().length >= 2;
}

export function officeMissing(office) {
  const missing = [];
  CONTRACT_FIELDS.filter((f) => f.required).forEach((f) => {
    if (!filled(office.contract?.[f.key])) missing.push(f.label);
  });
  CRITERIA_FIELDS.filter((f) => f.required).forEach((f) => {
    if (!filled(office.criteria?.[f.key])) missing.push(f.label);
  });
  return missing;
}

export function officeContractReady(office) {
  return CONTRACT_FIELDS.filter((f) => f.required).every((f) => filled(office.contract?.[f.key]));
}

export function officeCriteriaReady(office) {
  return CRITERIA_FIELDS.filter((f) => f.required).every((f) => filled(office.criteria?.[f.key]));
}

export function officeBlock(office) {
  const c = office.contract || {};
  const k = office.criteria || {};
  return [
    'انت وكيل ليك دور محدد. اشتغل بالعقد ده بالحرف.',
    '',
    'الدور: ' + (c.role || '—'),
    'المهمة والمدخلات: ' + (c.job || '—'),
    'المصادر المسموحة: ' + (c.sources || '—'),
    'شكل المخرج: ' + (c.output || '—'),
    'ممنوع: ' + (c.forbidden || '—'),
    'لو قابلت كذا توقف وصعّد لإنسان: ' + (c.escalate || '—'),
    'معيار القبول: ' + (c.criterion || '—'),
    '',
    'قبل ما ترد، طبق الحالات دي:',
    '1) حالة عادية: ' + (k.normal || '—'),
    '2) حالة ناقصة: ' + (k.missing || '—'),
    '3) حالة متعارضة: ' + (k.conflict || '—'),
    '',
    'لو معلومة مش موجودة في المصادر، اكتب «مش متأكد» وسيب مكانها. متخمنش.',
    '',
    'دي رسالة العميل:',
    '[الصق رسالة العميل هنا قبل الإرسال]'
  ].join('\n');
}

export function officeEvidence(office) {
  const runs = office.runs || [];
  const accepted = runs.filter((r) => r.verdict === 'accept').length;
  const rejected = runs.filter((r) => r.verdict === 'reject').length;
  const rules = runs.filter((r) => String(r.rule || '').trim().length > 3).length;
  const chosen = (office.tasks || []).find((t) => t.id === office.chosen);
  return [
    'دفتر أدلة · وكيل واحد',
    'المهمة: ' + (chosen ? chosen.text : '—'),
    'الدور: ' + (office.contract?.role || '—'),
    'معيار المخرج: ' + (office.criteria?.outC || '—'),
    'مخرجات: ' + arNum(runs.length) + ' · مقبول: ' + arNum(accepted) + ' · مرفوض: ' + arNum(rejected),
    'قواعد اتعدلت: ' + arNum(rules),
    'درجة الاستقلالية: ' + arNum(office.level || 1) + ' من ٥',
    'القرار: ' + (office.decision || 'لسه مفتوح')
  ].join('\n');
}

function officeHeader(step, sub) {
  const start = step === 1 && sub === 1
    ? `<a class="icon-btn" href="#/home" aria-label="رجوع">${icon('arrowRight', 20)}</a>`
    : `<button type="button" class="icon-btn" data-action="office-back" aria-label="رجوع">${icon('arrowRight', 20)}</button>`;
  const kicker = sub > 1 ? `خطوة ${arNum(step)} من ${arNum(OFFICE_STEPS)} · ب` : `خطوة ${arNum(step)} من ${arNum(OFFICE_STEPS)}`;
  return appHeader({
    start,
    center: `<div class="header-center"><strong>مكتب الوكلاء</strong><span class="header-kicker">${kicker}</span></div>`,
    end: '',
    className: 'app-header--focus'
  });
}

function stepOne(office, ui) {
  const tasks = office.tasks || [];
  const draft = ui.office?.draft || '';
  const kindLabel = (kind) => (OFFICE_KINDS.find((k) => k.value === kind) || OFFICE_KINDS[0]).label;
  return `<section class="onboard office-screen">
    ${officeProgress(1, 1)}
    <p class="eyebrow">مكتب الوكلاء · خطوة ١</p>
    <h1>إيه اللي بتعمله كل أسبوع؟</h1>
    <p class="start-lead">اكتب مهمة واحدة بتتكرر في شغلك، وصنّفها.</p>
    ${officeChar('listen', 'قوللي شغلك اليومي، وأنا هقولك إيه اللي ينفع وكيل يعمله.')}

    ${tasks.length ? `<div class="office-tasks">
      ${tasks.map((task, index) => `<article class="office-task ${office.chosen === task.id ? 'is-chosen' : ''}">
        <div class="office-task__top">
          <span class="office-task__num">${arNum(index + 1)}</span>
          <strong>${formatText(task.text)}</strong>
        </div>
        <div class="chip-grid">
          ${OFFICE_KINDS.map((kind) => `<button type="button" class="chip chip--choice ${task.kind === kind.value ? 'is-selected' : ''}" data-action="office-task-kind" data-task-id="${escapeAttr(task.id)}" data-kind="${kind.value}" aria-pressed="${task.kind === kind.value}">${kind.label}</button>`).join('')}
          <button type="button" class="chip chip--choice ${office.chosen === task.id ? 'is-selected' : ''}" data-action="office-task-choose" data-task-id="${escapeAttr(task.id)}" aria-pressed="${office.chosen === task.id}">دي مهمة الوكيل</button>
        </div>
        <p class="tiny-muted">التصنيف الحالي: ${kindLabel(task.kind)}</p>
      </article>`).join('')}
    </div>` : ''}

    <label class="field" for="office-task-input">
      <span class="field__label">مهمة بتعملها كل أسبوع</span>
      <input class="input" id="office-task-input" type="text" data-input="office-task" value="${escapeAttr(draft)}" placeholder="مثال: الرد على رسائل العملاء" />
    </label>
    <div class="start-actions">
      <button type="button" class="btn btn--primary" data-action="office-task-add">ضيف المهمة</button>
      <button type="button" class="btn btn--outline btn--small" data-action="office-task-suggest">المهمة الجاهزة: الرد على رسالة عميل</button>
    </div>

    ${office.chosen ? `<div class="start-actions"><button type="button" class="btn btn--primary btn--lg" data-action="office-next">التالي: اكتب العقد</button></div>` : ''}
    <p class="privacy-note">${icon('shield', 14)} مفيش إرسال ولا حساب. اللي بتكتبه بيتحفظ على جهازك مع باقي تقدمك في نور.</p>
  </section>`;
}

function contractFields(fields, c) {
  return fields.map((field) => `<label class="field" for="office-c-${field.key}">
      <span class="field__label">${field.label}${field.required ? ' · مطلوب' : ' · اختياري'}</span>
      <input class="input" id="office-c-${field.key}" type="text" data-input="office-c-${field.key}" value="${escapeAttr(c[field.key] || '')}" placeholder="${escapeAttr(field.hint)}" />
    </label>`).join('');
}

// خطوة ٢ مقسومة: (أ) الدور والمهمة والمصادر وشكل المخرج والممنوعات، (ب) التصعيد والمعيار والمسؤول والتكلفة والمراجعة.
function stepTwoA(office) {
  const c = office.contract || {};
  return `<section class="onboard office-screen">
    ${officeProgress(2, 1)}
    <p class="eyebrow">مكتب الوكلاء · خطوة ٢</p>
    <h1>عقد الوكيل · ١ من ٢</h1>
    <p class="start-lead">أول خمسة حقول: هو مين، بيعمل إيه، منين بياخد، بيسلّم إيه، وممنوع عليه إيه.</p>
    ${officeChar('ask', 'عقد من غير ممنوعات مش عقد. اكتب اللي ميتعملش.')}
    ${contractFields(CONTRACT_FIELDS.slice(0, 5), c)}
    <div class="start-actions">
      <button type="button" class="btn btn--primary btn--lg" data-action="office-next">التالي: باقي العقد</button>
    </div>
  </section>`;
}

function stepTwoB(office) {
  const c = office.contract || {};
  return `<section class="onboard office-screen">
    ${officeProgress(2, 2)}
    <p class="eyebrow">مكتب الوكلاء · خطوة ٢</p>
    <h1>عقد الوكيل · ٢ من ٢</h1>
    <p class="start-lead">باقي خمسة: بيقف امتى، معيار القبول، مين المسؤول، التكلفة، والمراجعة الجاية.</p>
    ${officeChar('anchor', 'الحقل السابع هو اللي هتحكم بيه على الشغل بعدين.')}
    ${contractFields(CONTRACT_FIELDS.slice(5), c)}
    <div class="start-actions">
      <button type="button" class="btn btn--primary btn--lg" data-action="office-save-contract">احفظ وكمّل للمعيار</button>
    </div>
  </section>`;
}

function stepThree(office) {
  const k = office.criteria || {};
  return `<section class="onboard office-screen">
    ${officeProgress(3, 1)}
    <p class="eyebrow">مكتب الوكلاء · خطوة ٣</p>
    <h1>المعيار قبل التشغيل</h1>
    <p class="start-lead">اكتب الحكم قبل ما تشوف المخرج، عشان المراجعة تبقى بمعيار مش بمزاج.</p>
    ${officeChar('anchor', 'اكتب الحكم قبل ما تشوف الشغل، وبعدها بص عليه.')}
    ${CRITERIA_FIELDS.map((field) => `<label class="field" for="office-k-${field.key}">
      <span class="field__label">${field.label}${field.required ? ' · مطلوب' : ' · اختياري'}</span>
      <input class="input" id="office-k-${field.key}" type="text" data-input="office-k-${field.key}" value="${escapeAttr(k[field.key] || '')}" placeholder="${escapeAttr(field.hint)}" />
    </label>`).join('')}
    <p class="start-hint">الوكيل اللي بيعدي الحالة العادية بس لسه مش جاهز.</p>
    <div class="start-actions">
      <button type="button" class="btn btn--primary btn--lg" data-action="office-save-criteria">احفظ وكمّل للتشغيل</button>
    </div>
  </section>`;
}

function stepFour(office, ui) {
  const block = officeBlock(office);
  const draft = ui.office?.output || '';
  const runs = office.runs || [];
  return `<section class="onboard office-screen office-screen--prompt">
    ${officeProgress(4, 1)}
    <p class="eyebrow">مكتب الوكلاء · خطوة ٤</p>
    <h1>شغّل الوكيل</h1>
    <p class="start-lead">انسخ الكتلة دي والصقها في ChatGPT أو Gemini المجاني، وارجع بالمخرج.</p>
    ${officeChar('run', 'مفيش موديل جوّه نور. انسخ، شغّل بره، وارجع بالمخرج.')}
    <div class="start-prompt-card">
      <pre class="start-prompt office-block">${formatText(block)}</pre>
      <button type="button" class="btn btn--primary btn--lg" data-action="office-copy-block">${icon('copy', 18)} انسخ العقد</button>
      ${copyPrivacyNote()}
    </div>
    <label class="field" for="office-output">
      <span class="field__label">الصق مخرج الوكيل هنا</span>
      <textarea class="input textarea" id="office-output" rows="6" data-input="office-output" placeholder="الصق الرد اللي طلعلك">${escapeAttr(draft)}</textarea>
    </label>
    <div class="start-actions">
      <button type="button" class="btn btn--primary btn--lg" data-action="office-save-run">سجّل المخرج</button>
      ${runs.length ? '<button type="button" class="btn btn--outline" data-action="office-next">التالي: راجع وسجّل</button>' : ''}
    </div>
  </section>`;
}

// خطوة ٥ مقسومة: (أ) المراجعة والقرار على المخرجات، (ب) القواعد اللي اتعدلت.
function stepFiveA(office) {
  const runs = office.runs || [];
  const accepted = runs.filter((r) => r.verdict === 'accept').length;
  const rejected = runs.filter((r) => r.verdict === 'reject').length;
  const rules = runs.filter((r) => String(r.rule || '').trim().length > 3).length;
  return `<section class="onboard office-screen">
    ${officeProgress(5, 1)}
    <p class="eyebrow">مكتب الوكلاء · خطوة ٥</p>
    <h1>راجع المخرج</h1>
    <p class="start-lead">راجع عينة، مش كله. كل مخرج ليه حكم واحد.</p>
    ${officeChar('review', 'بتراجع عينة مش كل حاجة. الحكم بيتكتب مرة واحدة.')}
    <div class="office-facts">
      <div><strong>${arNum(runs.length)}</strong><span>مخرجات</span></div>
      <div><strong>${arNum(accepted)}</strong><span>مقبول</span></div>
      <div><strong>${arNum(rejected)}</strong><span>مرفوض</span></div>
      <div><strong>${arNum(rules)}</strong><span>قواعد</span></div>
    </div>
    ${runs.map((run, index) => `<article class="office-run">
      <div class="office-run__head"><span class="office-task__num">${arNum(runs.length - index)}</span><strong>مخرج ${arNum(runs.length - index)}</strong></div>
      <p class="office-quote">${formatText(String(run.output || '').slice(0, 220))}${String(run.output || '').length > 220 ? '…' : ''}</p>
      <div class="chip-grid">
        <button type="button" class="chip chip--choice ${run.verdict === 'accept' ? 'is-selected' : ''}" data-action="office-verdict" data-run-id="${escapeAttr(run.id)}" data-verdict="accept" aria-pressed="${run.verdict === 'accept'}">مقبول</button>
        <button type="button" class="chip chip--choice ${run.verdict === 'reject' ? 'is-selected' : ''}" data-action="office-verdict" data-run-id="${escapeAttr(run.id)}" data-verdict="reject" aria-pressed="${run.verdict === 'reject'}">مرفوض</button>
      </div>
      ${run.verdict === 'reject' ? `<div class="chip-grid office-errors">
        ${OFFICE_ERRORS.map((err) => `<button type="button" class="chip chip--tiny ${run.error === err.value ? 'is-selected' : ''}" data-action="office-error" data-run-id="${escapeAttr(run.id)}" data-error="${err.value}" aria-pressed="${run.error === err.value}">${err.label}</button>`).join('')}
      </div>` : ''}
    </article>`).join('')}
    <div class="start-actions">
      <button type="button" class="btn btn--primary btn--lg" data-action="office-next">التالي: القواعد</button>
    </div>
  </section>`;
}

function stepFiveB(office) {
  const runs = office.runs || [];
  const rejectedRuns = runs.filter((r) => r.verdict === 'reject');
  return `<section class="onboard office-screen">
    ${officeProgress(5, 2)}
    <p class="eyebrow">مكتب الوكلاء · خطوة ٥</p>
    <h1>القاعدة اللي اتعدلت</h1>
    <p class="start-lead">كل خطأ اتكرر يتحول قاعدة في العقد.</p>
    ${officeChar('review', 'الخطأ اللي اتكرر مرتين يبقى قاعدة، مش زنقة.')}
    ${rejectedRuns.length ? rejectedRuns.map((run) => `<article class="office-run">
      <div class="office-run__head"><strong>مخرج مرفوض</strong></div>
      <label class="field" for="office-rule-${escapeAttr(run.id)}">
        <span class="field__label">القاعدة اللي اتعدلت في العقد</span>
        <input class="input" id="office-rule-${escapeAttr(run.id)}" type="text" data-input="office-rule-${escapeAttr(run.id)}" value="${escapeAttr(run.rule || '')}" placeholder="مثال: أي مدة تسليم مش في القائمة تتشال" />
      </label>
      <button type="button" class="btn btn--outline btn--small" data-action="office-save-rule" data-run-id="${escapeAttr(run.id)}">احفظ القاعدة</button>
    </article>`).join('') : '<p class="start-hint">مفيش مخرج مرفوض. لو كل حاجة مقبولة، الوسيلة مش بتختبر الوكيل كفاية.</p>'}
    <p class="start-hint">لو الخطأ اتكرر بعد القاعدة، المشكلة في التصميم مش في التعليمات.</p>
    <div class="start-actions">
      <button type="button" class="btn btn--primary btn--lg" data-action="office-next">التالي: القرار</button>
    </div>
  </section>`;
}

// خطوة ٦ مقسومة: (أ) درجة الاستقلالية ودفتر الأدلة، (ب) القرار ونسخ الدفتر.
function stepSixA(office) {
  const runs = office.runs || [];
  const accepted = runs.filter((r) => r.verdict === 'accept').length;
  const rejected = runs.filter((r) => r.verdict === 'reject').length;
  const rules = runs.filter((r) => String(r.rule || '').trim().length > 3).length;
  const critical = runs.some((r) => r.error === 'madeup' || r.error === 'access');
  return `<section class="onboard office-screen">
    ${officeProgress(6, 1)}
    <p class="eyebrow">مكتب الوكلاء · خطوة ٦</p>
    <h1>درجة الاستقلالية</h1>
    <p class="start-lead">الدرجة قرار بدليل من السجل، مش إحساس بالثقة.</p>
    ${officeChar('anchor', 'الترقية بدليل من السجل. مفيش دليل، مفيش ترقية.')}
    <p class="field__label">درجة الاستقلالية</p>
    <div class="chip-grid">
      ${OFFICE_LEVELS.map((level) => `<button type="button" class="chip chip--choice ${Number(office.level || 1) === level.value ? 'is-selected' : ''}" data-action="office-level" data-level="${level.value}" aria-pressed="${Number(office.level || 1) === level.value}">${level.label}</button>`).join('')}
    </div>
    <div class="office-evidence">
      <div class="office-evidence__row"><span>المعيار قبل التشغيل</span><strong>${office.criteria?.outC ? 'أيوه' : 'لأ'}</strong></div>
      <div class="office-evidence__row"><span>مخرجات اتراجعت</span><strong>${arNum(runs.length)} · مقبول ${arNum(accepted)} · مرفوض ${arNum(rejected)}</strong></div>
      <div class="office-evidence__row"><span>قواعد اتعدلت</span><strong>${arNum(rules)}</strong></div>
      <div class="office-evidence__row"><span>خطأ حرج</span><strong>${critical ? 'فيه · الترقية موقوفة' : 'مفيش'}</strong></div>
    </div>
    <div class="start-actions">
      <button type="button" class="btn btn--primary btn--lg" data-action="office-next">التالي: القرار</button>
    </div>
  </section>`;
}

function stepSixB(office) {
  const evidence = officeEvidence(office);
  return `<section class="onboard office-screen">
    ${officeProgress(6, 2)}
    <p class="eyebrow">مكتب الوكلاء · خطوة ٦</p>
    <h1>القرار</h1>
    <p class="start-lead">قرار واحد: تكمّل بنفس العقد، ولا تستبدل الوكيل.</p>
    ${officeChar('decide', 'قرارك النهاردة هو العقد الجاي. اكتبه.')}
    <p class="field__label">قرار الوكيل</p>
    <div class="chip-grid">
      <button type="button" class="chip chip--choice ${office.decision === 'كمل بنفس العقد' ? 'is-selected' : ''}" data-action="office-decision" data-decision="keep" aria-pressed="${office.decision === 'كمل بنفس العقد'}">كمل</button>
      <button type="button" class="chip chip--choice ${office.decision === 'أقال واستبدل' ? 'is-selected' : ''}" data-action="office-decision" data-decision="fire" aria-pressed="${office.decision === 'أقال واستبدل'}">أقال واستبدل</button>
    </div>
    ${office.decision === 'أقال واستبدل' ? '<p class="start-hint">اكتب في العقد الجديد فرق واحد بس، عشان يبان أثر التغيير. العقد القديم بيتأرشف مع سبب الإقالة.</p>' : ''}
    <div class="start-prompt-card">
      <pre class="start-prompt office-block">${formatText(evidence)}</pre>
      <button type="button" class="btn btn--primary btn--lg" data-action="office-copy-evidence">${icon('copy', 18)} انسخ دفتر الأدلة</button>
    </div>
    <p class="start-hint">ده وكيل واحد على مهمة واحدة. الفريق بأدوار متعددة هو المرحلة اللي بعد كده.</p>
    <div class="start-actions">
      <a class="btn btn--outline btn--small" href="#/home">رجوع للرئيسية</a>
      <button type="button" class="btn btn--ghost btn--small" data-action="office-restart">ابدأ وكيل جديد</button>
    </div>
  </section>`;
}

export function renderOffice(state, ui) {
  const office = state.office || {};
  const step = Math.min(Math.max(Number(office.step) || 1, 1), OFFICE_STEPS);
  const sub = Number(office.sub) === 2 ? 2 : 1;
  const body = step === 1 ? stepOne(office, ui)
    : step === 2 ? (sub === 2 ? stepTwoB(office) : stepTwoA(office))
      : step === 3 ? stepThree(office)
        : step === 4 ? stepFour(office, ui)
          : step === 5 ? (sub === 2 ? stepFiveB(office) : stepFiveA(office))
            : (sub === 2 ? stepSixB(office) : stepSixA(office));
  const main = `${body}
    <footer class="home-footer">
      <p class="tiny-muted">مكتب الوكلاء جزء من ${formatText(PERSONA.appName)} · ${formatText(PERSONA.studioLine)}. مفيش موديل جوّه التطبيق، ومفيش إرسال لأي حد.</p>
    </footer>`;
  return appShell({ header: officeHeader(step, sub), main, className: 'app-frame--focus app-frame--office' });
}
