import { LESSONS, MISSION, BADGES } from '../../data/lessons.js';
import { PERSONA } from '../../data/persona.js';
import { TOOLS } from '../../data/tools.js';
import { GOAL_LABELS } from '../../data/profile-options.js';
import { TASK_BY_ID } from '../../data/tasks.js';
import {
  appShell, appHeader, brandLockup, avatar, bottomNav, icon, xpPill, streakPill,
  progressBar, voiceNoteBubble, sectionHeader, disclosureNote
} from '../components.js';
import { escapeAttr, formatText } from '../../core/utils.js';

const TIPS = [
  'اطلب من الأداة تقييم إجابتها بنفسها. غالبًا هتلاقيها ذكرت نقطة ناقصة.',
  'لما تكتب برومبت، ابدأ بالهدف قبل التفاصيل. الوضوح أهم من الطول.',
  'خليك حذر في الأرقام والأسماء والتواريخ. راجعها من مصدر تاني.',
  'متشاركش بيانات شخصية أو أسرار شغل في أدوات AI العامة.',
  'أول رد = مسودة. اطلب بدائل، وبعدين اختار وعدّل.',
  'لو الإجابة طويلة، اطلب: "اختصرها في 5 نقاط للتنفيذ".',
  'استخدم AI في المهام المتكررة: تلخيص، صياغة، ترتيب أفكار، إعداد مسودات.'
];

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'صباح الخير';
  if (hour >= 12 && hour < 17) return 'نهارك سعيد';
  if (hour >= 17 && hour < 23) return 'مساء الخير';
  return 'أهلاً';
}

function nextItem(state) {
  const nextLesson = LESSONS.find((lesson) => state.progress.lessons[lesson.id]?.status !== 'done');
  if (nextLesson) {
    return {
      type: 'lesson',
      id: nextLesson.id,
      title: nextLesson.title,
      subtitle: nextLesson.subtitle,
      duration: nextLesson.duration,
      xp: nextLesson.xp,
      href: `#/lesson/${nextLesson.id}`,
      cta: state.progress.lessons[nextLesson.id]?.status === 'in_progress' ? 'كمّل الدرس' : 'ابدأ الدرس',
      index: nextLesson.order
    };
  }
  if (state.progress.mission.status !== 'done') {
    return {
      type: 'mission',
      id: MISSION.id,
      title: MISSION.title,
      subtitle: MISSION.subtitle,
      duration: MISSION.duration,
      xp: MISSION.xp,
      href: '#/mission',
      cta: 'ابدأ المشروع',
      index: 4
    };
  }
  return {
    type: 'done',
    id: 'done',
    title: 'خلصت الرحلة',
    subtitle: 'راجع الدروس، جرّب المشروع تاني، أو اسأل أحمد أي حاجة.',
    href: '#/chat',
    cta: 'اسأل أحمد',
    index: 4
  };
}

function journeyStatus(state, item, index) {
  if (item.type === 'lesson') {
    const progress = state.progress.lessons[item.id];
    if (progress?.status === 'done') return 'done';
    const previousDone = index === 0 || state.progress.lessons[LESSONS[index - 1].id]?.status === 'done';
    return previousDone ? 'current' : 'locked';
  }
  if (state.progress.mission.status === 'done') return 'done';
  return state.progress.mission.status === 'available' || state.progress.mission.status === 'in_progress' ? 'current' : 'locked';
}

function journeyNode(state, item, index) {
  const status = journeyStatus(state, item, index);
  const done = status === 'done';
  const current = status === 'current';
  const locked = status === 'locked';
  const isLesson = item.type === 'lesson';
  const badge = BADGES[item.badge];
  const href = isLesson ? `#/lesson/${item.id}` : '#/mission';
  const label = done ? 'راجع' : locked ? 'مقفول' : isLesson ? (current ? 'ابدأ' : 'افتح') : 'ابدأ';
  const content = `<div class="journey-node__marker">
      ${done ? icon('check', 18) : locked ? icon('lock', 16) : item.type === 'mission' ? icon('rocket', 17) : `<span>${index + 1}</span>`}
    </div>
    <div class="journey-node__body">
      <div class="journey-node__top">
        <span class="journey-node__kicker">${isLesson ? `الدرس ${index + 1}` : 'المهمة'}</span>
        <span class="journey-node__meta">${icon('clock', 13)} ${item.duration} د · ${item.xp} XP</span>
      </div>
      <h3>${formatText(item.title)}</h3>
      <p>${formatText(item.subtitle || (isLesson ? '' : MISSION.subtitle))}</p>
      ${badge ? `<div class="journey-node__badge">${icon(badge.icon, 12)} ${formatText(badge.title)}</div>` : ''}
    </div>
    <div class="journey-node__end">
      ${locked ? `<span class="mini-lock">${icon('lock', 14)}</span>` : `<span class="journey-node__cta">${label} ${icon('chevronLeft', 14)}</span>`}
    </div>`;

  if (locked) {
    return `<div class="journey-node is-locked" aria-disabled="true">${content}</div>`;
  }
  return `<a class="journey-node ${done ? 'is-done' : ''} ${current ? 'is-current' : ''}" href="${href}" data-action="journey-open" data-type="${item.type}" data-id="${escapeAttr(item.id)}">${content}</a>`;
}

