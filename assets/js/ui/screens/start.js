import { TASKS, TASK_BY_ID, IMPROVEMENTS, EXAMPLE_EDITS } from '../../data/tasks.js';
import { PERSONA } from '../../data/persona.js';
import { appShell, appHeader, brandLockup, icon } from '../components.js';
import { escapeAttr, formatText, whatsappUrl, copyPrivacyNote } from '../../core/utils.js';

function startDots(screen) {
  return `<div class="step-dots start-header-dots" aria-label="خطوة ${screen} من 5">
    ${[1, 2, 3, 4, 5].map((n) => `<span class="step-dot ${n === screen ? 'is-current' : ''} ${n < screen ? 'is-done' : ''}"></span>`).join('')}
  </div>`;
}

function startHeader(screen) {
  const start = screen === 1
    ? brandLockup({ size: 32, label: PERSONA.appName, tagline: PERSONA.studioLine })
    : `<button type="button" class="icon-btn" data-action="start-back" aria-label="رجوع">${icon('arrowRight', 20)}</button>`;
  return appHeader({
    start,
    center: '',
    end: screen === 1 ? '' : startDots(screen),
    className: 'app-header--focus app-header--start'
  });
}

function taskCard(task, selected) {
  return `<button type="button" class="start-task-card ${selected ? 'is-selected' : ''}" data-action="start-pick-task" data-task-id="${escapeAttr(task.id)}" aria-pressed="${selected}">
    <span class="start-task-card__icon" aria-hidden="true">${icon(task.icon, 20)}</span>
    <span class="start-task-card__body">
      <strong>${formatText(task.label)}</strong>
      <small>${formatText(task.hint)}</small>
    </span>
    <span class="start-task-card__arrow" aria-hidden="true">${icon('chevronLeft', 17)}</span>
  </button>`;
}

function screenOne(state, ui) {
  const currentId = state.profile.task?.id || '';
  const text = currentId ? '' : (ui.start.text || '');
  return `<section class="onboard start-screen">
    <p class="eyebrow">٣ دقايق · مهمة واحدة</p>
    <h1>إيه اللي واقف قدامك النهاردة؟</h1>
    <p class="start-lead">مش محاضرة. هنجهز حاجة تستخدمها في نفس الجلسة، وبعدها تفهم إزاي.</p>

    <div class="start-task-list">
      ${TASKS.map((task) => taskCard(task, currentId === task.id)).join('')}
    </div>

    <div class="start-free">
      <label class="field" for="start-free-text">
        <span class="field__label">حاجة تانية؟ اكتبها</span>
        <textarea class="input textarea" id="start-free-text" rows="3" data-input="start-free-text" placeholder="اكتبها في سطر">${escapeAttr(text)}</textarea>
      </label>
      <button type="button" class="btn btn--primary btn--lg" data-action="start-free-next">كمّل بالحاجة دي</button>
    </div>

    <p class="privacy-note">${icon('shield', 14)} مفيش تسجيل ولا إيميل. اللي بتكتبه بيفضل على جهازك.</p>
  </section>`;
}

