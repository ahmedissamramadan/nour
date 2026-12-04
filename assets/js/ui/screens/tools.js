import { PERSONA } from '../../data/persona.js';
import { TOOLS, TOOL_CATEGORIES, TOOL_BY_ID } from '../../data/tools.js';
import {
  appShell, appHeader, brandLockup, bottomNav, icon, disclosureNote
} from '../components.js';
import { escapeAttr, formatText, safeUrl } from '../../core/utils.js';

function categoryLabel(id) {
  return TOOL_CATEGORIES.find((cat) => cat.id === id)?.label || '';
}

function toolCard(tool) {
  const alternatives = (tool.alternatives || []).map((id) => TOOL_BY_ID[id]).filter(Boolean);
  const search = [tool.name, tool.tagline, tool.bestFor, categoryLabel(tool.category), tool.id].join(' ').toLowerCase();
  return `<article class="tool-card" id="tool-${escapeAttr(tool.id)}" data-tool-card data-search="${escapeAttr(search)}">
    <div class="tool-card__head">
      <div class="tool-card__logo" aria-hidden="true">${tool.letter}</div>
      <div class="tool-card__title">
        <h3>${formatText(tool.name)}</h3>
        <span class="tool-card__cat">${formatText(categoryLabel(tool.category))}</span>
      </div>
      <a class="btn btn--small btn--outline" href="${escapeAttr(safeUrl(tool.url))}" target="_blank" rel="noopener noreferrer" data-action="open-tool" data-tool-id="${tool.id}">افتح ${icon('external', 14)}</a>
    </div>
    <p class="tool-card__tagline">${formatText(tool.tagline)}</p>
    <div class="tool-card__facts">
      <div><span>${icon('check', 14)} مناسب لـ</span><p>${formatText(tool.bestFor)}</p></div>
      <div class="is-warn"><span>${icon('info', 14)} خد بالك</span><p>${formatText(tool.watchOut)}</p></div>
    </div>
    <details class="tool-card__details">
      <summary>إزاي تبدأ في 3 خطوات ${icon('chevronLeft', 14)}</summary>
      <ol class="tool-steps">${tool.steps.map((step, index) => `<li><span>${index + 1}</span>${formatText(step)}</li>`).join('')}</ol>
    </details>
    <div class="tool-card__footer">
      <div class="tool-card__alts"><span>بدائل:</span>${alternatives.map((alt) => `<button type="button" class="chip chip--tiny" data-action="tool-jump" data-tool-id="${alt.id}">${formatText(alt.name)}</button>`).join('')}</div>
      <span class="tool-card__updated">آخر تحديث: ${formatText(tool.lastVerified)}</span>
    </div>
  </article>`;
}

export function renderTools(state, ui) {
  const category = ui.tools.category || 'all';
  const query = ui.tools.query || '';
  const q = query.trim().toLowerCase();
  const filtered = TOOLS.filter((tool) => {
    const inCategory = category === 'all' || tool.category === category;
    const haystack = [tool.name, tool.tagline, tool.bestFor, categoryLabel(tool.category)].join(' ').toLowerCase();
    return inCategory && (!q || haystack.includes(q));
  });
  const header = appHeader({
    start: brandLockup({ size: 32, label: PERSONA.appName }),
    center: '',
    end: `<span class="pill pill--count">${TOOLS.length} أداة</span>`,
    className: 'app-header--home'
  });
  const main = `
    <section class="page-intro">
      <p class="eyebrow">دليل عملي</p>
      <h1>أدوات AI اللي تستاهل تجربها</h1>
      <p>مش محتاج تجرب كل حاجة. اختار أداة تناسب مهمتك، وابدأ بخطوة صغيرة. كل الأدوات ليها مواقع رسمية وروابط تحت.</p>
    </section>

    <form class="search-bar" data-form="tools-search" role="search">
      <span class="search-bar__icon">${icon('search', 18)}</span>
      <input class="search-bar__input" type="search" name="query" data-input="tools-search" value="${escapeAttr(query)}" placeholder="دوّر على أداة أو استخدام…" aria-label="بحث في الأدوات" />
    </form>

    <div class="filter-row" role="tablist" aria-label="فئات الأدوات">
      ${TOOL_CATEGORIES.map((cat) => `<button type="button" class="chip chip--filter ${category === cat.id ? 'is-selected' : ''}" data-action="tool-category" data-category="${cat.id}" role="tab" aria-selected="${category === cat.id}">${formatText(cat.label)}</button>`).join('')}
    </div>

    <div class="tools-meta"><span id="tools-count">${filtered.length} أداة</span><span>${icon('info', 13)} التفاصيل والأسعار بتتغير · راجع الموقع الرسمي.</span></div>

    <div class="tools-grid" id="tools-grid">
      ${filtered.map(toolCard).join('')}
    </div>
    <div class="empty-state" id="tools-empty" hidden>
      <div class="empty-state__icon">${icon('search', 28)}</div>
      <h3>مفيش نتائج</h3>
      <p>جرّب كلمة تانية أو اختار "الكل".</p>
    </div>

    <section class="section tools-note">
      <div class="callout callout--info">
        <div class="callout__title">${icon('shield', 16)} قاعدة مهمة</div>
        <div class="callout__body">الأداة مش بديل عن تفكيرك. راجع الناتج، اتحقق من المصادر، ومتشاركش بيانات شخصية أو أسرار شغل في الأدوات العامة.</div>
      </div>
      ${disclosureNote()}
      <p class="tiny-muted">أسماء الأدوات وعلاماتها التجارية ملك أصحابها. الديمو مش تابع لأي شركة منهم.</p>
    </section>
  `;
  return appShell({ header, main, nav: bottomNav('tools'), className: 'app-frame--tools' });
}