function toolsPreview() {
  const tools = [TOOLS[0], TOOLS[1], TOOLS[2], TOOLS[6]];
  return `<div class="mini-tools">${tools.map((tool) => `<a class="mini-tool" href="#/tools" aria-label="${escapeAttr(tool.name)}">\n    <span class="mini-tool__letter">${tool.letter}</span>\n    <span>${formatText(tool.name)}</span>\n  </a>`).join('')}</div>`;
}

function badgePreview(state) {
  const earned = new Set(state.progress.badges);
  const ids = ['first-light', 'first-prompt', 'prompt-engineer', 'first-project', 'curious'];
  return `<div class="badge-preview">${ids.map((id) => {
    const badge = BADGES[id];
    const has = earned.has(id);
    return `<button type="button" class="badge-mini ${has ? 'is-earned' : ''}" data-action="badge-info" data-badge-id="${id}" aria-label="${escapeAttr(badge.title)}">
      <span class="badge-mini__icon">${has ? icon(badge.icon, 15) : icon('lock', 14)}</span>
      <span class="badge-mini__title">${formatText(badge.title)}</span>
    </button>`;
  }).join('')}</div>`;
}

function taskCard(state) {
  const task = state.profile.task;
  const meta = task?.id ? TASK_BY_ID[task.id] : null;
  if (!meta) return '';
  const done = task.status === 'done';
  return `<section class="start-home-task ${done ? 'is-done' : ''}" aria-labelledby="home-task-title">
    <div class="start-home-task__top">
      <span class="start-home-task__kicker">${icon('target', 14)} مهمتك</span>
      <span class="pill">${done ? 'خلصتها' : 'ناقصة خطوة'}</span>
    </div>
    <h2 id="home-task-title">${formatText(meta.label)}</h2>
    <p>${done ? 'خلصتها. تقدر ترجع للدرس الأول أو تبدأ حاجة تانية.' : 'ناقصة خطوة. كمّلها في دقيقة.'}</p>
    <div class="start-home-task__actions">
      <a class="btn btn--primary btn--small" href="${done ? '#/lesson/ai-basics' : '#/start'}">${done ? 'كمّل الدرس الأول' : 'كمّل مهمتك'}</a>
      <button type="button" class="btn btn--ghost btn--small" data-action="start-another">حاجة تانية</button>
    </div>
  </section>`;
}

function officeCard(state) {
  const office = state.office || {};
  const runs = office.runs || [];
  const hasContract = Boolean(office.contract?.role);
  const status = office.decision ? 'فيه قرار' : hasContract ? 'عقد مكتوب' : office.chosen ? 'مهمة مختارة' : 'لسه فاضي';
  const ar = (n) => String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  const meta = runs.length ? `${ar(runs.length)} مخرج مسجل` : 'ابدأ بتفكيك شغلك';
  return `<a class="office-home-card" href="#/office">
    <span class="office-home-card__top"><span class="office-home-card__meta">${icon('route', 14)} مكتب الوكلاء</span><span class="pill">${status}</span></span>
    <strong>وكيل واحد، ست خطوات</strong>
    <p>عقد، معيار قبل التشغيل، سجل مراجعة، وقرار. من غير موديل جوّه التطبيق.</p>
    <span class="office-home-card__meta">${meta} ${icon('chevronLeft', 15)}</span>
  </a>`;
}

function capabilityLine(state) {
  const capabilities = state.progress.capabilities || [];
  if (!capabilities.length) return '';
  const count = capabilities.length === 1 ? '١' : String(capabilities.length);
  return `<div class="home-hero__capability">${icon('spark', 14)} بقيت تعرف ${count} حاجة · آخرها: ${formatText(capabilities[capabilities.length - 1])}</div>`;
}

