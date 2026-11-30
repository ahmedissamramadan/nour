// مكوّنات واجهة قابلة لإعادة الاستخدام.
import { BADGES } from '../data/lessons.js';
import { PERSONA } from '../data/persona.js';
import { escapeAttr, formatText, safeUrl } from '../core/utils.js';

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
  chat: '<path d="M21 12a8 8 0 0 1-8 8H7l-4 2 1.2-4.6A8 8 0 1 1 21 12Z"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>',
  tools: '<path d="m14.7 6.3 3 3"/><path d="M5 19l4.5-1 9-9a2.1 2.1 0 0 0-3-3l-9 9L5 19Z"/><path d="M14 5l5 5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  flame: '<path d="M12 22c4 0 7-2.7 7-6.5 0-3-1.8-5.2-3.5-7.5C14 5.8 13 3.5 13 2c-3 2-5 5-5 8 0 1 .3 2 .8 2.8C7.5 12 6 13.7 6 16c0 3.3 2.5 6 6 6Z"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>',
  send: '<path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/>',
  speaker: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15 9a4 4 0 0 1 0 6"/><path d="M18 6a8 8 0 0 1 0 12"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  play: '<path d="m8 5 11 7-11 7V5Z"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  external: '<path d="M14 3h7v7"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/>',
  download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/>',
  book: '<path d="M4 4h7a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H4V4Z"/><path d="M20 4h-5a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h6V4Z"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a7.9 7.9 0 0 0 .1-6l2-1.2-2-3.4-2.1 1a8 8 0 0 0-5.2-3L12 2H8l-.2 2.4a8 8 0 0 0-5.2 3l-2.1-1-2 3.4 2 1.2a7.9 7.9 0 0 0 .1 6l-2 1.2 2 3.4 2.1-1a8 8 0 0 0 5.2 3L8 22h4l.2-2.4a8 8 0 0 0 5.2-3l2.1 1 2-3.4-2.1-1.2Z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-.9.7-1.5 1.2-1.5 2.5"/><path d="M12 17h.01"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15 9a4 4 0 0 1 0 6"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="1"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/><path d="M10 12v2h4v-2"/>',
  store: '<path d="M4 10v10h16V10"/><path d="M3 4h18l-1.5 6H4.5L3 4Z"/><path d="M8 4v6M12 4v6M16 4v6"/><path d="M9 20v-5h6v5"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-1 5.8V16a4 4 0 0 0 4 4h1V4H9Z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 1 5.8V16a4 4 0 0 1-4 4h-1V4h1Z"/><path d="M9 9h2M13 14h2"/>',
  rocket: '<path d="M14 4c3-2 6-1 6-1s1 3-1 6l-6 6-4-4 5-7Z"/><path d="m9 15-3 3"/><path d="M5 19c-1 1-1 2-1 2s1 0 2-1"/><circle cx="16" cy="7" r="1.5"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="m8.5 13-1 8 4.5-2 4.5 2-1-8"/>',
  library: '<path d="M4 4h4v16H4zM10 4h4v16h-4zM16 5l3.5-1 2 15.5-3.5 1z"/>',
  utensils: '<path d="M6 3v8M3 3v5a3 3 0 0 0 6 0V3M6 11v10"/><path d="M17 3v18M14 8c0-3 1.5-5 3-5s3 2 3 5-1.5 5-3 5"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.8 2.8-2.2-2.2 2.8-2.8Z"/>',
  package: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
  lightbulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3Z"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 9h18M9 21V9"/>'
};

export function badgeIcon(badgeId) {
  return BADGES[badgeId]?.icon || 'spark';
}

