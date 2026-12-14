import { TASKS, TASK_BY_ID, IMPROVEMENTS } from '../../data/tasks.js';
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

function screenThree(state) {
  const task = TASK_BY_ID[state.profile.task.id];
  const prompt = task.request({
    choices: state.profile.task.choices || {},
    text: state.profile.task.text || ''
  });
  return `<section class="onboard start-screen start-screen--prompt">
    <p class="eyebrow">الطلب جاهز</p>
    <h1>انسخ دي، والصقها في ChatGPT</h1>
    <div class="start-prompt-card">
      <pre class="start-prompt">${formatText(prompt)}</pre>
      <button type="button" class="btn btn--primary btn--lg" data-action="start-copy-prompt">${icon('copy', 18)} انسخ الطلب</button>
      ${copyPrivacyNote()}
    </div>
    <ol class="start-steps">
      <li>افتح <a href="https://chatgpt.com" target="_blank" rel="noopener noreferrer">ChatGPT</a> من المتصفح، من غير تحميل.</li>
      <li>الصق الطلب واضغط Enter.</li>
      <li>ارجع هنا، وحط اللي طلعلك في الشاشة الجاية.</li>
    </ol>
    <p class="start-hint">ChatGPT مجاني من المتصفح. لو عندك Gemini، نفس الطلب بيشتغل.</p>
    <div class="start-actions">
      <button type="button" class="btn btn--primary btn--lg" data-action="start-refine">عملت كده، رجعني</button>
      <button type="button" class="btn btn--ghost" data-action="start-refine">مش عايز أفتح أداة دلوقتي</button>
    </div>
  </section>`;
}

function screenFour(ui) {
  return `<section class="onboard start-screen start-screen--refine">
    <p class="eyebrow">التحسين</p>
    <h1>اللي طلعلك، خلّيه أحسن</h1>
    <p class="start-lead">أول رد مش النهاية. عادةً محتاج تعديل واحد أو اتنين.</p>

    <label class="field" for="start-output">
      <span class="field__label">الصق اللي طلعلك (اختياري)</span>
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

function screenFive(state) {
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
      <div><span>${icon('check', 15)}</span> جهّزت الطلب بنفسك</div>
      <div><span>${icon('check', 15)}</span> عدّلت الناتج مرة</div>
    </div>

    <p class="start-done-note">اللي عملته ده هو الدرس الأول والتاني والتالت، في ٣ دقايق. الفرق إنك عملته قبل ما تسمع عنه.</p>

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
    : screen === 3 && task ? screenThree(state)
      : screen === 4 && task ? screenFour(ui)
        : screen === 5 && task ? screenFive(state)
          : screenOne(state, ui);
  return appShell({ header, main, className: 'app-frame--focus app-frame--onboard app-frame--start' });
}
