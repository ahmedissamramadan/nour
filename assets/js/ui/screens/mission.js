import { MISSION, LESSONS, BADGES } from '../../data/lessons.js';
import { PERSONA } from '../../data/persona.js';
import { TOOL_BY_ID } from '../../data/tools.js';
import {
  appShell, appHeader, icon, xpPill, progressBar, voiceNoteBubble, sectionHeader
} from '../components.js';
import { escapeAttr, formatText } from '../../core/utils.js';

const STEP_LABELS = ['فكرتك', 'جمهورك', 'البرومبت'];

function missionHeader() {
  return appHeader({
    start: `<button type="button" class="icon-btn" data-action="mission-exit" aria-label="رجوع">${icon('arrowRight', 20)}</button>`,
    center: `<div class="header-center"><span class="header-kicker">المهمة</span><strong>${formatText(MISSION.title)}</strong></div>`,
    end: xpPill(MISSION.xp),
    className: 'app-header--focus'
  });
}

function stepProgress(step) {
  return `<div class="mission-steps" aria-label="خطوات المهمة">
    ${STEP_LABELS.map((label, index) => `<div class="mission-step ${index === step ? 'is-current' : ''} ${index < step ? 'is-done' : ''}" ${index === step ? 'aria-current="step"' : ''} aria-label="الخطوة ${index + 1} من ${STEP_LABELS.length}: ${formatText(label)}${index < step ? ' — مكتملة' : ''}">
      <span>${index + 1}</span>
      <small>${formatText(label)}</small>
    </div>`).join('')}
  </div>`;
}

function typeCard(type, selected) {
  return `<button type="button" class="mission-type ${selected ? 'is-selected' : ''}" data-action="mission-type" data-value="${escapeAttr(type.id)}" aria-pressed="${selected}">
    <span class="mission-type__icon">${icon(type.icon, 18)}</span>
    <span class="mission-type__label">${formatText(type.label)}</span>
    <span class="mission-type__example">${formatText(type.example)}</span>
  </button>`;
}

function renderStepOne(ui, state) {
  const draft = ui.mission.draft;
  const note = PERSONA.voiceNotes.find((item) => item.id === 'mission');
  const showVoice = state.settings.voice && state.settings.personaMode !== 'A';
  return `<section class="mission-panel">
    <p class="eyebrow">الخطوة 1 من 3</p>
    <h1>فكرتك إيه؟</h1>
    <p class="muted">اختار نوع مشروعك، واكتب فكرة بسيطة. مش لازم تكون جاهزة 100% — هنحسنها مع بعض.</p>
    ${showVoice && note ? `<div class="mission-voice">${voiceNoteBubble(note)}</div>` : ''}
    <div class="mission-types">${MISSION.types.map((type) => typeCard(type, draft.type === type.id)).join('')}</div>
    <label class="field">
      <span class="field__label">اسم المشروع</span>
      <input class="input" type="text" name="name" data-input="mission-name" value="${escapeAttr(draft.name || '')}" placeholder="مثلاً: كشري بابا" maxlength="60" />
    </label>
    <label class="field">
      <span class="field__label">الفكرة في سطرين</span>
      <textarea class="input textarea" name="idea" data-input="mission-idea" rows="3" maxlength="240" placeholder="مثلاً: كشري بيتي في الإسكندرية، طعم بلدي وتوصيل سريع.">${escapeAttr(draft.idea || '')}</textarea>
    </label>
    <div class="mission-footer">
      <p class="tiny-muted">${icon('shield', 13)} مفيش بيانات بتتبعت لأي مكان. كل حاجة على جهازك.</p>
      <button type="button" class="btn btn--primary btn--lg" data-action="mission-next">التالي ${icon('arrowRight', 18)}</button>
    </div>
  </section>`;
}