export function icon(name, size = 20, className = '') {
  const inner = ICONS[name] || ICONS.spark;
  return `<svg class="icon ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

export function appLogo(size = 40) {
  return `<span class="brand-mark" style="--logo-size:${size}px" aria-hidden="true">
    <svg viewBox="0 0 1076 1000" role="img" focusable="false" fill="currentColor">
      <circle cx="124.8" cy="793.85" r="124.8"/>
      <path d="M 404.16,11.80 C 413.44,-4.40 436.91,-4.09 445.76,12.34 L 888.70,834.83 C 921.86,896.41 968.00,987.50 1073.25,992.50 C 1076.00,994.00 1075.00,1000.00 1069.50,1000.00 L 788.45,1000.00 C 711.66,1000.00 641.07,957.84 604.66,890.23 L 279.88,287.14 C 269.83,268.48 270.12,245.95 280.65,227.55 Z"/>
    </svg>
  </span>`;
}

export function brandLockup({ size = 32, href = '#/home', wordmark = true, label = 'Artelligence' } = {}) {
  return `<a class="brand-link" href="${href}" aria-label="${escapeAttr(label)}">
    <span class="brand-lockup">${appLogo(size)}${wordmark ? `<span class="brand-wordmark">${escapeAttr(label)}</span>` : ''}</span>
  </a>`;
}

export function appShell({ header = '', main = '', nav = '', className = '' }) {
  return `<div class="app-frame ${className}">
    ${header}
    <main class="app-main" id="app-main">${main}</main>
    ${nav}
  </div>`;
}

export function appHeader({ start = '', center = '', end = '', className = '' }) {
  return `<header class="app-header ${className}">
    <div class="app-header__side">${start}</div>
    <div class="app-header__center">${center}</div>
    <div class="app-header__side app-header__side--end">${end}</div>
  </header>`;
}

export function avatar(size = 'md') {
  // في المقاسات الصغيرة الحرف «أ» بيتلخبط مع أيقونة معلومات،
  // فنستخدم أيقونة شخص واضحة. المقاسات الكبيرة تفضل بالحرف.
  const content = size === 'sm' ? icon('user', 16) : PERSONA.heroInitial;
  return `<span class="avatar avatar--${size}" aria-hidden="true">${content}</span>`;
}

export function xpPill(xp) {
  return `<span class="pill pill--xp" title="نقاط الخبرة">${icon('star', 15)} <bdi>${xp}</bdi> XP</span>`;
}

export function streakPill(streak) {
  return `<span class="pill pill--streak" title="أيام متتالية">${icon('flame', 15)} <bdi>${streak}</bdi></span>`;
}

export function progressBar(value, max, label = '') {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return `<div class="progress" role="progressbar" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="${max}" aria-label="${escapeAttr(label || 'التقدم')}">
    <div class="progress__bar" style="width:${pct}%"></div>
  </div>`;
}

export function bottomNav(active = 'home') {
  const items = [
    { id: 'home', label: 'الرحلة', icon: 'home', href: '#/home' },
    { id: 'chat', label: 'اسأل أحمد', icon: 'chat', href: '#/chat' },
    { id: 'tools', label: 'الأدوات', icon: 'tools', href: '#/tools' },
    { id: 'profile', label: 'أنا', icon: 'user', href: '#/profile' }
  ];
  return `<nav class="bottom-nav" aria-label="التنقل الرئيسي">
    ${items.map((item) => `<a class="bottom-nav__item ${active === item.id ? 'is-active' : ''}" href="${item.href}" ${active === item.id ? 'aria-current="page"' : ''}>
      ${icon(item.icon, 21)}
      <span>${item.label}</span>
    </a>`).join('')}
  </nav>`;
}

export function sourceChips(sources = []) {
  if (!sources.length) return '';
  return `<div class="source-list">
    <div class="source-list__label">${icon('book', 15)} المصادر</div>
    <div class="source-list__items">
      ${sources.map((source) => {
        const url = safeUrl(source.url);
        return `<a class="source-chip" href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer" data-action="source" data-source-title="${escapeAttr(source.title || '')}" data-source-url="${escapeAttr(url)}">
          <span>${formatText(source.title || 'مصدر')}</span>
          ${icon('external', 13)}
        </a>`;
      }).join('')}
    </div>
  </div>`;
}

export function relatedChips(related = []) {
  if (!related.length) return '';
  return `<div class="related-row">
    <span class="related-row__label">${icon('spark', 14)} كمان:</span>
    ${related.map((item) => `<button type="button" class="chip chip--suggest" data-action="ask" data-question="${escapeAttr(item.title)}">${formatText(item.title)}</button>`).join('')}
  </div>`;
}

export function badgeChip(badgeId, earned = true) {
  const badge = BADGES[badgeId];
  if (!badge) return '';
  return `<div class="badge-card ${earned ? 'is-earned' : 'is-locked'} badge-card--${badge.color}">
    <div class="badge-card__icon" aria-hidden="true">${icon(badgeIcon(badge.id), 18)}</div>
    <div class="badge-card__body">
      <div class="badge-card__title">${formatText(badge.title)}</div>
      <div class="badge-card__desc">${formatText(badge.desc)}</div>
    </div>
    ${earned ? `<span class="badge-card__check">${icon('check', 14)}</span>` : `<span class="badge-card__check">${icon('lock', 13)}</span>`}
  </div>`;
}

export function voiceNoteBubble(note, { compact = false } = {}) {
  if (!note) return '';
  return `<div class="voice-note ${compact ? 'voice-note--compact' : ''}" data-readable>
    <button type="button" class="voice-note__play" data-action="play-voice" data-note-id="${escapeAttr(note.id)}" aria-label="تشغيل الرسالة الصوتية: ${escapeAttr(note.title)}">
      ${icon('play', 19)}
    </button>
    <div class="voice-note__main">
      <div class="voice-note__top">
        <strong>${formatText(note.title)}</strong>
        <span class="voice-note__tag">عينة تجريبية</span>
      </div>
      <div class="voice-note__wave" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="height:${8 + ((i * 7) % 15)}px"></i>`).join('')}</div>
      <div class="voice-note__meta"><span>${formatText(note.duration)}</span><span>صوت تجريبي — مش صوت أحمد الحقيقي</span></div>
    </div>
    <details class="voice-note__transcript">
      <summary>النص</summary>
      <p>${formatText(note.transcript)}</p>
    </details>
  </div>`;
}

export function emptyState(iconName, title, text, actionHtml = '') {
  return `<div class="empty-state">
    <div class="empty-state__icon">${icon(iconName, 28)}</div>
    <h3>${formatText(title)}</h3>
    <p>${formatText(text)}</p>
    ${actionHtml}
  </div>`;
}

export function statCard(value, label, iconName = 'spark') {
  return `<div class="stat-card">
    <div class="stat-card__icon">${icon(iconName, 18)}</div>
    <div class="stat-card__value">${value}</div>
    <div class="stat-card__label">${formatText(label)}</div>
  </div>`;
}

export function sectionHeader(title, actionHtml = '') {
  return `<div class="section-head">
    <h2>${formatText(title)}</h2>
    ${actionHtml || ''}
  </div>`;
}

export function disclosureNote() {
  return `<div class="disclosure-note">${icon('info', 15)} <span>${formatText(PERSONA.shortDisclosure)}</span></div>`;
}
