import { GOALS, LEVELS, STYLES, USAGE, GOAL_LABELS, LEVEL_LABELS, STYLE_LABELS } from '../../data/profile-options.js';
import { PERSONA } from '../../data/persona.js';
import { appShell, appHeader, appLogo, brandLockup, icon } from '../components.js';
import { escapeAttr, formatText } from '../../core/utils.js';

const STEP_TITLES = ['', 'نتعرف؟', 'مستواك', 'طريقة التعلم', 'خطتك'];

function progressDots(step) {
  return `<div class="step-dots" aria-label="خطوة ${step} من 4">
    ${[1, 2, 3, 4].map((n) => `<span class="step-dot ${n === step ? 'is-current' : ''} ${n < step ? 'is-done' : ''}"></span>`).join('')}
  </div>`;
}

function choiceCard({ id, label, desc, icon: iconName, selected, key, type = 'single' }) {
  return `<button type="button" class="choice ${selected ? 'is-selected' : ''}" data-action="onboard-choice" data-key="${key}" data-value="${escapeAttr(id)}" data-type="${type}" aria-pressed="${selected}">
    ${iconName ? `<span class="choice__icon" aria-hidden="true">${icon(iconName, 17)}</span>` : ''}
    <span class="choice__body">
      <span class="choice__label">${formatText(label)}</span>
      ${desc ? `<span class="choice__desc">${formatText(desc)}</span>` : ''}
    </span>
    <span class="choice__check">${selected ? icon('check', 14) : ''}</span>
  </button>`;
}

function welcomeStep() {
  return `<section class="onboard onboard--welcome">
    <div class="hero-mark">
      <div class="hero-mark__glow"></div>
      ${appLogo(96)}
      <span class="hero-mark__spark">${icon('spark', 22)}</span>
    </div>
    <p class="eyebrow">نور · ديمو تجريبي</p>
    <h1>أهلاً، أنا أحمد</h1>
    <p class="lead">هنعلمك الذكاء الاصطناعي بالمصري، من غير تعقيد. 3 دروس قصيرة، مشروع عملي، ومساعد تاسأله في أي وقت.</p>
    <div class="hero-quote">
      <span class="hero-quote__mark">“</span>
      <p>مش مهم تبقى مبرمج. المهم يكون عندك فضول، وتجرب خطوة صغيرة كل يوم.</p>
      <span class="hero-quote__by">· ${formatText(PERSONA.heroName)}</span>
    </div>
    <div class="stack">
      <button type="button" class="btn btn--primary btn--lg" data-action="onboard-next">${icon('spark', 18)} يلا نبدأ</button>
      <button type="button" class="btn btn--ghost" data-action="quick-start">استكشف الديمو بسرعة</button>
    </div>
    <p class="privacy-note">${icon('shield', 14)} التقدم بيتحفظ باسم مجهول لو وافقت، والاسم والمحادثات بتفضل على جهازك. ${formatText(PERSONA.shortDisclosure)}</p>
  </section>`;
}

function stepOne(ui) {
  const draft = ui.onboarding.draft;
  return `<section class="onboard">
    ${progressDots(1)}
    <p class="eyebrow">خطوة 1 من 4</p>
    <h1>أهلاً بيك! نتعرف؟</h1>
    <p class="muted">الاسم اختياري، بس بيخلي التجربة أجمل.</p>
    <label class="field">
      <span class="field__label">اسمك (اختياري)</span>
      <input class="input" type="text" name="name" data-input="onboard-name" value="${escapeAttr(draft.name || '')}" placeholder="مثلاً: محمود" autocomplete="given-name" />
    </label>
    <div class="field">
      <span class="field__label">إيه هدفك الأساسي؟</span>
      <div class="choice-grid">
        ${GOALS.map((goal) => choiceCard({ ...goal, selected: draft.goal === goal.id, key: 'goal' })).join('')}
      </div>
    </div>
    <div class="onboard-footer">
      <button type="button" class="btn btn--primary btn--lg" data-action="onboard-next">التالي ${icon('arrowRight', 18)}</button>
    </div>
  </section>`;
}

function stepTwo(ui) {
  const draft = ui.onboarding.draft;
  return `<section class="onboard">
    ${progressDots(2)}
    <p class="eyebrow">خطوة 2 من 4</p>
    <h1>مستواك إيه؟</h1>
    <p class="muted">مفيش إجابة غلط. هنبدأ من مكانك.</p>
    <div class="choice-grid">
      ${LEVELS.map((level) => choiceCard({ ...level, selected: draft.level === level.id, key: 'level' })).join('')}
    </div>
    <div class="field">
      <span class="field__label">بتستخدم AI في إيه؟ <span class="muted small">(اختار كل اللي ينفع)</span></span>
      <div class="chip-grid">
        ${USAGE.map((use) => {
          const selected = (draft.usage || []).includes(use.id);
          return `<button type="button" class="chip chip--choice ${selected ? 'is-selected' : ''}" data-action="onboard-choice" data-key="usage" data-value="${escapeAttr(use.id)}" data-type="multi" aria-pressed="${selected}">
            ${selected ? icon('check', 13) : ''}${formatText(use.label)}
          </button>`;
        }).join('')}
      </div>
    </div>
    <div class="onboard-footer onboard-footer--split">
      <button type="button" class="btn btn--ghost" data-action="onboard-back">${icon('chevronRight', 18)} رجوع</button>
      <button type="button" class="btn btn--primary" data-action="onboard-next">التالي ${icon('arrowRight', 18)}</button>
    </div>
  </section>`;
}

