import { LESSONS, BADGES } from '../../data/lessons.js';
import { PERSONA } from '../../data/persona.js';
import { TASK_BY_ID } from '../../data/tasks.js';
import {
  appShell, appHeader, icon, xpPill, progressBar, voiceNoteBubble,
} from '../components.js';
import { escapeAttr, formatText, renderBlocks } from '../../core/utils.js';

// أرقام عربي هندي (١ ٢ ٣) موحّدة مع خطوات مكتب الوكلاء.
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arNum = (n) => String(n).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)]);

function lessonHeader(lesson, index, total) {
  return appHeader({
    start: `<button type="button" class="icon-btn" data-action="lesson-exit" aria-label="رجوع">${icon('arrowRight', 20)}</button>`,
    center: `<div class="header-center"><span class="header-kicker">الدرس ${arNum(lesson.order)} من ${arNum(3)}</span><strong>${formatText(lesson.title)}</strong></div>`,
    end: xpPill(lesson.xp),
    className: 'app-header--focus'
  });
}

function stepProgress(current, total) {
  return `<div class="lesson-progress">
    <div class="lesson-progress__top"><span>خطوة ${arNum(current + 1)} من ${arNum(total)}</span><span>${arNum(Math.round(((current + 1) / total) * 100))}%</span></div>
    ${progressBar(current + 1, total, 'تقدم الدرس')}
  </div>`;
}

function optionButton({ option, selected, submitted, correct, disabled, action, qid = '', index = 0 }) {
  let cls = 'answer';
  if (submitted) {
    if (option.correct) cls += ' is-correct';
    else if (selected) cls += ' is-wrong';
  } else if (selected) {
    cls += ' is-selected';
  }
  return `<button type="button" class="${cls}" data-action="${action}" ${qid ? `data-qid="${escapeAttr(qid)}"` : ''} data-index="${index}" ${disabled ? 'disabled' : ''} aria-pressed="${selected}">
    <span class="answer__marker">${submitted && option.correct ? icon('check', 14) : submitted && selected ? icon('close', 14) : String.fromCharCode(65 + index)}</span>
    <span class="answer__body">
      <span class="answer__text">${formatText(option.text)}</span>
      ${submitted && (selected || option.correct) && option.feedback ? `<span class="answer__feedback">${formatText(option.feedback)}</span>` : ''}
    </span>
  </button>`;
}

function taskRecap(state) {
  const task = state.profile.task;
  const meta = task?.id ? TASK_BY_ID[task.id] : null;
  if (!meta || task.status !== 'done') return '';
  return `<div class="start-lesson-recap">
    <div class="start-lesson-recap__kicker">${icon('spark', 14)} ده اللي عملته قبل شوية</div>
    <strong class="start-lesson-recap__task">${formatText(meta.label)}</strong>
    <p>${formatText(meta.lessonLink)}</p>
    <a class="btn btn--outline btn--small" href="#/start">افتح مهمتك ${icon('chevronLeft', 14)}</a>
  </div>`;
}

function renderTextStep(lesson, step, ui, state) {
  const isFirst = ui.lesson.stepIndex === 0;
  const showVoice = isFirst && lesson.voiceNoteId && state.settings.voice && state.settings.personaMode !== 'A';
  const note = PERSONA.voiceNotes.find((item) => item.id === lesson.voiceNoteId);
  return `<div class="lesson-step">
    ${isFirst && lesson.order === 1 ? taskRecap(state) : ''}
    <div class="lesson-step__head">
      <span class="step-badge">${icon('book', 15)} شرح</span>
      <h1>${formatText(step.title)}</h1>
    </div>
    ${showVoice && note ? `<div class="lesson-voice">${voiceNoteBubble(note)}</div>` : ''}
    <div class="rich-body">${renderBlocks(step.blocks)}</div>
  </div>`;
}

