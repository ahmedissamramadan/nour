import { bookReward } from '../../data/reward.js';
import { LESSONS, MISSION, BADGES } from '../../data/lessons.js';
import { APP_VERSION, PERSONA } from '../../data/persona.js';
import { THEMES } from '../../data/themes.js';
import { GOAL_LABELS, LEVEL_LABELS, STYLE_LABELS } from '../../data/profile-options.js';
import {
  appShell, appHeader, bookRewardCard, brandLockup, bottomNav, avatar, icon, xpPill, streakPill, progressBar,
  sectionHeader, badgeChip, disclosureNote
} from '../components.js';
import { escapeAttr, formatText, whatsappUrl } from '../../core/utils.js';
import { syncSection } from '../privacy.js';

function settingRow({ key, iconName, title, desc, value }) {
  return `<button type="button" class="settings-row ${value ? 'is-on' : ''}" data-action="toggle-setting" data-key="${key}" aria-pressed="${value}">
    <span class="settings-row__icon">${icon(iconName, 19)}</span>
    <span class="settings-row__body"><strong>${formatText(title)}</strong><small>${formatText(desc)}</small></span>
    <span class="switch ${value ? 'is-on' : ''}" aria-hidden="true"><span></span></span>
  </button>`;
}

function themeCard(theme, selected) {
  const preview = theme.preview;
  const previewStyle = [
    `--theme-preview-bg:${preview.bg}`,
    `--theme-preview-surface:${preview.surface}`,
    `--theme-preview-ink:${preview.ink}`,
    `--theme-preview-line:${preview.line}`
  ].join(';');
  return `<button type="button" class="theme-card ${selected ? 'is-selected' : ''}" data-action="set-theme" data-theme="${theme.id}" aria-pressed="${selected}" aria-label="ثيم ${escapeAttr(theme.label)}">
    <span class="theme-card__preview" style="${previewStyle}" aria-hidden="true"></span>
    <span class="theme-card__body"><strong>${formatText(theme.label)}</strong><small>${formatText(theme.desc)}</small></span>
    <span class="theme-card__check">${selected ? icon('check', 14) : ''}</span>
  </button>`;
}

function lessonRow(state, lesson, index) {
  const progress = state.progress.lessons[lesson.id];
  const previousDone = index === 0 || state.progress.lessons[LESSONS[index - 1].id]?.status === 'done';
  const locked = !previousDone;
  const done = progress?.status === 'done';
  const inProgress = progress?.status === 'in_progress';
  const statusLabel = done ? 'خلصت' : inProgress ? 'كمّل' : locked ? 'مقفول' : 'لسه';
  const cls = done ? 'is-done' : inProgress ? 'is-progress' : locked ? 'is-locked' : '';
  const content = `<span class="lesson-row__index">${done ? icon('check', 15) : locked ? icon('lock', 14) : lesson.order}</span>
    <span class="lesson-row__body"><strong>${formatText(lesson.title)}</strong><small>${done ? `${progress.quizScore || 0}% في الاختبار` : `${lesson.duration} دقايق · ${lesson.xp} XP`}</small></span>
    <span class="lesson-row__status">${statusLabel}</span>`;
  if (locked) return `<div class="lesson-row ${cls}">${content}</div>`;
  return `<a class="lesson-row ${cls}" href="#/lesson/${lesson.id}">${content}</a>`;
}

function missionRow(state) {
  const status = state.progress.mission.status;
  const done = status === 'done';
  const available = status === 'available' || status === 'in_progress' || state.flags.missionUnlockedByDemo;
  const cls = done ? 'is-done' : available ? 'is-progress' : 'is-locked';
  const label = done ? 'خلصت' : available ? 'افتح' : 'مقفول';
  const content = `<span class="lesson-row__index">${done ? icon('check', 15) : available ? icon('rocket', 15) : icon('lock', 14)}</span>
    <span class="lesson-row__body"><strong>${formatText(MISSION.title)}</strong><small>${done ? 'برومبت مشروعك جاهز' : `${MISSION.duration} دقايق · ${MISSION.xp} XP`}</small></span>
    <span class="lesson-row__status">${label}</span>`;
  if (!available && !done) return `<div class="lesson-row ${cls}">${content}</div>`;
  return `<a class="lesson-row ${cls}" href="#/mission">${content}</a>`;
}