function renderStepTwo(ui) {
  const draft = ui.mission.draft;
  return `<section class="mission-panel">
    <p class="eyebrow">الخطوة 2 من 3</p>
    <h1>لمين وليه؟</h1>
    <p class="muted">كل معلومة هنا بتقلل التخمين وتخلي الناتج أقرب ليك.</p>
    <label class="field">
      <span class="field__label">الجمهور</span>
      <input class="input" type="text" name="audience" data-input="mission-audience" value="${escapeAttr(draft.audience || '')}" placeholder="مثلاً: شباب 20-35 سنة في الإسكندرية" maxlength="120" />
    </label>
    <div class="field">
      <span class="field__label">الهدف</span>
      <div class="chip-grid">${MISSION.goals.map((goal) => `<button type="button" class="chip chip--choice ${draft.goal === goal.id ? 'is-selected' : ''}" data-action="mission-choice" data-key="goal" data-value="${escapeAttr(goal.id)}" aria-pressed="${draft.goal === goal.id}">${draft.goal === goal.id ? icon('check', 13) : ''}${formatText(goal.label)}</button>`).join('')}</div>
    </div>
    <div class="field">
      <span class="field__label">النبرة</span>
      <div class="chip-grid">${MISSION.tones.map((tone) => `<button type="button" class="chip chip--choice ${draft.tone === tone.id ? 'is-selected' : ''}" data-action="mission-choice" data-key="tone" data-value="${escapeAttr(tone.id)}" aria-pressed="${draft.tone === tone.id}">${draft.tone === tone.id ? icon('check', 13) : ''}${formatText(tone.label)}</button>`).join('')}</div>
    </div>
    <div class="field">
      <span class="field__label">المنصة</span>
      <div class="platform-grid">${MISSION.platforms.map((platform) => `<button type="button" class="platform ${draft.platform === platform.id ? 'is-selected' : ''}" data-action="mission-choice" data-key="platform" data-value="${escapeAttr(platform.id)}" aria-pressed="${draft.platform === platform.id}">
        <span class="platform__icon">${platform.type === 'landing' ? icon('layout', 19) : icon('chat', 19)}</span>
        <span>${formatText(platform.label)}</span>
      </button>`).join('')}</div>
    </div>
    <div class="mission-footer mission-footer--split">
      <button type="button" class="btn btn--ghost" data-action="mission-back">${icon('chevronRight', 18)} رجوع</button>
      <button type="button" class="btn btn--primary" data-action="mission-next">اعمل البرومبت ${icon('spark', 17)}</button>
    </div>
  </section>`;
}

function buildPrompt(draft) {
  const platform = MISSION.platforms.find((item) => item.id === draft.platform) || MISSION.platforms[0];
  const goal = MISSION.goals.find((item) => item.id === draft.goal) || MISSION.goals[0];
  const tone = MISSION.tones.find((item) => item.id === draft.tone) || MISSION.tones[0];
  const values = {
    name: draft.name || 'مشروعي',
    idea: draft.idea || 'فكرة بسيطة محتاجة تتشرح',
    audience: draft.audience || 'جمهور مصري عام',
    goal: goal.label,
    tone: tone.label,
    platformLabel: platform.label
  };
  const template = MISSION.templates[platform.type] || MISSION.templates.social;
  return template(values);
}

function renderStepThree(ui) {
  const draft = ui.mission.draft;
  const prompt = buildPrompt(draft);
  const checklist = ui.mission.checklist || [false, false, false];
  const allChecked = checklist.every(Boolean);
  const toolLinks = ['chatgpt', 'claude', 'gemini'].map((id) => TOOL_BY_ID[id]).filter(Boolean);
  return `<section class="mission-panel mission-panel--prompt">
    <p class="eyebrow">الخطوة 3 من 3</p>
    <h1>البرومبت جاهز</h1>
    <p class="muted">انسخ البرومبت، افتح أداة، والصقه. الديمو مش بيولّد المحتوى بنفسه — بيجهزلك الطلب الصح.</p>
    <div class="prompt-card">
      <div class="prompt-card__head">
        <span>${icon('spark', 15)} برومبت مخصص</span>
        <button type="button" class="icon-btn icon-btn--small" data-action="copy-prompt" data-target="#mission-prompt" aria-label="نسخ البرومبت">${icon('copy', 17)}</button>
      </div>
      <pre class="prompt-card__text" id="mission-prompt" dir="rtl">${escapeAttr(prompt)}</pre>
    </div>
    <div class="tools-row">
      <span class="tools-row__label">افتح أداة:</span>
      ${toolLinks.map((tool) => `<a class="tool-open" href="${escapeAttr(tool.url)}" target="_blank" rel="noopener noreferrer" data-action="open-tool" data-tool-id="${tool.id}"><span>${tool.letter}</span>${formatText(tool.name)}${icon('external', 12)}</a>`).join('')}
    </div>
    <div class="mission-checklist">
      <div class="mission-checklist__head">${icon('check', 16)} قبل ما تعتبر المشروع خلص</div>
      ${MISSION.checklist.map((item, index) => `<button type="button" class="check-row ${checklist[index] ? 'is-checked' : ''}" data-action="mission-check" data-index="${index}" aria-pressed="${checklist[index]}">
        <span class="check-row__box">${checklist[index] ? icon('check', 13) : ''}</span>
        <span>${formatText(item)}</span>
      </button>`).join('')}
    </div>
    <label class="field">
      <span class="field__label">ملاحظة لنفسك (اختياري)</span>
      <textarea class="input textarea" name="note" data-input="mission-note" rows="2" maxlength="240" placeholder="إيه أحسن حاجة في الناتج؟ وإيه اللي عايز تعدله؟">${escapeAttr(ui.mission.note || '')}</textarea>
    </label>
    <div class="mission-footer mission-footer--split">
      <button type="button" class="btn btn--ghost" data-action="mission-back">${icon('chevronRight', 18)} رجوع</button>
      <button type="button" class="btn btn--primary btn--lg" data-action="submit-mission" ${allChecked ? '' : 'aria-disabled="true"'}>خلصت المشروع ${icon('check', 18)}</button>
    </div>
    ${!allChecked ? `<p class="tiny-muted mission-hint">${icon('info', 13)} علّم على الـ3 خطوات عشان تقدر تسلّم.</p>` : ''}
  </section>`;
}

