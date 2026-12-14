// أدوات مساعدة: أمان النص، تنسيق المحتوى، تواريخ، نسخ/تنزيل.

export function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function escapeAttr(value = '') {
  return escapeHtml(value).replaceAll('`', '&#96;');
}

// يعزل الكلمات اللاتينية داخل النص العربي عشان الاتجاه يفضل صح.
export function formatText(value = '') {
  const parts = String(value).split(/([A-Za-z][A-Za-z0-9+.#&'’\-]*(?:\s+[A-Za-z][A-Za-z0-9+.#&'’\-]*)*)/g);
  return parts
    .map((part, index) => (index % 2 === 1 ? `<bdi>${escapeHtml(part)}</bdi>` : escapeHtml(part)))
    .join('');
}

export function copyPrivacyNote() {
  return '<p class="tiny-muted copy-privacy-note">اللي هتلزقه في ChatGPT أو أي أداة تانية بيخضع لشروطها. شيل الأسماء وبيانات التواصل والتفاصيل الخاصة، أو استخدم مثال وهمي.</p>';
}

export function renderBlocks(blocks = []) {
  return blocks.map((block) => {
    switch (block.type) {
      case 'h':
        return `<h3 class="block-h">${formatText(block.text)}</h3>`;
      case 'list':
        return `<ul class="rich-list">${(block.items || []).map((item) => `<li>${formatText(item)}</li>`).join('')}</ul>`;
      case 'callout':
        return `<aside class="callout callout--${escapeAttr(block.tone || 'info')}">
          ${block.title ? `<div class="callout__title">${formatText(block.title)}</div>` : ''}
          <div class="callout__body">${formatText(block.text || '')}</div>
        </aside>`;
      case 'compare':
        return `<div class="compare">
          <div class="compare__col compare__col--good">
            <div class="compare__title">${formatText(block.left?.title || '')}</div>
            <ul class="rich-list">${(block.left?.items || []).map((item) => `<li>${formatText(item)}</li>`).join('')}</ul>
          </div>
          <div class="compare__col compare__col--warn">
            <div class="compare__title">${formatText(block.right?.title || '')}</div>
            <ul class="rich-list">${(block.right?.items || []).map((item) => `<li>${formatText(item)}</li>`).join('')}</ul>
          </div>
        </div>`;
      case 'quote':
        return `<blockquote class="quote">${formatText(block.text || '')}</blockquote>`;
      case 'code':
        return `<div class="code-block-wrap">
          <div class="code-block__head"><span>${formatText(block.label || 'قالب')}</span><button type="button" class="code-block__copy" data-action="copy-code" aria-label="نسخ القالب">نسخ</button></div>
          <pre class="code-block" dir="rtl"><code>${escapeHtml(block.text || '')}</code></pre>
        </div>${copyPrivacyNote()}`;
      case 'steps':
        return `<ol class="rich-list rich-list--ordered">${(block.items || []).map((item) => `<li>${formatText(item)}</li>`).join('')}</ol>`;
      case 'rounds':
        return `<div class="rounds">${(block.rounds || []).map((round, index) => `
          <div class="round">
            <div class="round__marker">${index + 1}</div>
            <div class="round__body">
              <div class="round__label">${formatText(round.label || '')}</div>
              <div class="round__text">${formatText(round.text || '')}</div>
              ${round.note ? `<div class="round__note">${formatText(round.note)}</div>` : ''}
            </div>
          </div>`).join('')}</div>`;
      case 'p':
      default:
        return `<p class="rich-text">${formatText(block.text || '')}</p>`;
    }
  }).join('');
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function dateKey(date = new Date()) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function daysBetween(fromKey, toKey) {
  if (!fromKey || !toKey) return Infinity;
  const a = new Date(`${fromKey}T00:00:00`);
  const b = new Date(`${toKey}T00:00:00`);
  return Math.round((b - a) / 86400000);
}

export function formatTime(ts) {
  try {
    return new Date(ts).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function formatDate(ts) {
  try {
    return new Date(ts).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
  } catch {
    return '';
  }
}

export function truncate(text, max = 80) {
  const value = String(text || '').trim();
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

export function safeUrl(url) {
  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol) ? parsed.href : '#';
  } catch {
    return '#';
  }
}

// رابط واتساب مباشر برسالة جاهزة؛ الأرقام فقط عشان wa.me يشتغل على كل الأجهزة.
export function whatsappUrl(number, text = '') {
  const digits = String(number || '').replace(/\D/g, '');
  if (!digits) return '';
  const message = String(text || '').trim().slice(0, 500);
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.inset = '0';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      return true;
    } catch {
      return false;
    }
  }
}

export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function scrollToTop(behavior = 'smooth') {
  const main = document.querySelector('.app-main');
  if (main) main.scrollTo({ top: 0, behavior });
}