export function renderHome(state, ui) {
  const name = state.profile.name?.trim() || 'صاحبنا';
  const level = Math.floor(state.progress.xp / 100) + 1;
  const levelXp = state.progress.xp % 100;
  const doneLessons = LESSONS.filter((lesson) => state.progress.lessons[lesson.id]?.status === 'done').length;
  const next = nextItem(state);
  const voiceNote = PERSONA.voiceNotes.find((note) => note.id === 'welcome');
  const showVoice = state.settings.voice && state.settings.personaMode !== 'A';
  const tip = TIPS[new Date().getDate() % TIPS.length];
  const goalLabel = GOAL_LABELS[state.profile.goal] || 'هدفك';
  const greet = greeting();

  const header = appHeader({
    start: brandLockup({ size: 34, label: PERSONA.appName, tagline: PERSONA.studioLine }),
    center: '',
    end: `<div class="header-pills">${streakPill(state.progress.streak)}${xpPill(state.progress.xp)}<a class="header-avatar" href="#/profile" aria-label="حسابي">${avatar('sm')}</a></div>`,
    className: 'app-header--home'
  });

  const main = `
    <section class="greeting">
      <div>
        <p class="eyebrow">${formatText(greet)} · ${formatText(goalLabel)}</p>
        <h1>${formatText(greet)}، ${formatText(name)}</h1>
        <p class="muted">خطوة صغيرة النهارده أحسن من خطة كبيرة بكرة.</p>
      </div>
    </section>

    ${taskCard(state)}

    <section class="home-hero">
      <div class="home-hero__decor" aria-hidden="true"><span></span><span></span><span></span></div>
      <div class="home-hero__top">
        <span class="pill pill--soft">${icon('spark', 14)} رحلتك في AI</span>
        <span class="home-hero__level">المستوى ${level}</span>
      </div>
      <h2>${formatText(next.title)}</h2>
      <p>${formatText(next.subtitle)}</p>
      <div class="home-hero__progress">
        ${progressBar(levelXp, 100, 'تقدم المستوى')}
        <span>${levelXp}/100 XP للمستوى ${level + 1}</span>
      </div>
      ${capabilityLine(state)}
      <div class="home-hero__bottom">
        <div class="home-hero__stats">
          <span>${icon('check', 14)} ${doneLessons}/3 دروس</span>
          <span>${icon('star', 14)} ${state.progress.xp} XP</span>
        </div>
        <a class="btn btn--light" href="${next.href}">${formatText(next.cta)} ${icon('chevronLeft', 16)}</a>
      </div>
    </section>

    <section class="book-callout" aria-labelledby="book-callout-title">
      <div class="book-callout__top">
        <span class="book-callout__kicker">ARTELLIGENCE · BOOK</span>
        <span class="pill">${formatText(PERSONA.book.status)}</span>
      </div>
      <h2 id="book-callout-title">${formatText(PERSONA.book.title)}</h2>
      <p>${formatText(PERSONA.book.lede)}</p>
      <div class="book-callout__actions">
        <a class="btn btn--outline btn--small" href="#/book">اعرف التفاصيل ${icon('chevronLeft', 14)}</a>
        <span class="book-callout__note">${formatText(PERSONA.book.placeholder)}</span>
      </div>
    </section>

    ${showVoice ? `<section class="section section--tight">${voiceNoteBubble(voiceNote)}</section>` : ''}

    <section class="quick-ask">
      <button type="button" class="quick-ask__bar" data-action="focus-chat" aria-label="اسأل أحمد">
        <span class="quick-ask__icon">${icon('chat', 19)}</span>
        <span class="quick-ask__placeholder">اسأل أحمد أي حاجة عن AI…</span>
        <span class="quick-ask__mic">${icon('mic', 18)}</span>
      </button>
      <div class="quick-ask__chips">
        ${PERSONA.suggestions.slice(0, 3).map((q) => `<button type="button" class="chip chip--suggest" data-action="ask" data-question="${escapeAttr(q)}">${formatText(q)}</button>`).join('')}
      </div>
    </section>

    <section class="section">
      ${sectionHeader('رحلتك', `<span class="section-head__hint">${doneLessons}/4 خطوات</span>`)}
      <div class="journey">
        ${LESSONS.map((lesson, index) => journeyNode(state, { ...lesson, type: 'lesson' }, index)).join('')}
        ${journeyNode(state, { ...MISSION, type: 'mission' }, 3)}
      </div>
    </section>

    <section class="section">
      ${sectionHeader('مكتب الوكلاء', '<span class="section-head__hint">جديد</span>')}
      ${officeCard(state)}
    </section>

    <section class="section">
      ${sectionHeader('أدوات هتسمع عنها', `<a class="text-link" href="#/tools">كل الأدوات ${icon('chevronLeft', 14)}</a>`)}
      ${toolsPreview()}
      <p class="tiny-muted">آخر تحديث: نوفمبر 2026، التفاصيل والأسعار بتتغير، راجع الموقع الرسمي.</p>
    </section>

    <section class="section">
      ${sectionHeader('شاراتك', `<a class="text-link" href="#/profile">كل الشارات ${icon('chevronLeft', 14)}</a>`)}
      ${badgePreview(state)}
    </section>

    <section class="tip-card">
      <div class="tip-card__icon">${icon('spark', 20)}</div>
      <div>
        <div class="tip-card__label">نصيحة النهارده</div>
        <p>${formatText(tip)}</p>
      </div>
    </section>

    <footer class="home-footer">
      ${disclosureNote()}
      <p class="tiny-muted">ديمو تجريبي · شغال أوفلاين وتقدمك بيتحفظ لو وافقت. <a href="#/about">عن التطبيق</a></p>
    </footer>
  `;

  return appShell({ header, main, nav: bottomNav('home'), className: 'app-frame--home' });
}