export function renderProfile(state, ui) {
  const profile = state.profile;
  const level = Math.floor(state.progress.xp / 100) + 1;
  const levelXp = state.progress.xp % 100;
  const done = LESSONS.filter((lesson) => state.progress.lessons[lesson.id]?.status === 'done').length;
  const earned = new Set(state.progress.badges);
  const mode = PERSONA.modes[state.settings.personaMode] || PERSONA.modes.B;
  const supportHref = whatsappUrl(PERSONA.support.whatsapp, PERSONA.support.message);

  const header = appHeader({
    start: brandLockup({ size: 32, label: PERSONA.appName }),
    center: '',
    end: `<div class="header-pills">${streakPill(state.progress.streak)}${xpPill(state.progress.xp)}</div>`,
    className: 'app-header--home'
  });

  const main = `
    <section class="profile-hero">
      <div class="profile-hero__avatar">${avatar('xl')}<span class="profile-hero__level">${level}</span></div>
      <div class="profile-hero__info">
        <p class="eyebrow">${formatText(LEVEL_LABELS[profile.level] || 'متعلم')}</p>
        <h1>${formatText(profile.name?.trim() || 'صاحبنا')}</h1>
        <p>${formatText(GOAL_LABELS[profile.goal] || 'رحلتك في AI')} · ${formatText(STYLE_LABELS[profile.style] || 'تعلّم')}</p>
      </div>
      <button type="button" class="icon-btn" data-action="edit-profile" aria-label="تعديل البيانات">${icon('edit', 18)}</button>
    </section>

    <section class="level-box">
      <div class="level-box__top"><span>المستوى ${level}</span><span>${levelXp}/100 XP</span></div>
      ${progressBar(levelXp, 100, 'تقدم المستوى')}
      <p>${100 - levelXp} XP للمستوى الجاي</p>
    </section>

    <section class="stats-grid">
      <div class="stat-card"><div class="stat-card__icon">${icon('star', 18)}</div><div class="stat-card__value">${state.progress.xp}</div><div class="stat-card__label">XP</div></div>
      <div class="stat-card"><div class="stat-card__icon">${icon('flame', 18)}</div><div class="stat-card__value">${state.progress.streak}</div><div class="stat-card__label">أيام متتالية</div></div>
      <div class="stat-card"><div class="stat-card__icon">${icon('check', 18)}</div><div class="stat-card__value">${done}/3</div><div class="stat-card__label">دروس</div></div>
      <div class="stat-card"><div class="stat-card__icon">${icon('spark', 18)}</div><div class="stat-card__value">${earned.size}</div><div class="stat-card__label">شارات</div></div>
    </section>

    ${bookRewardCard(bookReward(state))}

    <section class="book-callout book-callout--compact">
      <div class="book-callout__top">
        <span class="book-callout__kicker">ARTELLIGENCE · BOOK</span>
        <span class="pill">${formatText(PERSONA.book.status)}</span>
      </div>
      <h2>${formatText(PERSONA.book.title)}</h2>
      <p>${formatText(PERSONA.book.placeholder)}</p>
      <div class="book-callout__actions">
        <a class="btn btn--outline btn--small" href="#/book">صفحة الكتاب ${icon('chevronLeft', 14)}</a>
      </div>
    </section>

    <section class="section">
      ${sectionHeader('رحلتك', `<a class="text-link" href="#/home">الرحلة ${icon('chevronLeft', 14)}</a>`)}
      <div class="lesson-list">
        ${LESSONS.map((lesson, index) => lessonRow(state, lesson, index)).join('')}
        ${missionRow(state)}
      </div>
    </section>

    <section class="section">
      ${sectionHeader('الشارات', `<span class="section-head__hint">${earned.size}/${Object.keys(BADGES).length}</span>`)}
      <div class="badge-grid">${Object.keys(BADGES).map((id) => badgeChip(id, earned.has(id))).join('')}</div>
    </section>

    <section class="section">
      ${sectionHeader('التفضيلات')}
      <div class="settings-list">
        ${settingRow({ key: 'voice', iconName: 'volume', title: 'الرسائل الصوتية', desc: 'شغّل تسجيلات صوتية تجريبية للرسائل والدروس.', value: state.settings.voice })}
        ${settingRow({ key: 'largeText', iconName: 'eye', title: 'خط أكبر', desc: 'كبّر النص عشان القراءة تبقى أسهل.', value: state.settings.largeText })}
        ${settingRow({ key: 'reducedMotion', iconName: 'spark', title: 'تقليل الحركة', desc: 'قلل الأنيميشن والانتقالات.', value: state.settings.reducedMotion })}
      </div>
    </section>

    ${syncSection()}

    <section class="section">
      ${sectionHeader('ثيم التطبيق', `<span class="section-head__hint">${Object.keys(THEMES).length} ثيمات</span>`)}
      <p class="section-desc">اختار إحساس الواجهة. الشعار والتباين ثابتين في كل الثيمات.</p>
      <div class="theme-list" role="group" aria-label="ثيم التطبيق">
        ${Object.values(THEMES).map((theme) => themeCard(theme, state.settings.theme === theme.id)).join('')}
      </div>
    </section>

    <section class="section">
      ${sectionHeader('وضع الشخصية', `<span class="section-head__hint">للتجربة</span>`)}
      <p class="section-desc">الديمو بيختبر 3 أشكال للشخصية. الوضع الحالي: <strong>${formatText(mode.label)}</strong>.</p>
      <div class="mode-list">
        ${Object.values(PERSONA.modes).map((item) => `<button type="button" class="mode-card ${state.settings.personaMode === item.id ? 'is-selected' : ''}" data-action="set-persona" data-mode="${item.id}" aria-pressed="${state.settings.personaMode === item.id}">
          <span class="mode-card__letter">${item.id}</span>
          <span class="mode-card__body"><strong>${formatText(item.label)}</strong><small>${formatText(item.desc)}</small></span>
          <span class="mode-card__check">${state.settings.personaMode === item.id ? icon('check', 14) : ''}</span>
        </button>`).join('')}
      </div>
    </section>

    <section class="section">
      ${sectionHeader('مصادر ومساعدة')}
      <div class="link-list">
        <a class="link-row" href="#/glossary"><span>${icon('book', 18)} قاموس المصطلحات</span>${icon('chevronLeft', 16)}</a>
        <a class="link-row" href="#/about"><span>${icon('info', 18)} عن التطبيق والمنهجية</span>${icon('chevronLeft', 16)}</a>
        <a class="link-row" href="${escapeAttr(supportHref)}" target="_blank" rel="noopener noreferrer" data-support="profile"><span>${icon('chat', 18)} محتاج مساعدة بشرية؟ واتساب</span>${icon('external', 16)}</a>
      </div>
      <p class="tiny-muted support-caption">${formatText(PERSONA.support.note)}</p>
    </section>

    <section class="section danger-zone">
      <button type="button" class="btn btn--danger btn--block" data-action="reset-demo">${icon('trash', 16)} مسح كل بياناتي</button>
      <p class="tiny-muted">هيمسح التقدم والمحادثات من جهازك، ولو الحفظ شغال بيمسح كمان اللي على السيرفر. مفيش رجوع.</p>
    </section>

    <footer class="home-footer">
      ${disclosureNote()}
      <p class="tiny-muted">${formatText(PERSONA.appName)} · ${formatText(PERSONA.studioLine)} · ديمو تجريبي v${APP_VERSION}</p>
    </footer>
  `;
  return appShell({ header, main, nav: bottomNav('profile'), className: 'app-frame--profile' });
}