function stepThree(ui) {
  const draft = ui.onboarding.draft;
  const voiceOn = ui.onboarding.voice !== false;
  return `<section class="onboard">
    ${progressDots(3)}
    <p class="eyebrow">خطوة 3 من 4</p>
    <h1>بتحب تتعلم إزاي؟</h1>
    <p class="muted">هنرتب التجربة على مزاجك.</p>
    <div class="choice-grid">
      ${STYLES.map((style) => choiceCard({ ...style, selected: draft.style === style.id, key: 'style' })).join('')}
    </div>
    <button type="button" class="toggle-card ${voiceOn ? 'is-on' : ''}" data-action="onboard-voice" aria-pressed="${voiceOn}">
      <span class="toggle-card__icon">${icon('volume', 20)}</span>
      <span class="toggle-card__body">
        <span class="toggle-card__title">عايز تسمع رسائل صوتية؟</span>
        <span class="toggle-card__desc">هنشغل تسجيلات صوتية تجريبية بأسلوب أحمد، تقدر تقفله في أي وقت.</span>
      </span>
      <span class="switch ${voiceOn ? 'is-on' : ''}" aria-hidden="true"><span></span></span>
    </button>
    <div class="onboard-footer onboard-footer--split">
      <button type="button" class="btn btn--ghost" data-action="onboard-back">${icon('chevronRight', 18)} رجوع</button>
      <button type="button" class="btn btn--primary" data-action="onboard-next">التالي ${icon('arrowRight', 18)}</button>
    </div>
  </section>`;
}

function stepFour(ui) {
  const draft = ui.onboarding.draft;
  return `<section class="onboard">
    ${progressDots(4)}
    <p class="eyebrow">خطوة 4 من 4</p>
    <h1>خطتك جاهزة</h1>
    <p class="muted">دي رحلتك المقترحة. تقدر تعدلها في أي وقت.</p>
    <div class="plan-card">
      <div class="plan-card__row"><span>هدفك</span><strong>${formatText(GOAL_LABELS[draft.goal] || '·')}</strong></div>
      <div class="plan-card__row"><span>مستواك</span><strong>${formatText(LEVEL_LABELS[draft.level] || '·')}</strong></div>
      <div class="plan-card__row"><span>طريقة التعلم</span><strong>${formatText(STYLE_LABELS[draft.style] || '·')}</strong></div>
      <div class="plan-card__row"><span>الوقت المتوقع</span><strong>~25 دقيقة</strong></div>
    </div>
    <div class="journey-mini">
      <div class="journey-mini__item"><span>1</span><div><strong>أساسيات AI</strong><small>5 دقائق</small></div></div>
      <div class="journey-mini__item"><span>2</span><div><strong>أول برومبت</strong><small>7 دقائق</small></div></div>
      <div class="journey-mini__item"><span>3</span><div><strong>تطوير الرد</strong><small>7 دقائق</small></div></div>
      <div class="journey-mini__item"><span>${icon('rocket', 15)}</span><div><strong>مشروعك الأول</strong><small>10 دقائق</small></div></div>
    </div>
    <div class="onboard-footer">
      <button type="button" class="btn btn--primary btn--lg" data-action="onboard-finish">${icon('spark', 18)} ابدأ أول درس</button>
      <button type="button" class="btn btn--ghost" data-action="onboard-back">عدّل إجاباتي</button>
    </div>
    <p class="privacy-note">${icon('info', 14)} ${formatText(PERSONA.disclosure)}</p>
  </section>`;
}

export function renderOnboarding(state, ui) {
  const step = ui.onboarding.step;
  const edit = ui.onboarding.edit;
  const header = appHeader({
    start: brandLockup({ size: 32, label: PERSONA.appName, tagline: PERSONA.studioLine, wordmark: step === 0 }),
    center: step > 0 ? `<span class="header-title">${formatText(STEP_TITLES[step] || '')}</span>` : '',
    end: step > 0 ? `<button type="button" class="icon-btn" data-action="onboard-exit" aria-label="خروج">${icon('close', 20)}</button>` : (edit ? `<button type="button" class="icon-btn" data-action="onboard-exit" aria-label="رجوع">${icon('close', 20)}</button>` : ''),
    className: 'app-header--onboard'
  });
  const main = step === 0 ? welcomeStep() : step === 1 ? stepOne(ui) : step === 2 ? stepTwo(ui) : step === 3 ? stepThree(ui) : stepFour(ui);
  return appShell({ header, main, className: 'app-frame--focus app-frame--onboard' });
}
