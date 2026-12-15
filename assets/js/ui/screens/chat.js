import { PERSONA } from '../../data/persona.js';
import { TASK_BY_ID } from '../../data/tasks.js';
import { answer, indexStats } from '../../core/rag.js';
import {
  appShell, appHeader, avatar, icon, sourceChips, relatedChips, disclosureNote
} from '../components.js';
import { escapeAttr, formatText, whatsappUrl } from '../../core/utils.js';

const CONF_LABEL = { high: 'ثقة عالية', medium: 'ثقة متوسطة', low: 'ثقة منخفضة' };

function humanSupportHref() {
  return whatsappUrl(PERSONA.support.whatsapp, PERSONA.support.message);
}

function humanSupportCta(source = 'chat-message') {
  return `<a class="msg-support" href="${escapeAttr(humanSupportHref())}" target="_blank" rel="noopener noreferrer" data-support="${escapeAttr(source)}">${icon('chat', 14)} محتاج مساعدة بشرية؟ واتساب ${icon('external', 12)}</a>`;
}

function chatHeader(state) {
  return appHeader({
    start: `<a class="icon-btn" href="#/home" aria-label="رجوع">${icon('arrowRight', 20)}</a>`,
    center: `<div class="chat-head"><span class="chat-head__avatar">${avatar('sm')}</span><div><h1>${formatText(PERSONA.heroName)}</h1><small>مساعد ذكي تعليمي</small></div></div>`,
    end: `<div class="header-actions"><button type="button" class="icon-btn" data-action="open-disclosure" aria-label="معلومات">${icon('info', 20)}</button><button type="button" class="icon-btn" data-action="clear-chat" aria-label="مسح المحادثة">${icon('trash', 18)}</button></div>`,
    className: 'app-header--chat'
  });
}

function welcomeCard(state) {
  const note = PERSONA.voiceNotes.find((item) => item.id === 'welcome');
  const showVoice = state.settings.voice && state.settings.personaMode !== 'A';
  return `<section class="chat-welcome">
    <div class="chat-welcome__hero">
      ${avatar('lg')}
      <div>
        <p class="eyebrow">أهلاً بيك</p>
        <h2>${formatText(PERSONA.heroName)} معاك</h2>
        <p>${formatText(PERSONA.welcome)}</p>
      </div>
    </div>
    ${showVoice ? `<div class="chat-welcome__voice">${voiceNoteInline(note)}</div>` : ''}
    <div class="chat-welcome__disclosure">${icon('info', 15)} ${formatText(PERSONA.shortDisclosure)}</div>
    <div class="suggestions-block">
      <div class="suggestions-block__label">${icon('spark', 15)} جرّب تسأل:</div>
      <div class="quick-ask__chips">${PERSONA.suggestions.map((q) => `<button type="button" class="chip chip--suggest" data-action="ask" data-question="${escapeAttr(q)}">${formatText(q)}</button>`).join('')}</div>
    </div>
    <div class="chat-welcome__stats">
      <span>${icon('book', 14)} ${indexStats().entries} مدخل معرفي</span>
      <span>${icon('shield', 14)} إجابات بمصادر أو اعتذار</span>
    </div>
  </section>`;
}

function voiceNoteInline(note) {
  return `<div class="chat-voice" data-readable>
    <button type="button" class="chat-voice__play" data-action="play-voice" data-note-id="${escapeAttr(note.id)}" aria-label="تشغيل الرسالة الصوتية: ${escapeAttr(note.title)}" aria-pressed="false">${icon('play', 18)}</button>
    <div class="chat-voice__main">
      <div class="chat-voice__top"><strong>${formatText(note.title)}</strong><span>${formatText(note.duration)}</span></div>
      <div class="chat-voice__wave" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => `<i style="height:${7 + ((i * 5) % 14)}px"></i>`).join('')}</div>
      <small>تسجيل تجريبي · صوت اصطناعي</small>
    </div>
  </div>`;
}

function templateBlock(msg) {
  const template = msg.template;
  if (!template) return '';
  const task = template.cardId ? TASK_BY_ID[template.cardId] : null;
  const choices = template.choices || {};
  const prompt = template.prompt || (task ? task.request({ choices, text: '' }) : '');
  const example = template.example || (task ? task.example({ choices }) : '');
  if (!example) return '';
  return `<div class="msg-template">
    <div class="msg-template__head">${icon('spark', 15)} جاهز تستخدمه</div>
    <pre class="msg-template__body" data-template-example>${formatText(example)}</pre>
    <div class="msg-template__actions">
      <button type="button" class="btn btn--outline btn--small" data-action="copy-template">${icon('copy', 15)} انسخ المثال</button>
      ${prompt ? `<button type="button" class="btn btn--ghost btn--small" data-action="copy-template" data-copy="prompt">${icon('copy', 15)} انسخ الطلب</button>` : ''}
    </div>
    ${prompt ? `<details class="msg-template__prompt"><summary>الطلب الجاهز</summary><pre>${formatText(prompt)}</pre></details>` : ''}
    ${template.cardId ? `<button type="button" class="btn btn--primary btn--block" data-action="start-from-card" data-card-id="${escapeAttr(template.cardId)}">${icon('chevronLeft', 16)} جهّزه على اختياراتك</button>` : ''}
  </div>`;
}