function screenTwo(state, ui) {
  const task = TASK_BY_ID[state.profile.task.id];
  const choices = state.profile.task.choices || {};
  const text = ui.start.text ?? state.profile.task.text ?? '';
  return `<section class="onboard start-screen start-screen--questions">
    <p class="eyebrow">سؤالين بس</p>
    <h1>${formatText(task.label)}</h1>

    ${task.questions.map((question) => `<div class="start-question">
      <p class="start-question__label">${formatText(question.prompt)}</p>
      <div class="choice-grid">
        ${question.options.map((option) => {
          const selected = choices[question.id] === option.value;
          return `<button type="button" class="choice ${selected ? 'is-selected' : ''}" data-action="start-choice" data-qid="${escapeAttr(question.id)}" data-value="${escapeAttr(option.value)}" aria-pressed="${selected}">
            <span class="choice__body"><span class="choice__label">${formatText(option.label)}</span></span>
            <span class="choice__check">${selected ? icon('check', 14) : ''}</span>
          </button>`;
        }).join('')}
      </div>
    </div>`).join('')}

    <label class="field" for="start-task-text">
      <span class="field__label">${formatText(task.textLabel)}</span>
      <textarea class="input textarea" id="start-task-text" rows="3" data-input="start-task-text" placeholder="${escapeAttr(task.placeholder)}">${escapeAttr(text)}</textarea>
    </label>
    <p class="start-hint">لو مش عارف، سيبها فاضية. هنكمّل باللي عندنا.</p>

    <div class="start-actions">
      <button type="button" class="btn btn--primary btn--lg ${task.questions.every((question) => choices[question.id]) ? '' : 'is-pending'}" data-action="start-prepare">جهّز الطلب</button>
      <button type="button" class="btn btn--ghost" data-action="start-back">${icon('chevronRight', 17)} رجوع</button>
    </div>
  </section>`;
}

function screenThree(state, ui) {
  const task = TASK_BY_ID[state.profile.task.id];
  const choices = state.profile.task.choices || {};
  const text = state.profile.task.text || '';
  const edit = ui.start.edit || '';
  const example = task.example({ choices, text, edit });
  const prompt = task.request({ choices, text });
  return `<section class="onboard start-screen start-screen--ready">
    <p class="eyebrow">الرد جاهز</p>
    <h1>ده رد جاهز، مش مثال</h1>
    <p class="start-lead">مبني على اختياراتك انت. بدّل كلمة واحدة لو مش عاجبك، وبعدها استخدمه على طول.</p>

    <div class="start-example-card">
      <pre class="start-example" data-start-example>${formatText(example)}</pre>
      <div class="start-edits" role="group" aria-label="عدّل كلمة واحدة">
        <span class="start-edits__label">عدّل كلمة واحدة:</span>
        ${EXAMPLE_EDITS.map((item) => `<button type="button" class="chip ${edit === item.id ? 'is-selected' : ''}" data-action="start-edit-example" data-edit-id="${escapeAttr(item.id)}" aria-pressed="${edit === item.id ? 'true' : 'false'}">${formatText(item.label)}</button>`).join('')}
      </div>
      <button type="button" class="btn btn--primary btn--lg" data-action="start-copy-example">${icon('copy', 18)} انسخ الرد</button>
      ${copyPrivacyNote()}
    </div>

    <p class="start-hint">في أقواس [زي كده]؟ دي حاجات لازم تكتبها من عندك. مش بنخترع أرقام ولا مواعيد.</p>

    <details class="start-prompt-details">
      <summary>${icon('edit', 15)} الطلب اللي بنى الرد ده</summary>
      <pre class="start-prompt">${formatText(prompt)}</pre>
      <button type="button" class="btn btn--outline btn--small" data-action="start-copy-prompt">${icon('copy', 15)} انسخ الطلب</button>
      <p class="start-hint">لو حبيت، الصقه في ChatGPT أو Gemini وشوف رد تاني. ده اختياري، ومش شرط تكمل.</p>
    </details>

    <div class="start-actions">
      <button type="button" class="btn btn--primary btn--lg" data-action="start-refine">خلاص، كمّل</button>
      <button type="button" class="btn btn--ghost" data-action="start-back">${icon('chevronRight', 17)} رجوع</button>
    </div>
  </section>`;
}