function lockedScreen(state) {
  const done = LESSONS.filter((lesson) => state.progress.lessons[lesson.id]?.status === 'done').length;
  const next = LESSONS.find((lesson) => state.progress.lessons[lesson.id]?.status !== 'done');
  return appShell({
    main: `<section class="locked-screen">
      <div class="locked-screen__icon">${icon('lock', 34)}</div>
      <p class="eyebrow">المهمة</p>
      <h1>لسه محتاجة الأساسيات</h1>
      <p>المشروع بيعتمد على الـ3 دروس. خلصهم الأول، وبعدين هتلاقي المهمة فتحت.</p>
      <div class="lock-progress">${progressBar(done, 3, 'الدروس المكتملة')}<span>${done}/3 دروس</span></div>
      ${next ? `<a class="btn btn--primary btn--lg" href="#/lesson/${next.id}">${icon('arrowRight', 18)} كمّل الدرس ${next.order}</a>` : ''}
      <a class="btn btn--ghost" href="#/home">ارجع للرحلة</a>
      <p class="tiny-muted">للفريق: تقدر تفتح المهمة من لوحة الديمو.</p>
    </section>`,
    className: 'app-frame--focus'
  });
}

function rewardScreen(ui, state) {
  const badge = BADGES[MISSION.badge];
  const data = state.progress.mission.data || ui.mission.draft;
  return appShell({
    main: `<section class="reward-screen">
      <div class="confetti" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
      <div class="reward-badge">${icon(badge?.icon || 'rocket', 42)}</div>
      <p class="eyebrow">مبروك!</p>
      <h1>خلصت مشروعك الأول</h1>
      <p class="muted">${formatText(data.name || 'مشروعك')} — ${formatText(data.idea || '')}</p>
      <div class="reward-stats">
        <div><strong>+${ui.mission.rewardXp || MISSION.xp}</strong><span>XP</span></div>
        <div><strong>${state.progress.badges.length}</strong><span>شارة</span></div>
        <div><strong>${state.progress.xp}</strong><span>إجمالي XP</span></div>
      </div>
      <div class="reward-badge-card">${icon(badge?.icon || 'rocket', 28)} <div><strong>${formatText(badge?.title || 'أول مشروع')}</strong><span>${formatText(badge?.desc || '')}</span></div></div>
      <div class="stack">
        <a class="btn btn--primary btn--lg" href="#/home">ارجع للرحلة ${icon('chevronLeft', 18)}</a>
        <button type="button" class="btn btn--ghost" data-action="copy-summary" data-name="${escapeAttr(data.name || '')}" data-idea="${escapeAttr(data.idea || '')}">${icon('copy', 17)} انسخ ملخص المشروع</button>
        <button type="button" class="btn btn--ghost" data-action="ask" data-question="إزاي أطور مشروعي بعد أول برومبت؟">اسأل أحمد عن الخطوة الجاية</button>
      </div>
      <p class="privacy-note">${icon('spark', 14)} خلصت الرحلة التجريبية. جرّب تسأل أحمد أو راجع الدروس من الرحلة.</p>
    </section>`,
    className: 'app-frame--focus app-frame--reward'
  });
}

export function renderMission(state, ui) {
  if (!state.progress.mission || state.progress.mission.status === 'locked') {
    if (!state.flags.missionUnlockedByDemo && LESSONS.some((lesson) => state.progress.lessons[lesson.id]?.status !== 'done')) {
      return lockedScreen(state);
    }
  }
  if (ui.mission.reward) return rewardScreen(ui, state);

  const header = missionHeader();
  const step = ui.mission.step || 0;
  const main = `${stepProgress(step)}
    ${step === 0 ? renderStepOne(ui, state) : step === 1 ? renderStepTwo(ui) : renderStepThree(ui)}`;
  return appShell({ header, main, className: 'app-frame--focus app-frame--mission' });
}