function feedbackRow(msg) {
  return `<div class="msg__actions">
    <button type="button" class="msg-action ${msg.feedback === 'up' ? 'is-active' : ''}" data-action="feedback" data-msg-id="${msg.id}" data-value="up" aria-label="إجابة مفيدة">${icon('check', 15)} <span>مفيدة</span></button>
    <button type="button" class="msg-action ${msg.feedback === 'down' ? 'is-active' : ''}" data-action="feedback" data-msg-id="${msg.id}" data-value="down" aria-label="إجابة مش مفيدة">${icon('close', 15)} <span>مش مفيدة</span></button>
    <button type="button" class="msg-action" data-action="speak" aria-label="اسمع الإجابة">${icon('speaker', 15)} <span>اسمع</span></button>
    <button type="button" class="msg-action" data-action="copy-answer" data-msg-id="${msg.id}" aria-label="انسخ الإجابة">${icon('copy', 15)}</button>
  </div>`;
}

function whyPanel(msg) {
  if (!msg.top?.length) return '';
  return `<details class="why-panel">
    <summary>${icon('question', 14)} ليه الإجابة دي؟</summary>
    <div class="why-panel__body">
      <div class="why-panel__conf">${icon('shield', 14)} ${CONF_LABEL[msg.confidence] || 'ثقة منخفضة'} · استرجاع محلي BM25F</div>
      <ol>${msg.top.map((item) => `<li><span>${formatText(item.title)}</span><b>${item.score}</b></li>`).join('')}</ol>
      <p>الديمو بيختار أقرب مدخل معرفي، ولو الثقة قليلة بيعتذر بدل ما يخترع.</p>
    </div>
  </details>`;
}

function answerBody(msg) {
  if (msg.kind === 'queue') {
    return `<div class="queue-card">
      <div class="queue-card__icon">${icon('clock', 20)}</div>
      <div><strong>سؤالك اتسجل</strong><p>${formatText(msg.text)}</p></div>
    </div>`;
  }
  if (msg.kind === 'voice-reply') {
    const note = PERSONA.voiceNotes.find((item) => item.id === msg.voiceNoteId);
    return `<div class="msg__bubble" data-readable>
      <div class="msg__voice-label">${icon('mic', 14)} رد صوتي تجريبي من أحمد</div>
      ${note ? voiceNoteInline(note) : ''}
      <p class="msg__text">${formatText(msg.text || '')}</p>
    </div>`;
  }
  const isSafety = msg.kind === 'safety';
  const isRefusal = msg.kind === 'refusal';
  const isBlocked = msg.kind === 'blocked';
  const isOutOfScope = msg.kind === 'out_of_scope';
  const isNonAnswer = isSafety || isBlocked || isOutOfScope;
  const bubbleTone = isSafety ? 'msg__bubble--safety' : (isRefusal || isBlocked || isOutOfScope) ? 'msg__bubble--refusal' : '';
  return `<div class="msg__bubble ${bubbleTone}" data-readable>
    ${isSafety ? `<div class="msg__flag msg__flag--safety">${icon('shield', 15)} دعم فوري</div>` : ''}
    ${isRefusal ? `<div class="msg__flag msg__flag--refusal">${icon('info', 15)} مش عندي الإجابة</div>` : ''}
    ${isBlocked ? `<div class="msg__flag msg__flag--refusal msg__flag--blocked">${icon('shield', 15)} مش هساعد في ده</div>` : ''}
    ${isOutOfScope ? `<div class="msg__flag msg__flag--refusal msg__flag--out-of-scope">${icon('info', 15)} خارج نطاقي</div>` : ''}
    <p class="msg__text">${formatText(msg.text || '')}</p>
    ${isSafety ? `<div class="msg__safety-actions">
      <a class="msg__safety-action" href="tel:123">${icon('info', 14)} اتصال بالإسعاف 123</a>
      <a class="msg__safety-action" href="tel:16328">${icon('info', 14)} دعم الصحة النفسية 16328</a>
    </div>` : ''}
    ${msg.bullets?.length ? `<ul class="msg__list">${msg.bullets.map((item) => `<li>${formatText(item)}</li>`).join('')}</ul>` : ''}
    ${msg.steps?.length ? `<div class="msg__steps-label">خطوات عملية</div><ol class="msg__steps">${msg.steps.map((item) => `<li>${formatText(item)}</li>`).join('')}</ol>` : ''}
    ${msg.caution ? `<div class="msg__caution">${icon('info', 14)} ${formatText(msg.caution)}</div>` : ''}
    ${msg.sources?.length ? sourceChips(msg.sources) : ''}
    ${msg.related?.length ? relatedChips(msg.related, msg.relatedLabel) : ''}
    ${msg.suggestions?.length && msg.kind !== 'safety' ? `<div class="msg__suggestions"><span>جرّب:</span>${msg.suggestions.slice(0, 4).map((q) => `<button type="button" class="chip chip--suggest" data-action="ask" data-question="${escapeAttr(q)}">${formatText(q)}</button>`).join('')}</div>` : ''}
    ${isNonAnswer ? '' : whyPanel(msg)}
  </div>
  ${templateBlock(msg)}
  ${msg.cta?.cardId ? `<button type="button" class="btn btn--primary btn--block" data-action="start-from-card" data-card-id="${escapeAttr(msg.cta.cardId)}">${icon('chevronLeft', 16)} ${formatText(msg.cta.label || 'جهّز الطلب')}</button>` : ''}
  ${msg.cta?.href ? `<a class="btn btn--primary btn--block" href="${escapeAttr(msg.cta.href)}">${icon('chevronLeft', 16)} ${formatText(msg.cta.label || 'ابدأ')}</a>` : ''}
  ${isNonAnswer ? '' : feedbackRow(msg)}
  ${msg.askAhmed ? `<button type="button" class="ask-ahmed-btn" data-action="queue-ahmed">${icon('mic', 15)} ابعت سؤالك لأحمد</button>` : ''}
  ${msg.support || isRefusal || isOutOfScope ? humanSupportCta() : ''}`;
}