function screenFour(ui) {
  return `<section class="onboard start-screen start-screen--refine">
    <p class="eyebrow">لو عايز تحسّنه</p>
    <h1>خطوة زيادة، لو محتاجها</h1>
    <p class="start-lead">الرد اللي عندك ينفع زي ما هو. لو عايز تجرّب تعديل، دي ٣ طلبات صغيرة.</p>

    <label class="field" for="start-output">
      <span class="field__label">عندك رد تاني عايز تظبطه؟ (اختياري)</span>
      <textarea class="input textarea" id="start-output" rows="4" data-input="start-output" placeholder="الصق الرد هنا">${escapeAttr(ui.start.output || '')}</textarea>
    </label>

    <div class="start-improvements">
      ${IMPROVEMENTS.map((item) => `<div class="start-improve" data-improvement="${escapeAttr(item.id)}">
        <div class="start-improve__head">
          <strong>${formatText(item.title)}</strong>
          <span>${formatText(item.hint)}</span>
        </div>
        <p class="start-improve__prompt">${formatText(item.prompt)}</p>
        <button type="button" class="btn btn--outline btn--small" data-action="start-copy-improvement" data-improvement-id="${escapeAttr(item.id)}">${icon('copy', 15)} انسخ</button>
        ${copyPrivacyNote()}
      </div>`).join('')}
    </div>

    <div class="start-actions">
      <button type="button" class="btn btn--primary btn--lg" data-action="start-finish">خلاص، كفاية</button>
      <button type="button" class="btn btn--ghost" data-action="start-back">${icon('chevronRight', 17)} رجوع</button>
    </div>
  </section>`;
}

function screenFive(state, ui) {
  const task = TASK_BY_ID[state.profile.task.id];
  const supportHref = whatsappUrl(
    PERSONA.support.whatsapp,
    `${PERSONA.support.message}\nالمهمة: ${task.label}`
  );
  return `<section class="onboard start-screen start-screen--done">
    <p class="eyebrow">٣ دقايق خلصوا</p>
    <h1>بقيت تعرف تعمل إيه</h1>

    <div class="start-capability">
      <span>بقيت تعرف:</span>
      <strong>${formatText(task.capability)}</strong>
    </div>

    <div class="start-done-lines">
      <div><span>${icon('check', 15)}</span> اخترت مهمتك</div>
      <div><span>${icon('check', 15)}</span> جهّزت رد ينفع تستخدمه</div>
      <div><span>${icon('check', 15)}</span> ${ui.start.edit ? 'عدّلت كلمة واحدة في الرد' : 'عرفت تعدّل فيه لو احتجت'}</div>
    </div>

    <p class="start-done-note">اللي عملته ده أهم حاجة في التعلم: مهمة حقيقية، ونتيجة تقدر تستخدمها. الدرس الأول هيفسّرك ليه الطلب ده اشتغل، في ٥ دقايق.</p>

    <div class="start-actions">
      <a class="btn btn--primary btn--lg" href="#/lesson/ai-basics" data-action="start-open-lesson">افهم ليه اشتغل (٥ دقايق) ${icon('chevronLeft', 18)}</a>
      <button type="button" class="btn btn--outline" data-action="start-ask-ahmed">اسأل أحمد عن مهمتي</button>
      <button type="button" class="btn btn--ghost" data-action="start-another">حاجة تانية عندي</button>
    </div>
    <p class="start-support">${icon('chat', 14)} محتاج مساعدة بشرية؟ <a href="${escapeAttr(supportHref)}" target="_blank" rel="noopener noreferrer" data-support="start-done">كلّم Artelligence على واتساب</a><span>مش دعم فوري</span></p>
  </section>`;
}

export function renderStart(state, ui) {
  const task = state.profile.task?.id ? TASK_BY_ID[state.profile.task.id] : null;
  const screen = task ? (ui.start.screen || 1) : 1;
  const header = startHeader(screen);
  const main = screen === 2 && task ? screenTwo(state, ui)
    : screen === 3 && task ? screenThree(state, ui)
      : screen === 4 && task ? screenFour(ui)
        : screen === 5 && task ? screenFive(state, ui)
          : screenOne(state, ui);
  return appShell({ header, main, className: 'app-frame--focus app-frame--onboard app-frame--start' });
}