function renderExampleStep(step) {
  return `<div class="lesson-step">
    <div class="lesson-step__head">
      <span class="step-badge step-badge--example">${icon('eye', 15)} مثال</span>
      <h1>${formatText(step.title)}</h1>
    </div>
    <div class="rich-body">${renderBlocks(step.blocks)}</div>
  </div>`;
}

function renderTaskStep(step, ui) {
  const selected = ui.lesson.taskAnswer;
  const submitted = selected !== null && selected !== undefined;
  return `<div class="lesson-step">
    <div class="lesson-step__head">
      <span class="step-badge step-badge--practice">${icon('target', 15)} جرّب</span>
      <h1>${formatText(step.title)}</h1>
    </div>
    <p class="lesson-instruction">${formatText(step.instruction)}</p>
    <div class="answer-list">
      ${step.options.map((option, index) => optionButton({
        option,
        selected: selected === option.id,
        submitted: submitted,
        correct: option.correct,
        disabled: false,
        action: 'task-answer',
        index
      })).join('')}
    </div>
    ${submitted ? `<div class="feedback-box ${step.options.find((o) => o.id === selected)?.correct ? 'is-success' : 'is-warn'}">
      <div class="feedback-box__icon">${step.options.find((o) => o.id === selected)?.correct ? icon('check', 18) : icon('info', 18)}</div>
      <div><strong>${step.options.find((o) => o.id === selected)?.correct ? 'صح!' : 'خلينا نفكر تاني'}</strong><p>${formatText(step.options.find((o) => o.id === selected)?.feedback || step.explanation)}</p></div>
    </div>` : ''}
    ${submitted ? `<p class="lesson-note">${formatText(step.explanation)}</p>` : ''}
  </div>`;
}