function messageHtml(msg) {
  if (msg.role === 'user') {
    return `<div class="msg msg--user"><div class="msg__bubble">${formatText(msg.text)}</div></div>`;
  }
  const extraClass = msg.kind === 'safety' ? 'msg--safety'
    : msg.kind === 'blocked' ? 'msg--blocked'
      : msg.kind === 'out_of_scope' ? 'msg--out-of-scope'
        : '';
  return `<div class="msg msg--assistant ${extraClass}">
    <div class="msg__avatar">${avatar('sm')}</div>
    <div class="msg__content">${answerBody(msg)}</div>
  </div>`;
}

function typingIndicator() {
  return `<div class="msg msg--assistant msg--typing"><div class="msg__avatar">${avatar('sm')}</div><div class="msg__bubble"><span class="typing"><i></i><i></i><i></i></span></div></div>`;
}

export function renderChat(state, ui) {
  const messages = state.chat.messages || [];
  const mode = PERSONA.modes[state.settings.personaMode] || PERSONA.modes.B;
  const lastUser = [...messages].reverse().find((msg) => msg.role === 'user');
  const lastAssistant = [...messages].reverse().find((msg) => msg.role === 'assistant');
  const header = chatHeader(state);
  const main = `<div class="chat-scroll" id="chat-scroll" aria-live="polite">
    ${messages.length === 0 ? welcomeCard(state) : ''}
    ${messages.map(messageHtml).join('')}
    ${ui.chat.typing ? typingIndicator() : ''}
    ${messages.length > 0 && !['safety', 'blocked', 'out_of_scope'].includes(lastAssistant?.kind) ? `<div class="chat-bottom-note">${icon('info', 13)} الإجابات من مصادر موثوقة، ولو مفيش إجابة بتقولك. ${formatText(PERSONA.shortDisclosure)}</div>` : ''}
  </div>
  <div class="chat-composer-wrap">
    ${state.settings.personaMode === 'C' && lastUser ? `<button type="button" class="ask-ahmed-strip" data-action="queue-ahmed">${icon('mic', 14)} سؤالك مش لاقي إجابة؟ ابعت لأحمد <span>طابور تجريبي</span></button>` : ''}
    <a class="chat-support" href="${escapeAttr(humanSupportHref())}" target="_blank" rel="noopener noreferrer" data-support="chat">${icon('chat', 13)} محتاج مساعدة بشرية؟ <b>واتساب</b><span>مش دعم فوري</span></a>
    <form class="chat-composer" data-form="chat">
      <button type="button" class="icon-btn icon-btn--mic" data-action="mic" aria-label="إدخال صوتي">${icon('mic', 20)}</button>
      <input class="chat-input" type="text" name="message" value="${escapeAttr(ui.chat.prefill || '')}" placeholder="${ui.chat.typing ? 'أحمد بيكتب…' : 'اكتب سؤالك هنا…'}" autocomplete="off" ${ui.chat.typing ? 'disabled' : ''} />
      <button type="submit" class="icon-btn icon-btn--send" aria-label="إرسال" ${ui.chat.typing ? 'disabled' : ''}>${icon('send', 19)}</button>
    </form>
    <div class="chat-mode-note">${icon('shield', 12)} وضع: ${formatText(mode.label)} · الأسئلة على جهازك</div>
  </div>`;
  return appShell({ header, main, className: 'app-frame--chat' });
}

export function chatAnswer(query) {
  return answer(query);
}
