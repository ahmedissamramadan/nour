// مكوّنات واجهة قابلة لإعادة الاستخدام.
import { BADGES } from '../data/lessons.js';
import { PERSONA } from '../data/persona.js';
import { escapeAttr, formatText, safeUrl } from '../core/utils.js';
import { ICON_PACK, ICON_PACK_META } from './artelligence-icons.js';


export function badgeIcon(badgeId) {
  return BADGES[badgeId]?.icon || 'spark';
}

export function icon(name, size = 20, className = '') {
  const iconName = ICON_PACK[name] ? name : 'spark';
  const inner = ICON_PACK[iconName];
  const classes = className ? `icon ${className}` : 'icon';
  return `<svg class="${classes}" data-icon="${escapeAttr(iconName)}" data-pack="artelligence" width="${size}" height="${size}" viewBox="${ICON_PACK_META.viewBox}" fill="none" stroke="currentColor" stroke-width="${ICON_PACK_META.strokeWidth}" stroke-linecap="${ICON_PACK_META.strokeLinecap}" stroke-linejoin="${ICON_PACK_META.strokeLinejoin}" aria-hidden="true">${inner}</svg>`;
}

export function appLogo(size = 40) {
  // علامة نور: شروق (نقطة + أشعة + أفق) بنفس هندسة Artelligence: أطراف مربعة ونقطة صلبة.
  return `<span class="brand-mark" style="--logo-size:${size}px" aria-hidden="true">
    <svg viewBox="0 0 100 100" role="img" focusable="false" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="square">
      <circle cx="50" cy="60" r="9.5" fill="currentColor" stroke="none"/>
      <path d="M29.00 60.00L20.00 60.00"/><path d="M31.81 49.50L17.09 41.00"/><path d="M39.50 41.81L34.00 32.29"/><path d="M50.00 39.00L50.00 14.00"/><path d="M60.50 41.81L66.00 32.29"/><path d="M68.19 49.50L82.91 41.00"/><path d="M71.00 60.00L80.00 60.00"/>
      <path d="M12 74H88"/>
    </svg>
  </span>`;
}

export function studioMark(size = 14) {
  // توقيع Artelligence الأصلي من غير تعديل، للاستخدام الصغير بجانب «من Artelligence».
  return `<span class="brand-mark brand-mark--studio" style="--logo-size:${size}px" aria-hidden="true">
    <svg viewBox="0 0 1076 1000" role="img" focusable="false" fill="currentColor">
      <circle cx="124.8" cy="793.85" r="124.8"/>
      <path d="M 404.16,11.80 C 413.44,-4.40 436.91,-4.09 445.76,12.34 L 888.70,834.83 C 921.86,896.41 968.00,987.50 1073.25,992.50 C 1076.00,994.00 1075.00,1000.00 1069.50,1000.00 L 788.45,1000.00 C 711.66,1000.00 641.07,957.84 604.66,890.23 L 279.88,287.14 C 269.83,268.48 270.12,245.95 280.65,227.55 Z"/>
    </svg>
  </span>`;
}

export function brandLockup({ size = 32, href = '#/home', wordmark = true, label = 'نور', tagline = '' } = {}) {
  const ariaLabel = wordmark && tagline ? `${label} ${tagline}` : label;
  return `<a class="brand-link" href="${href}" aria-label="${escapeAttr(ariaLabel)}">
    <span class="brand-lockup">${appLogo(size)}${wordmark ? `<span class="brand-text"><span class="brand-wordmark">${escapeAttr(label)}</span>${tagline ? `<span class="brand-sub">${escapeAttr(tagline)}</span>` : ''}</span>` : ''}</span>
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
    { id: 'home', label: 'الرحلة', icon: 'route', href: '#/home' },
    { id: 'chat', label: 'اسأل أحمد', icon: 'chat', href: '#/chat' },
    { id: 'tools', label: 'الأدوات', icon: 'tools', href: '#/tools' },
    { id: 'services', label: 'خدمات', icon: 'briefcase', href: '#/services' },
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

export function relatedChips(related = [], label = '') {
  if (!related.length) return '';
  return `<div class="related-row">
    <span class="related-row__label">${icon('spark', 14)} ${formatText(label || 'كمان:')}</span>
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
    <button type="button" class="voice-note__play" data-action="play-voice" data-note-id="${escapeAttr(note.id)}" aria-label="تشغيل الرسالة الصوتية: ${escapeAttr(note.title)}" aria-pressed="false">
      ${icon('play', 19)}
    </button>
    <div class="voice-note__main">
      <div class="voice-note__top">
        <strong>${formatText(note.title)}</strong>
        <span class="voice-note__tag">تسجيل تجريبي</span>
      </div>
      <div class="voice-note__wave" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="height:${8 + ((i * 7) % 15)}px"></i>`).join('')}</div>
      <div class="voice-note__meta"><span>${formatText(note.duration)}</span><span>صوت اصطناعي · مش صوت أحمد الحقيقي</span></div>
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

// بطاقة مكافأة الكتاب: مقفول، أو متبقي كام نقطة، أو redeem.
export function bookRewardCard(rw) {
  const link = rw.bookUrl ? `<a class="btn btn--outline btn--small" href="${escapeAttr(safeUrl(rw.bookUrl))}" target="_blank" rel="noopener noreferrer">افتح صفحة الكتاب ${icon('external', 14)}</a>` : '';
  let body;
  if (rw.mode === 'sell') {
    body = `<p>الكتاب بقى متاح.</p>${rw.sellUrl ? `<a class="btn btn--primary btn--small" href="${escapeAttr(safeUrl(rw.sellUrl))}" target="_blank" rel="noopener noreferrer">اطلب الكتاب</a>` : ''}`;
  } else if (rw.redeemed) {
    body = `<p>كودك محفوظ:</p><p class="reward-code" dir="ltr">${escapeAttr(rw.code)}</p><p class="tiny-muted">الكتاب لسه بيتجهز. الكود ده بيفضل باسمك، وهتلاقي الكتاب هنا أول ما ينزل.</p>${link}`;
  } else if (rw.unlocked) {
    body = `<p>وصلت للحد المطلوب. الكتاب لسه بيتجهز، بس تقدر تحفظ كودك دلوقتي.</p><button type="button" class="btn btn--primary btn--block" data-action="book-redeem">${icon('award', 16)} احفظ كودي</button>`;
  } else {
    body = `<p>الكتاب لسه بيتجهز. باقي <strong>${rw.left}</strong> نقطة، والكود بيتحفظ باسمك أول ما توصل.</p>`;
  }
  return `<section class="reward-card ${rw.unlocked || rw.redeemed ? 'is-open' : ''}">
    <div class="reward-card__head"><span>${icon(rw.unlocked || rw.redeemed ? 'award' : 'lock', 18)}</span><strong>مكافأة الكتاب</strong><small>${rw.xp}/${rw.threshold} نقطة</small></div>
    <div class="reward-bar" aria-hidden="true"><span style="width:${rw.pct}%"></span></div>
    ${body}
  </section>`;
}
