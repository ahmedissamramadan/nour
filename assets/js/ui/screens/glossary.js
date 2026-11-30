import { GLOSSARY } from '../../data/glossary.js';
import { appShell, appHeader, icon, disclosureNote } from '../components.js';
import { escapeAttr, formatText } from '../../core/utils.js';

export function renderGlossary(state, ui) {
  const query = ui.glossary?.query || '';
  const q = query.trim().toLowerCase();
  const filtered = GLOSSARY.filter((item) => !q || [item.term, item.en, item.def].join(' ').toLowerCase().includes(q));
  const header = appHeader({
    start: `<a class="icon-btn" href="#/profile" aria-label="رجوع">${icon('arrowRight', 20)}</a>`,
    center: `<div class="header-center"><strong>قاموس المصطلحات</strong><span class="header-kicker">${GLOSSARY.length} مصطلح</span></div>`,
    end: '',
    className: 'app-header--focus'
  });
  const main = `<section class="page-intro page-intro--compact">
    <p class="eyebrow">من غير تعقيد</p>
    <h1>كل مصطلح في سطرين</h1>
    <p>لو قابلت كلمة مش فاهمها في الدرس أو الشات، دوّر عليها هنا. التعريفات مبسطة للمبتدئين.</p>
  </section>
  <form class="search-bar" data-form="glossary-search" role="search">
    <span class="search-bar__icon">${icon('search', 18)}</span>
    <input class="search-bar__input" type="search" name="query" data-input="glossary-search" value="${escapeAttr(query)}" placeholder="دوّر على مصطلح…" aria-label="بحث في المصطلحات" />
  </form>
  <div class="tools-meta"><span id="glossary-count">${filtered.length} مصطلح</span><span>${icon('book', 13)} عربي + English</span></div>
  <div class="glossary-list" id="glossary-list">
    ${filtered.map((item) => `<article class="glossary-item" data-glossary-item data-search="${escapeAttr([item.term, item.en, item.def].join(' ').toLowerCase())}">
      <div class="glossary-item__head"><h3>${formatText(item.term)}</h3><span class="glossary-item__en">${formatText(item.en)}</span></div>
      <p>${formatText(item.def)}</p>
    </article>`).join('')}
  </div>
  <div class="empty-state" id="glossary-empty" hidden>
    <div class="empty-state__icon">${icon('search', 28)}</div>
    <h3>مفيش مصطلح بالاسم ده</h3>
    <p>جرّب كلمة أبسط أو بالإنجليزي.</p>
  </div>
  <footer class="home-footer">
    ${disclosureNote()}
    <p class="tiny-muted">التعريفات تعليمية ومبسطة، مش تعريفات قانونية أو أكاديمية.</p>
  </footer>`;
  return appShell({ header, main, className: 'app-frame--focus app-frame--glossary' });
}
