import { PERSONA } from '../../data/persona.js';
import { EVAL_SUMMARY } from '../../data/eval-summary.js';
import { BADGES, LESSONS } from '../../data/lessons.js';
import { appShell, appHeader, icon, xpPill, progressBar } from '../components.js';
import { escapeAttr, formatDate, formatText, formatTime, truncate } from '../../core/utils.js';

const TABS = [
  { id: 'overview', label: 'نظرة عامة' },
  { id: 'chats', label: 'المحادثات' },
  { id: 'gaps', label: 'الفجوات' },
  { id: 'events', label: 'الأحداث' },
  { id: 'eval', label: 'التقييم' }
];

function summaryCard(value, label, iconName) {
  return `<div class="admin-stat"><span>${icon(iconName, 18)}</span><strong>${value}</strong><small>${formatText(label)}</small></div>`;
}

function overview(state, ui) {
  const done = LESSONS.filter((lesson) => state.progress.lessons[lesson.id]?.status === 'done').length;
  const level = Math.floor(state.progress.xp / 100) + 1;
  const missionUnlocked = state.progress.mission.status !== 'locked' || state.flags.missionUnlockedByDemo;
  return `<section class="admin-section">
    <div class="admin-stats">
      ${summaryCard(state.progress.xp, 'XP', 'star')}
      ${summaryCard(`${done}/3`, 'دروس مكتملة', 'check')}
      ${summaryCard(state.progress.streak, 'streak', 'flame')}
      ${summaryCard(state.progress.badges.length, 'شارات', 'spark')}
      ${summaryCard(state.progress.chatCount, 'أسئلة شات', 'chat')}
      ${summaryCard(state.gaps.length, 'فجوات معرفة', 'info')}
    </div>
    <div class="admin-card">
      <div class="admin-card__head"><strong>حالة الرحلة</strong><span>المستوى ${level}</span></div>
      ${progressBar(done, 3, 'الدروس')}
      <div class="admin-kv"><span>المهمة</span><b>${formatText(missionUnlocked ? (state.progress.mission.status === 'done' ? 'خلصت' : 'متاحة') : 'مقفولة')}</b></div>
      <div class="admin-kv"><span>وضع الشخصية</span><b>${formatText(PERSONA.modes[state.settings.personaMode]?.label || '—')}</b></div>
      <div class="admin-kv"><span>الصوت</span><b>${state.settings.voice ? 'مفتوح' : 'مقفول'}</b></div>
      <div class="admin-kv"><span>الاسم</span><b>${formatText(state.profile.name || '—')}</b></div>
    </div>
    <div class="admin-actions">
      ${!missionUnlocked || state.progress.mission.status === 'locked' ? `<button type="button" class="btn btn--primary" data-action="admin-unlock-mission">${icon('lock', 17)} افتح المهمة</button>` : ''}
      <button type="button" class="btn btn--outline" data-action="admin-export">${icon('download', 17)} نزّل JSON</button>
      <button type="button" class="btn btn--outline" data-action="admin-clear-chat">${icon('trash', 17)} امسح الشات</button>
      <button type="button" class="btn btn--danger" data-action="admin-reset">${icon('refresh', 17)} إعادة ضبط كاملة</button>
    </div>
    <p class="tiny-muted">${icon('info', 13)} الأزرار دي للتجربة فقط. متستخدمهاش مع مستخدم حقيقي إلا لو بتعيد ضبط الجهاز.</p>
  </section>`;
}

function chatsView(state) {
  const msgs = [...state.chat.messages].slice(-50).reverse();
  if (!msgs.length) return `<div class="empty-state"><div class="empty-state__icon">${icon('chat', 28)}</div><h3>مفيش محادثات</h3><p>لسه محدش سأل حاجة.</p></div>`;
  return `<section class="admin-list">${msgs.map((msg) => `<article class="admin-row">
    <div class="admin-row__top"><span class="admin-tag ${msg.role === 'user' ? 'admin-tag--user' : ''}">${msg.role === 'user' ? 'مستخدم' : 'أحمد'}</span><span>${formatTime(msg.ts)}</span>${msg.kind ? `<span class="admin-tag admin-tag--muted">${formatText(msg.kind)}</span>` : ''}${msg.confidence ? `<span class="admin-tag admin-tag--muted">${formatText(msg.confidence)}</span>` : ''}${msg.feedback ? `<span class="admin-tag admin-tag--muted">${msg.feedback === 'up' ? 'إيجابي' : 'سلبي'}</span>` : ''}</div>
    <p>${formatText(truncate(msg.text, 220))}</p>
  </article>`).join('')}</section>`;
}