function renderQuizStep(step, ui) {
  const answers = ui.lesson.quizAnswers || {};
  const answeredCount = Object.keys(answers).length;
  const correctCount = step.questions.filter((q) => answers[q.id] === q.correct).length;
  const score = Math.round((correctCount / step.questions.length) * 100);
  const tally = answeredCount
    ? `${arNum(correctCount)} من ${arNum(answeredCount)} صح${answeredCount === step.questions.length ? ` · ${arNum(score)}%` : ''}`
    : 'لسه ما جاوبتش';
  return `<div class="lesson-step">
    <div class="lesson-step__head">
      <span class="step-badge step-badge--quiz">${icon('question', 15)} اختبار</span>
      <h1>${formatText(step.title)}</h1>
    </div>
    <div class="quiz-meta"><span>${arNum(answeredCount)}/${arNum(step.questions.length)} إجابات</span><span>${tally}</span></div>
    <div class="quiz-list">
      ${step.questions.map((q, qi) => {
        const answered = answers[q.id] !== undefined;
        const picked = answers[q.id];
        return `<div class="quiz-card ${answered ? 'is-answered' : ''}">
          <div class="quiz-card__q"><span>${qi + 1}</span><p>${formatText(q.q)}</p></div>
          <div class="answer-list answer-list--compact">
            ${q.options.map((option, oi) => {
              const selected = picked === oi;
              const correct = oi === q.correct;
              let cls = 'answer answer--small';
              if (answered) {
                if (correct) cls += ' is-correct';
                else if (selected) cls += ' is-wrong';
              } else if (selected) cls += ' is-selected';
              return `<button type="button" class="${cls}" data-action="quiz-answer" data-qid="${escapeAttr(q.id)}" data-index="${oi}" ${answered ? 'disabled' : ''} aria-pressed="${selected}">
                <span class="answer__marker">${answered && correct ? icon('check', 13) : answered && selected ? icon('close', 13) : String.fromCharCode(65 + oi)}</span>
                <span class="answer__text">${formatText(option)}</span>
              </button>`;
            }).join('')}
          </div>
          ${answered ? `<div class="quiz-feedback ${picked === q.correct ? 'is-success' : 'is-warn'}">${picked === q.correct ? icon('check', 15) : icon('info', 15)} <span>${formatText(q.explanation)}</span></div>` : ''}
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

function renderSummaryStep(lesson, step, state) {
  const related = [
    { title: 'إزاي AI بيغلط؟' },
    { title: 'إزاي أكتب برومبت أحسن؟' }
  ];
  return `<div class="lesson-step">
    <div class="summary-hero">
      <div class="summary-hero__icon">${icon('check', 30)}</div>
      <p class="eyebrow">وصلت لآخر خطوة</p>
      <h1>${formatText(step.title)}</h1>
      <p class="muted">${formatText(step.next || '')}</p>
    </div>
    <div class="takeaways">
      ${step.points.map((point, index) => `<div class="takeaway"><span>${index + 1}</span><p>${formatText(point)}</p></div>`).join('')}
    </div>
    <div class="summary-ask">
      <div class="summary-ask__head">${icon('chat', 18)} عايز تسأل أحمد عن الدرس؟</div>
      <div class="quick-ask__chips">${related.map((q) => `<button type="button" class="chip chip--suggest" data-action="ask" data-question="${escapeAttr(q.title)}">${formatText(q.title)}</button>`).join('')}</div>
    </div>
    <p class="tiny-muted">المحتوى مبني على مصادر رسمية ومراجعة بشرية. <a href="#/about">اعرف أكتر عن المنهجية</a></p>
  </div>`;
}

function lockedScreen(lesson) {
  const prev = LESSONS[lesson.order - 2];
  const main = `<section class="locked-screen">
    <div class="locked-screen__icon">${icon('lock', 34)}</div>
    <p class="eyebrow">الدرس ${arNum(lesson.order)}</p>
    <h1>لسه مقفول</h1>
    <p>كمّل الدرس اللي قبله الأول، وبعدين هيفتح لك. الترتيب مدروس عشان كل درس يبني على اللي قبله.</p>
    ${prev ? `<a class="btn btn--primary" href="#/lesson/${prev.id}">${icon('arrowRight', 17)} ارجع للدرس ${arNum(prev.order)}</a>` : ''}
    <a class="btn btn--ghost" href="#/home">الرحلة</a>
  </section>`;
  return appShell({ main, className: 'app-frame--focus' });
}

function rewardScreen(lesson, ui, state) {
  const badge = BADGES[lesson.badge];
  const nextLesson = LESSONS.find((item) => item.order === lesson.order + 1);
  const allDone = LESSONS.every((item) => state.progress.lessons[item.id]?.status === 'done');
  const ctaHref = nextLesson ? `#/lesson/${nextLesson.id}` : '#/mission';
  const ctaLabel = nextLesson ? 'الدرس الجاي' : 'روح للمشروع';
  return appShell({
    main: `<section class="reward-screen">
      <div class="confetti" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
      <div class="reward-badge">${icon(badge?.icon || 'award', 42)}</div>
      <p class="eyebrow">${ui.lesson.review ? 'مراجعة' : 'مبروك!'}</p>
      <h1>${ui.lesson.review ? 'رجعت للمراجعة' : 'خلصت الدرس'}</h1>
      <p class="muted">${formatText(lesson.title)}</p>
      <div class="reward-stats">
        <div><strong>+${ui.lesson.rewardXp || 0}</strong><span>XP</span></div>
        <div><strong>${ui.lesson.quizPercent || 0}%</strong><span>نتيجة الاختبار</span></div>
        <div><strong>${state.progress.badges.length}</strong><span>شارة</span></div>
      </div>
      ${badge && !ui.lesson.review ? `<div class="reward-badge-card">${icon(badge.icon, 28)} <div><strong>${formatText(badge.title)}</strong><span>${formatText(badge.desc)}</span></div></div>` : ''}
      <div class="stack">
        <a class="btn btn--primary btn--lg" href="${ctaHref}">${ctaLabel} ${icon('chevronLeft', 18)}</a>
        <a class="btn btn--ghost" href="#/home">ارجع للرحلة</a>
        <button type="button" class="btn btn--ghost" data-action="ask" data-question="إزاي أطبق اللي اتعلمته في الدرس ده؟">اسأل أحمد عن التطبيق</button>
      </div>
      ${allDone ? `<p class="privacy-note">${icon('spark', 14)} خلصت الدروس! المهمة دلوقتي متاحة.</p>` : ''}
    </section>`,
    className: 'app-frame--focus app-frame--reward'
  });
}

export function renderLesson(state, ui, lessonId) {
  const lesson = LESSONS.find((item) => item.id === lessonId);
  if (!lesson) {
    return appShell({ main: `<section class="empty-state"><h1>الدرس مش موجود</h1><a class="btn btn--primary" href="#/home">الرحلة</a></section>`, className: 'app-frame--focus' });
  }
  const progress = state.progress.lessons[lesson.id];
  const prevDone = lesson.order === 1 || state.progress.lessons[LESSONS[lesson.order - 2].id]?.status === 'done';
  if (!prevDone) return lockedScreen(lesson);
  if (ui.lesson.reward) return rewardScreen(lesson, ui, state);

  const step = lesson.steps[ui.lesson.stepIndex] || lesson.steps[0];
  const isLast = ui.lesson.stepIndex === lesson.steps.length - 1;
  const isReview = progress?.status === 'done';
  const taskAnswered = ui.lesson.taskAnswer !== null && ui.lesson.taskAnswer !== undefined;
  const taskCorrect = step.type === 'task'
    ? Boolean(step.options.find((option) => option.id === ui.lesson.taskAnswer)?.correct)
    : false;
  const quizAnswered = step.type === 'quiz' ? step.questions.every((q) => ui.lesson.quizAnswers?.[q.id] !== undefined) : true;
  const nextDisabled = (step.type === 'task' && !taskCorrect) || (step.type === 'quiz' && !quizAnswered);
  const quizPercent = step.type === 'quiz'
    ? Math.round((step.questions.filter((q) => ui.lesson.quizAnswers?.[q.id] === q.correct).length / step.questions.length) * 100)
    : (ui.lesson.quizPercent || progress?.quizScore || 0);

  const stepHtml = step.type === 'text' ? renderTextStep(lesson, step, ui, state)
    : step.type === 'example' ? renderExampleStep(step)
    : step.type === 'task' ? renderTaskStep(step, ui)
    : step.type === 'quiz' ? renderQuizStep(step, ui)
    : renderSummaryStep(lesson, step, state);

  const header = lessonHeader(lesson, ui.lesson.stepIndex, lesson.steps.length);
  const main = `${stepProgress(ui.lesson.stepIndex, lesson.steps.length)}
    ${isReview ? `<div class="review-banner">${icon('eye', 15)} وضع المراجعة · مش هتاخد XP تاني.</div>` : ''}
    ${stepHtml}
    <div class="lesson-footer">
      ${nextDisabled ? `<p class="lesson-footer__hint">${step.type === 'quiz' ? 'جاوب كل الأسئلة عشان تكمل.' : taskAnswered ? 'الإجابة دي مش صح. جرّب اختيار تاني عشان تكمل.' : 'اختار الإجابة الصح عشان تكمل.'}</p>` : ''}
      <button type="button" class="btn btn--primary btn--lg" data-action="lesson-next" ${nextDisabled ? 'disabled' : ''}>
        ${isLast ? (isReview ? 'ارجع للرحلة' : `خلص الدرس +${lesson.xp} XP`) : 'التالي'} ${icon(isLast ? 'check' : 'arrowRight', 18)}
      </button>
    </div>`;

  // نخلي بيانات الاختبار متاحة لشاشة المكافأة.
  ui.lesson.quizPercent = quizPercent;
  ui.lesson.isReview = isReview;
  return appShell({ header, main, className: 'app-frame--focus app-frame--lesson' });
}