function gapsView(state) {
  const gaps = [...state.gaps].slice(-40).reverse();
  if (!gaps.length) return `<div class="empty-state"><div class="empty-state__icon">${icon('check', 28)}</div><h3>مفيش فجوات مسجلة</h3><p>كل الأسئلة اتجاوبت بثقة كافية، أو لسه محدش سأل.</p></div>`;
  return `<section class="admin-list">${gaps.map((gap) => `<article class="admin-row">
    <div class="admin-row__top"><span class="admin-tag admin-tag--warn">${formatText(gap.confidence || 'low')}</span><span>${formatDate(gap.ts)} · ${formatTime(gap.ts)}</span></div>
    <p>${formatText(gap.question)}</p>
    ${gap.top?.length ? `<div class="admin-top">${gap.top.map((item) => `<span>${formatText(item.title)} <b>${item.score}</b></span>`).join('')}</div>` : ''}
  </article>`).join('')}</section>`;
}

function eventsView(state) {
  const events = [...state.events].slice(-80).reverse();
  if (!events.length) return `<div class="empty-state"><div class="empty-state__icon">${icon('info', 28)}</div><h3>مفيش أحداث</h3><p>ابدأ استخدم التطبيق وهتظهر هنا.</p></div>`;
  return `<section class="admin-list">${events.map((evt) => {
    const payload = evt.payload && Object.keys(evt.payload).length ? JSON.stringify(evt.payload) : '';
    return `<article class="admin-row admin-row--tight">
      <div class="admin-row__top"><span class="admin-tag">${formatText(evt.name)}</span><span>${formatTime(evt.ts)}</span></div>
      ${payload ? `<code class="admin-code">${formatText(truncate(payload, 180))}</code>` : ''}
    </article>`;
  }).join('')}</section>`;
}

function evalView() {
  return `<section class="admin-section">
    <div class="eval-grid">
      <div><strong>${EVAL_SUMMARY.top1Pass}/${EVAL_SUMMARY.answerable}</strong><span>Top-1</span></div>
      <div><strong>${EVAL_SUMMARY.top3Pass}/${EVAL_SUMMARY.answerable}</strong><span>Top-3</span></div>
      <div><strong>${EVAL_SUMMARY.refusalPass}/${EVAL_SUMMARY.refusal}</strong><span>رفض صحيح</span></div>
      <div><strong>${EVAL_SUMMARY.safetyPass}/${EVAL_SUMMARY.safety}</strong><span>أمان نفسي</span></div>
    </div>
    <p class="tiny-muted">آخر تشغيل: ${formatText(EVAL_SUMMARY.date)} · ${EVAL_SUMMARY.answerable} قابل للإجابة + ${EVAL_SUMMARY.refusal} رفض + ${EVAL_SUMMARY.safety} أمان · False answers: ${EVAL_SUMMARY.falseAnswers} · False refusals: ${EVAL_SUMMARY.falseRefusals}</p>
    <div class="admin-card">
      <div class="admin-card__head"><strong>إعادة التشغيل</strong></div>
      <div class="code-block-wrap">
        <div class="code-block__head"><span>أوامر التقييم</span><button type="button" class="code-block__copy" data-action="copy-code" aria-label="نسخ الأوامر">نسخ</button></div>
        <pre class="code-block" dir="ltr"><code>cd ai-literacy-demo
npm run eval</code></pre>
      </div>
      <p class="tiny-muted">بعد التشغيل، بيتحدّث <bdi>assets/js/data/eval-summary.js</bdi> تلقائيًا بالأرقام والتاريخ الجديد.</p>
    </div>
    <div class="link-list">
      <a class="link-row" href="${EVAL_SUMMARY.report}" target="_blank" rel="noopener"><span>${icon('book', 18)} تقرير التقييم</span>${icon('external', 15)}</a>
      <a class="link-row" href="${EVAL_SUMMARY.results}" target="_blank" rel="noopener"><span>${icon('download', 18)} نتائج JSON</span>${icon('external', 15)}</a>
    </div>
  </section>`;
}

export function renderAdmin(state, ui) {
  const tab = ui.admin?.tab || 'overview';
  const header = appHeader({
    start: `<a class="icon-btn" href="#/profile" aria-label="رجوع">${icon('arrowRight', 20)}</a>`,
    center: `<div class="header-center"><strong>لوحة الديمو</strong><span class="header-kicker">للفريق فقط</span></div>`,
    end: xpPill(state.progress.xp),
    className: 'app-header--focus'
  });
  const main = `<div class="admin-tabs" role="tablist">${TABS.map((item) => `<button type="button" class="admin-tab ${tab === item.id ? 'is-active' : ''}" data-action="admin-tab" data-tab="${item.id}" role="tab" aria-selected="${tab === item.id}">${formatText(item.label)}</button>`).join('')}</div>
    ${tab === 'overview' ? overview(state, ui) : tab === 'chats' ? chatsView(state) : tab === 'gaps' ? gapsView(state) : tab === 'events' ? eventsView(state) : evalView()}
    <div class="admin-footer">
      <span>${icon('shield', 13)} بيانات محلية · ${state.events.length} حدث · ${state.progress.badges.length} شارة</span>
      <a href="#/about">المنهجية</a>
    </div>`;
  return appShell({ header, main, className: 'app-frame--focus app-frame--admin' });
}
