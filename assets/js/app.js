import { store } from './core/store.js';
import { answer, normalize } from './core/rag.js';
import { PERSONA } from './data/persona.js';
import { DEFAULT_THEME, THEMES } from './data/themes.js';
import { LESSONS, MISSION, BADGES } from './data/lessons.js';
import { TOOL_BY_ID } from './data/tools.js';
import { GLOSSARY } from './data/glossary.js';
import { EVAL_SUMMARY } from './data/eval-summary.js';
import { TASK_BY_ID } from './data/tasks.js';
import {
  speak, stopSpeaking, supportsSynthesis, supportsRecognition, recognize, hasArabicVoice
} from './core/speech.js';
import {
  copyText, escapeAttr, formatText, scrollToTop, truncate, copyPrivacyNote
} from './core/utils.js';
import { icon } from './ui/components.js';
import { privacyBanner } from './ui/privacy.js';
import { initSync, setConsent, deleteCloudData, syncStatus, submitLead, leadStatus } from './core/sync.js';
import { renderOnboarding } from './ui/screens/onboarding.js';
import { renderStart } from './ui/screens/start.js';
import { makeCode, bookReward } from './data/reward.js';
import { renderServices } from './ui/screens/services.js';
import { NEEDS_QUESTIONS, isValidNeeds, serviceInterest } from './data/needs.js';
import { renderHome } from './ui/screens/home.js';
import { renderLesson } from './ui/screens/lesson.js';
import { renderMission } from './ui/screens/mission.js';
import { renderChat } from './ui/screens/chat.js';
import { renderTools } from './ui/screens/tools.js';
import { renderProfile } from './ui/screens/profile.js';
import { renderGlossary } from './ui/screens/glossary.js';
import { renderAbout } from './ui/screens/about.js';
import { renderBook } from './ui/screens/book.js';
import { renderOffice, officeBlock, officeEvidence, officeContractReady, officeCriteriaReady } from './ui/screens/office.js';

const app = document.getElementById('app');
const sheetRoot = document.getElementById('sheet-root');
const toastRoot = document.getElementById('toast-root');

const defaultMissionDraft = () => ({
  type: 'food', name: '', idea: '', audience: '', goal: 'sales', tone: 'warm', platform: 'facebook'
});

const ui = {
  onboarding: { step: 0, edit: false, draft: { name: '', goal: '', level: '', usage: [], style: '' }, voice: true },
  start: { screen: 1, text: '', output: '', edit: '' },
  needs: { active: false, step: 0, answers: {}, note: '' },
  lead: { name: '', method: 'whatsapp', contact: '', consent: false },
  lesson: { id: null, stepIndex: 0, taskAnswer: null, quizAnswers: {}, quizPercent: 0, reward: false, rewardXp: 0, review: false },
  mission: { step: 0, draft: defaultMissionDraft(), checklist: [false, false, false], note: '', reward: false, rewardXp: 0 },
  chat: { typing: false, prefill: '', queuePending: false, listening: false },
  tools: { category: 'all', query: '' },
  glossary: { query: '' },
  office: { draft: '', output: '' },
  sheet: null
};

let lastRouteKey = '';
let toastTimer = null;

function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  return {
    path: segments[0] || 'home',
    sub: segments[1] || '',
    params: new URLSearchParams(queryPart || '')
  };
}

function applySettings() {
  const s = store.state.settings;
  const theme = THEMES[s.theme] ? s.theme : DEFAULT_THEME;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme === 'midnight' ? 'dark' : 'light';
  document.documentElement.dataset.largeText = s.largeText ? 'true' : 'false';
  document.documentElement.dataset.reducedMotion = s.reducedMotion ? 'true' : 'false';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEMES[theme].meta);
}

function showToast(message, tone = 'info') {
  if (!toastRoot) return;
  const toneIcon = tone === 'success' ? 'check' : tone === 'warn' ? 'info' : 'spark';
  toastRoot.innerHTML = `<div class="toast toast--${tone}" role="status">${icon(toneIcon, 16)}<span>${formatText(message)}</span></div>`;
  requestAnimationFrame(() => toastRoot.querySelector('.toast')?.classList.add('is-visible'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    const toast = toastRoot.querySelector('.toast');
    if (toast) toast.classList.remove('is-visible');
    setTimeout(() => { toastRoot.innerHTML = ''; }, 240);
  }, 3000);
}

function renderSheet() {
  if (!sheetRoot) return;
  if (!ui.sheet) {
    sheetRoot.innerHTML = '';
    document.documentElement.classList.remove('has-sheet');
    return;
  }
  document.documentElement.classList.add('has-sheet');
  sheetRoot.innerHTML = `<div class="sheet-backdrop" data-action="close-sheet"></div>
    <section class="sheet" role="dialog" aria-modal="true" aria-label="${escapeAttr(ui.sheet.title)}">
      <div class="sheet__handle" aria-hidden="true"></div>
      <div class="sheet__head">
        <h2>${formatText(ui.sheet.title)}</h2>
        <button type="button" class="icon-btn" data-action="close-sheet" aria-label="إغلاق">${icon('close', 20)}</button>
      </div>
      <div class="sheet__body">${ui.sheet.html}</div>
    </section>`;
}

function openSheet(title, html) {
  ui.sheet = { title, html };
  renderSheet();
}

function closeSheet() {
  ui.sheet = null;
  renderSheet();
}

function openDisclosure() {
  openSheet('عن المساعد والخصوصية', `
    <p class="sheet-lead">${formatText(PERSONA.disclosure)}</p>
    <div class="sheet-block">
      <h3>${icon('shield', 17)} إزاي بجاوب؟</h3>
      <p>بدور في قاعدة معرفة محلية مكتوبة ومراجعة، وبستخدم مصادر رسمية. لو التطابق ضعيف، بوقف وأقولك مش عندي إجابة بدل ما أخترع.</p>
    </div>
    <div class="sheet-block">
      <h3>${icon('lock', 17)} الخصوصية</h3>
      <p>بياناتك بتتخزن محليًا على جهازك أولًا (المحادثات والمسودات مش بتتبعت لأي سيرفر). لو وافقت على حفظ التقدم، بنحفظ خطوات الدروس وإجابات «خدمات» باسم مجهول، ولو بعتّ طلب خدمة بموافقتك بنحفظ وسيلة التواصل اللي كتبتها. تقدر توقف الحفظ أو تمسح كل البيانات من صفحة «أنا».</p>
    </div>
    <div class="sheet-block">
      <h3>${icon('volume', 17)} الصوت</h3>
      <p>الرسائل الصوتية تسجيلات اصطناعية تجريبية بصوت شخصية أحمد. مش صوت أحمد الحقيقي، ومش بتتسجل أو بتتبعت. لو التسجيل مش اشتغل، بنرجع لصوت المتصفح المحلي.</p>
    </div>
    <div class="sheet-block">
      <h3>${icon('info', 17)} حدود مهمة</h3>
      <p>الديمو تعليمي. مش بديل عن دكتور أو محامي أو مستشار مالي. لو سألت في موضوع حساس، هحوّلك لمتخصص.</p>
    </div>
  `);
}

function openBadge(badgeId) {
  const badge = BADGES[badgeId];
  if (!badge) return;
  const earned = store.state.progress.badges.includes(badgeId);
  openSheet(earned ? 'شارة مفتوحة' : 'شارة لسه مقفولة', `
    <div class="badge-sheet badge-card--${badge.color}">
      <div class="badge-sheet__icon">${icon(badge.icon, 34)}</div>
      <h3>${formatText(badge.title)}</h3>
      <p>${formatText(badge.desc)}</p>
      <span class="pill ${earned ? 'pill--soft' : ''}">${earned ? 'مفتوحة' : 'لسه محتاجة خطوة'}</span>
    </div>
  `);
}

function initOnboarding(edit) {
  const profile = store.state.profile;
  ui.onboarding = {
    step: edit ? 1 : 0,
    edit: Boolean(edit),
    draft: {
      name: edit ? profile.name || '' : '',
      goal: edit ? profile.goal || '' : '',
      level: edit ? profile.level || '' : '',
      usage: edit ? [...(profile.usage || [])] : [],
      style: edit ? profile.style || '' : ''
    },
    voice: store.state.settings.voice
  };
}

function initStart() {
  const current = store.state.profile.task;
  const task = current?.id ? TASK_BY_ID[current.id] : null;
  ui.start.text = current?.text || '';
  ui.start.output = current?.output || '';
  if (!task) {
    ui.start.screen = 1;
    return;
  }
  if (current.status === 'done') {
    ui.start.screen = 5;
    return;
  }
  const answered = task.questions.every((question) => current.choices?.[question.id]);
  ui.start.screen = answered ? 3 : 2;
}

function captureStartTexts() {
  const taskText = document.querySelector('[data-input="start-task-text"]');
  if (taskText) ui.start.text = taskText.value;
  const output = document.querySelector('[data-input="start-output"]');
  if (output) ui.start.output = output.value;
}

function completeCurrentTask() {
  const current = store.state.profile.task;
  const task = current?.id ? TASK_BY_ID[current.id] : null;
  if (!task) return { firstTime: false, xp: 0 };
  return store.completeTask({
    id: task.id,
    goal: task.goal,
    choices: current.choices || {},
    text: current.text || '',
    output: ui.start.output || current.output || '',
    capability: task.capability
  });
}

function initLesson(id) {
  const lesson = LESSONS.find((item) => item.id === id);
  if (!lesson) return;
  const progress = store.state.progress.lessons[id];
  const review = progress?.status === 'done';
  const savedStep = Number.isFinite(progress?.step) ? progress.step : 0;
  ui.lesson = {
    id,
    stepIndex: review ? 0 : Math.min(savedStep, lesson.steps.length - 1),
    taskAnswer: null,
    quizAnswers: {},
    quizPercent: progress?.quizScore || 0,
    reward: false,
    rewardXp: 0,
    review
  };
  store.startLesson(id);
}

function initMission() {
  const mission = store.state.progress.mission;
  const saved = mission.data || {};
  const done = mission.status === 'done';
  ui.mission = {
    step: done ? 2 : Math.min(Number.isFinite(saved.step) ? saved.step : 0, 2),
    draft: { ...defaultMissionDraft(), ...saved },
    checklist: Array.isArray(saved.checklist) ? saved.checklist.slice(0, 3) : [false, false, false],
    note: saved.note || '',
    reward: done,
    rewardXp: 0
  };
  if (!done) store.startMission();
}

function saveMission(step) {
  store.saveMissionDraft({
    ...ui.mission.draft,
    checklist: ui.mission.checklist,
    note: ui.mission.note,
    step
  });
}

function resetUi() {
  ui.onboarding = { step: 0, edit: false, draft: { name: '', goal: '', level: '', usage: [], style: '' }, voice: true };
  ui.start = { screen: 1, text: '', output: '' };
  ui.lesson = { id: null, stepIndex: 0, taskAnswer: null, quizAnswers: {}, quizPercent: 0, reward: false, rewardXp: 0, review: false };
  ui.mission = { step: 0, draft: defaultMissionDraft(), checklist: [false, false, false], note: '', reward: false, rewardXp: 0 };
  ui.chat = { typing: false, prefill: '', queuePending: false, listening: false };
  ui.tools = { category: 'all', query: '' };
  ui.glossary = { query: '' };
  ui.office = { draft: '', output: '' };
  ui.sheet = null;
  renderSheet();
}

function scrollChatBottom() {
  const el = document.getElementById('chat-scroll');
  if (el) el.scrollTop = el.scrollHeight;
}

function screenFor(route) {
  const state = store.state;
  switch (route.path) {
    case 'start':
      return renderStart(state, ui);
    case 'onboarding':
      return renderOnboarding(state, ui);
    case 'home':
      return renderHome(state, ui);
    case 'lesson':
      return renderLesson(state, ui, route.sub);
    case 'mission':
      return renderMission(state, ui);
    case 'chat':
      return renderChat(state, ui);
    case 'tools':
      return renderTools(state, ui);
    case 'services':
      return renderServices(state, ui);
    case 'profile':
      return renderProfile(state, ui);
    case 'glossary':
      return renderGlossary(state, ui);
    case 'about':
      return renderAbout(state, ui);
    case 'book':
      return renderBook(state);
    case 'office':
      return renderOffice(state, ui);
    default:
      return renderHome(state, ui);
  }
}

function render({ preserveScroll = false, scrollChat = false } = {}) {
  applySettings();
  const previousMain = document.querySelector('.app-main');
  const previousTop = previousMain?.scrollTop || 0;
  const route = parseRoute();
  app.innerHTML = screenFor(route);
  renderPrivacy();
  app.querySelectorAll('[data-action^="copy-"], [data-action^="start-copy-"]').forEach((button) => {
    const action = button.dataset.action;
    if (action === 'copy-template') return;
    const target = action === 'copy-code' ? button.closest('.code-block-wrap')
      : action === 'copy-prompt' ? button.closest('.prompt-card')
        : action === 'copy-answer' ? button.closest('.msg__actions')
          : button;
    if (target && !target.nextElementSibling?.classList.contains('copy-privacy-note')) {
      target.insertAdjacentHTML('afterend', copyPrivacyNote());
    }
  });
  if (preserveScroll) {
    const main = document.querySelector('.app-main');
    if (main) main.scrollTop = previousTop;
  } else if (!scrollChat) {
    scrollToTop('auto');
  }
  if (scrollChat) requestAnimationFrame(scrollChatBottom);
  applySettings();
}

function onRouteEnter(route) {
  if (ui.sheet) closeSheet();
  stopSpeaking();
  document.querySelectorAll('.is-playing, .is-speaking').forEach((el) => el.classList.remove('is-playing', 'is-speaking'));
  if (route.path !== 'onboarding') ui.onboarding.edit = false;
  if (route.path === 'home' && store.state.profile.onboarded) {
    store.touchStreak();
  }
  if (route.path === 'onboarding') {
    initOnboarding(ui.onboarding.edit);
  }
  if (route.path === 'services') {
    ui.needs.active = false;
    if (isValidNeeds(store.state.profile.needs)) store.track('service_view', { value: serviceInterest(store.state.profile.needs) });
  }
  if (route.path === 'start') {
    initStart();
  }
  if (route.path === 'lesson') {
    initLesson(route.sub);
  }
  if (route.path === 'mission') {
    initMission();
  }
  if (route.path === 'chat') {
    ui.chat.prefill = route.params.get('q') || '';
    ui.chat.typing = false;
    setTimeout(() => {
      scrollChatBottom();
      document.querySelector('.chat-input')?.focus();
    }, 40);
  }
}

function handleRoute() {
  const route = parseRoute();
  const state = store.state;
  if (route.path === 'admin') {
    location.hash = '#/home';
    return;
  }
  if (!state.profile.onboarded && !['start', 'onboarding', 'about', 'book', 'office'].includes(route.path)) {
    location.hash = '#/start';
    return;
  }
  if (route.path === 'onboarding' && state.profile.onboarded && !ui.onboarding.edit) {
    location.hash = '#/home';
    return;
  }
  const key = `${route.path}/${route.sub}`;
  if (key !== lastRouteKey) {
    stopAudio();
    onRouteEnter(route);
    lastRouteKey = key;
  }
  render({ scrollChat: route.path === 'chat' });
}

function setPlaying(noteId, playing) {
  document.querySelectorAll(`[data-action="play-voice"][data-note-id="${CSS.escape(noteId)}"]`).forEach((btn) => {
    btn.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
  });
}

const audioCache = new Map();
let activeAudio = null;
let activeAudioNoteId = null;
let playRequest = 0;

function audioSupported() {
  return typeof Audio !== 'undefined';
}

function stopAudio() {
  playRequest += 1;
  if (activeAudio) {
    const audio = activeAudio;
    activeAudio = null;
    audio.onended = null;
    audio.onerror = null;
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch { /* ignore */ }
  }
  if (activeAudioNoteId) {
    setPlaying(activeAudioNoteId, false);
    activeAudioNoteId = null;
  }
}

function getAudio(note) {
  let audio = audioCache.get(note.id);
  if (!audio) {
    audio = new Audio(note.audio);
    audio.preload = 'metadata';
    audioCache.set(note.id, audio);
  }
  return audio;
}

function fallbackToTts(noteId, note) {
  if (!supportsSynthesis()) {
    setPlaying(noteId, false);
    showToast('تعذر تشغيل التسجيل على الجهاز ده.', 'warn');
    return;
  }
  if (!hasArabicVoice()) {
    showToast('مفيش صوت عربي مثبت على الجهاز؛ هنشغل الصوت الافتراضي.', 'info');
  }
  const ok = speak(note.transcript, {
    onEnd: () => setPlaying(noteId, false),
    onError: () => {
      setPlaying(noteId, false);
      showToast('تعذر تشغيل الصوت على الجهاز ده.', 'warn');
    }
  });
  if (!ok) setPlaying(noteId, false);
}

// بعض المتصفحات بتفشل في تشغيل الملف من كاش الـSW لو الطلب فيه Range.
// لو التشغيل المباشر فشل، بنجيب الملف كـBlob ونشغله محليًا قبل الرجوع لـTTS.
function loadAudioBlob(noteId, note, requestId) {
  fetch(note.audio, { cache: 'force-cache' })
    .then((response) => {
      if (!response.ok) throw new Error('audio fetch failed');
      return response.blob();
    })
    .then((blob) => {
      if (!blob.size) throw new Error('empty audio');
      if (requestId !== playRequest || activeAudioNoteId !== noteId) return;
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.preload = 'auto';
      audioCache.set(note.id, audio);
      let settled = false;
      const finish = () => {
        if (activeAudio === audio) {
          activeAudio = null;
          activeAudioNoteId = null;
          setPlaying(noteId, false);
        }
      };
      const fallback = () => {
        if (settled) return;
        settled = true;
        if (activeAudio !== audio) return;
        activeAudio = null;
        activeAudioNoteId = null;
        audio.onended = null;
        audio.onerror = null;
        fallbackToTts(noteId, note);
      };
      activeAudio = audio;
      activeAudioNoteId = noteId;
      audio.onended = finish;
      audio.onerror = fallback;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(fallback);
    })
    .catch(() => {
      if (requestId !== playRequest || activeAudioNoteId !== noteId) return;
      activeAudioNoteId = null;
      fallbackToTts(noteId, note);
    });
}

function playVoice(noteId) {
  const note = PERSONA.voiceNotes.find((item) => item.id === noteId);
  if (!note) return;
  stopSpeaking();
  stopAudio();
  const requestId = playRequest;
  document.querySelectorAll('.is-playing').forEach((el) => el.classList.remove('is-playing'));
  store.markVoicePlayed(noteId);
  setPlaying(noteId, true);

  if (note.audio && audioSupported()) {
    const audio = getAudio(note);
    let settled = false;
    const finish = () => {
      if (activeAudio === audio) {
        activeAudio = null;
        activeAudioNoteId = null;
        setPlaying(noteId, false);
      }
    };
    const fallback = () => {
      if (settled) return;
      settled = true;
      if (activeAudio !== audio) return;
      activeAudio = null;
      audio.onended = null;
      audio.onerror = null;
      loadAudioBlob(noteId, note, requestId);
    };
    activeAudio = audio;
    activeAudioNoteId = noteId;
    audio.onended = finish;
    audio.onerror = fallback;
    try { audio.currentTime = 0; } catch { /* ignore */ }
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(fallback);
    return;
  }

  fallbackToTts(noteId, note);
}

function speakClosest(button) {
  const readable = button.closest('[data-readable]');
  if (!readable) return;
  if (!supportsSynthesis()) {
    showToast('المتصفح مش بيدعم تشغيل الصوت.', 'warn');
    return;
  }
  stopAudio();
  stopSpeaking();
  document.querySelectorAll('.is-speaking').forEach((el) => el.classList.remove('is-speaking'));
  button.classList.add('is-speaking');
  const ok = speak(readable.innerText || readable.textContent || '', {
    onEnd: () => button.classList.remove('is-speaking'),
    onError: () => {
      button.classList.remove('is-speaking');
      showToast('تعذر تشغيل الصوت على الجهاز ده.', 'warn');
    }
  });
  if (!ok) button.classList.remove('is-speaking');
}

function startMic(button) {
  if (!supportsRecognition()) {
    showToast('المتصفح مش بيدعم الإدخال الصوتي. جرّب Chrome أو اكتب سؤالك.', 'warn');
    return;
  }
  const input = document.querySelector('.chat-input');
  if (!input) return;
  button.classList.add('is-listening');
  const oldPlaceholder = input.placeholder;
  input.placeholder = 'بتسمع… اتكلم دلوقتي';
  recognize({
    onResult: (transcript) => {
      input.value = transcript;
      input.focus();
    },
    onError: (error) => {
      const messages = {
        'not-allowed': 'محتاج تسمح للميكروفون من إعدادات المتصفح.',
        'no-speech': 'مسمعتش حاجة. جرّب تاني.',
        network: 'الإدخال الصوتي محتاج إنترنت في بعض المتصفحات.',
        unsupported: 'المتصفح مش بيدعم الإدخال الصوتي.'
      };
      showToast(messages[error] || 'حصلت مشكلة في الإدخال الصوتي. جرّب تاني.', 'warn');
    },
    onEnd: () => {
      button.classList.remove('is-listening');
      input.placeholder = oldPlaceholder || 'اكتب سؤالك هنا…';
    }
  });
}

function messageToText(msg) {
  const lines = [msg.text || ''];
  if (msg.bullets?.length) lines.push(...msg.bullets.map((item) => `• ${item}`));
  if (msg.steps?.length) lines.push(...msg.steps.map((item, index) => `${index + 1}. ${item}`));
  if (msg.caution) lines.push(`تنبيه: ${msg.caution}`);
  if (msg.sources?.length) lines.push('المصادر:', ...msg.sources.map((source) => `- ${source.title}: ${source.url}`));
  return lines.join('\n');
}

function sendChat(text) {
  const clean = String(text || '').trim();
  if (!clean || ui.chat.typing) return;
  ui.chat.prefill = '';
  ui.chat.typing = true;
  store.addChatMessage({ role: 'user', text: clean });
  render({ scrollChat: true });
  const started = performance.now();
  const delay = 520 + Math.random() * 380;
  setTimeout(() => {
    const result = answer(clean);
    const latencyMs = Math.round(performance.now() - started);
    if (result.kind === 'refusal' || result.kind === 'out_of_scope' || result.confidence === 'low') {
      store.logGap(clean, result);
    }
    store.addChatMessage({
      role: 'assistant',
      ...result,
      latencyMs
    });
    ui.chat.typing = false;
    render({ scrollChat: true });
  }, delay);
}

function queueAhmed() {
  if (ui.chat.queuePending) {
    showToast('سؤالك متسجل بالفعل. استنى الرد التجريبي.', 'info');
    return;
  }
  const lastUser = [...store.state.chat.messages].reverse().find((msg) => msg.role === 'user');
  if (!lastUser) {
    showToast('اكتب سؤال الأول عشان يتبعت لأحمد.', 'warn');
    return;
  }
  ui.chat.queuePending = true;
  store.addChatMessage({
    role: 'assistant',
    kind: 'queue',
    confidence: 'high',
    text: `سؤالك اتسجل في طابور أحمد: «${truncate(lastUser.text, 90)}». في الديمو، هتلاقي رد تجريبي بعد لحظة.`,
    sources: [],
    top: []
  });
  ui.chat.typing = true;
  render({ scrollChat: true });
  setTimeout(() => {
    ui.chat.typing = false;
    ui.chat.queuePending = false;
    store.addChatMessage({
      role: 'assistant',
      kind: 'voice-reply',
      voiceNoteId: 'ask-ahmed',
      confidence: 'high',
      text: PERSONA.askAhmedSample,
      sources: [],
      top: []
    });
    render({ scrollChat: true });
  }, 2500);
}

async function resetEverything() {
  if (!window.confirm('هتمسح كل بيانات الديمو: الاسم، التقدم، المحادثات، والشارات. مفيش رجوع. متأكد؟')) return;
  if (syncStatus().consent === 'yes' || leadStatus().sent) await deleteCloudData();
  stopAudio();
  stopSpeaking();
  store.reset();
  resetUi();
  lastRouteKey = '';
  location.hash = '#/start';
  handleRoute();
  showToast('تمت إعادة الضبط. ابدأ من جديد.', 'success');
}

function filterToolsDom(value) {
  const q = normalize(value);
  const cards = [...document.querySelectorAll('[data-tool-card]')];
  let visible = 0;
  cards.forEach((card) => {
    const match = !q || normalize(card.dataset.search || '').includes(q);
    card.hidden = !match;
    if (match) visible += 1;
  });
  const count = document.getElementById('tools-count');
  if (count) count.textContent = `${visible} أداة`;
  const empty = document.getElementById('tools-empty');
  if (empty) empty.hidden = visible !== 0;
}

function filterGlossaryDom(value) {
  const q = normalize(value);
  const items = [...document.querySelectorAll('[data-glossary-item]')];
  let visible = 0;
  items.forEach((item) => {
    const match = !q || normalize(item.dataset.search || '').includes(q);
    item.hidden = !match;
    if (match) visible += 1;
  });
  const count = document.getElementById('glossary-count');
  if (count) count.textContent = `${visible} مصطلح`;
  const empty = document.getElementById('glossary-empty');
  if (empty) empty.hidden = visible !== 0;
}

function captureOfficeInputs({ commit = false } = {}) {
  const office = store.state.office || {};
  const contract = { ...(office.contract || {}) };
  const criteria = { ...(office.criteria || {}) };
  let contractChanged = false;
  let criteriaChanged = false;
  ['role', 'job', 'sources', 'output', 'forbidden', 'escalate', 'criterion', 'owner', 'cost', 'review'].forEach((key) => {
    const field = document.querySelector(`[data-input="office-c-${key}"]`);
    if (field) {
      contract[key] = field.value.trim().slice(0, 240);
      contractChanged = true;
    }
  });
  ['outC', 'resultC', 'normal', 'missing', 'conflict'].forEach((key) => {
    const field = document.querySelector(`[data-input="office-k-${key}"]`);
    if (field) {
      criteria[key] = field.value.trim().slice(0, 240);
      criteriaChanged = true;
    }
  });
  const taskField = document.querySelector('[data-input="office-task"]');
  if (taskField) ui.office.draft = taskField.value;
  const outputField = document.querySelector('[data-input="office-output"]');
  if (outputField) ui.office.output = outputField.value;
  if (contractChanged || criteriaChanged) {
    const patch = {};
    if (contractChanged) patch.contract = contract;
    if (criteriaChanged) patch.criteria = criteria;
    store.saveOffice(patch, { commit });
  }
}

function handleAction(actionEl, event) {
  const action = actionEl.dataset.action;
  const state = store.state;

  switch (action) {
    case 'onboard-next': {
      const step = ui.onboarding.step;
      if (step === 0) {
        ui.onboarding.step = 1;
        render();
        return;
      }
      if (step === 1) {
        const nameInput = document.querySelector('[data-input="onboard-name"]');
        if (nameInput) ui.onboarding.draft.name = nameInput.value.trim().slice(0, 60);
        if (!ui.onboarding.draft.goal) {
          showToast('اختار هدفك الأول عشان نكمل.', 'warn');
          return;
        }
        ui.onboarding.step = 2;
        render();
        return;
      }
      if (step === 2) {
        if (!ui.onboarding.draft.level) {
          showToast('اختار مستواك عشان نبدأ من المكان الصح.', 'warn');
          return;
        }
        ui.onboarding.step = 3;
        render();
        return;
      }
      if (step === 3) {
        if (!ui.onboarding.draft.style) {
          showToast('اختار طريقة التعلم المفضلة.', 'warn');
          return;
        }
        ui.onboarding.step = 4;
        render();
        return;
      }
      return;
    }
    case 'onboard-back': {
      if (ui.onboarding.step > 0) {
        ui.onboarding.step -= 1;
        render();
      }
      return;
    }
    case 'onboard-choice': {
      const key = actionEl.dataset.key;
      const value = actionEl.dataset.value;
      const type = actionEl.dataset.type;
      const draft = ui.onboarding.draft;
      if (key === 'usage' || type === 'multi') {
        const list = new Set(draft.usage || []);
        if (list.has(value)) list.delete(value);
        else list.add(value);
        draft.usage = [...list];
      } else {
        draft[key] = value;
      }
      render({ preserveScroll: true });
      return;
    }
    case 'onboard-voice': {
      ui.onboarding.voice = !ui.onboarding.voice;
      render({ preserveScroll: true });
      return;
    }
    case 'onboard-exit': {
      location.hash = state.profile.onboarded ? '#/profile' : '#/home';
      return;
    }
    case 'onboard-finish': {
      const draft = ui.onboarding.draft;
      if (!draft.goal || !draft.level || !draft.style) {
        showToast('لسه فيه خطوة ناقصة. راجع إجاباتك.', 'warn');
        return;
      }
      store.setSetting('voice', ui.onboarding.voice);
      if (ui.onboarding.edit) {
        store.setProfile(draft);
        ui.onboarding.edit = false;
        location.hash = '#/profile';
        showToast('تم تحديث بياناتك.', 'success');
      } else {
        store.finishOnboarding(draft);
        ui.onboarding.edit = false;
        location.hash = '#/lesson/ai-basics';
      }
      return;
    }
    case 'quick-start': {
      store.quickStart();
      store.setSetting('voice', true);
      location.hash = '#/home';
      showToast('يلا بينا! خدنا إعدادات سريعة عشان تجرب.', 'success');
      return;
    }
    case 'start-pick-task': {
      const task = TASK_BY_ID[actionEl.dataset.taskId];
      if (!task) return;
      store.beginTask(task);
      ui.start.text = '';
      ui.start.output = '';
      ui.start.edit = '';
      ui.start.screen = 2;
      lastRouteKey = 'start/';
      render();
      return;
    }
    case 'start-free-next': {
      const input = document.querySelector('[data-input="start-free-text"]');
      const freeText = input?.value.trim() || '';
      if (!freeText) {
        showToast('اكتب سطر واحد على الأقل عن الحاجة اللي مضايقاك.', 'warn');
        return;
      }
      const task = TASK_BY_ID.idea;
      store.beginTask(task);
      store.saveTaskDraft({ text: freeText });
      ui.start.text = freeText;
      ui.start.output = '';
      ui.start.edit = '';
      ui.start.screen = 2;
      lastRouteKey = 'start/';
      render();
      return;
    }
    case 'start-choice': {
      captureStartTexts();
      const current = store.state.profile.task;
      if (!current) return;
      const qid = actionEl.dataset.qid;
      const value = actionEl.dataset.value;
      if (!qid || !value) return;
      store.saveTaskDraft({
        choices: { ...(current.choices || {}), [qid]: value },
        text: ui.start.text
      });
      render({ preserveScroll: true });
      return;
    }
    case 'start-prepare': {
      captureStartTexts();
      const current = store.state.profile.task;
      const task = current?.id ? TASK_BY_ID[current.id] : null;
      if (!current || !task) return;
      const missing = task.questions.some((question) => !current.choices?.[question.id]);
      if (missing) {
        showToast('ناقص سؤال واحد. اختار من الكروت اللي فوق.', 'warn');
        return;
      }
      store.saveTaskDraft({ text: ui.start.text, choices: current.choices });
      ui.start.screen = 3;
      render();
      return;
    }
    case 'start-back': {
      captureStartTexts();
      if (ui.start.screen > 1) {
        ui.start.screen -= 1;
        render();
      }
      return;
    }
    case 'start-copy-prompt': {
      const text = document.querySelector('.start-prompt')?.textContent || '';
      if (!text) return;
      copyText(text).then((ok) => showToast(ok ? 'تم نسخ الطلب. الصقه في الأداة.' : 'تعذر النسخ. جرّب تحدد النص يدويًا.', ok ? 'success' : 'warn'));
      return;
    }
    case 'start-edit-example': {
      ui.start.edit = actionEl.dataset.editId || '';
      render({ preserveScroll: true });
      return;
    }
    case 'start-copy-example': {
      const text = document.querySelector('[data-start-example]')?.textContent || '';
      if (!text) return;
      copyText(text).then((ok) => showToast(ok ? 'تم نسخ الرد. عدّله على مزاجك.' : 'تعذر النسخ. جرّب تحدد النص يدويًا.', ok ? 'success' : 'warn'));
      return;
    }
    case 'copy-template': {
      const block = actionEl.closest('.msg-template');
      const wantsPrompt = actionEl.dataset.copy === 'prompt';
      const text = wantsPrompt
        ? block?.querySelector('.msg-template__prompt pre')?.textContent || ''
        : block?.querySelector('[data-template-example]')?.textContent || '';
      if (!text) return;
      copyText(text).then((ok) => showToast(ok ? 'تم النسخ.' : 'تعذر النسخ. جرّب تحدد النص يدويًا.', ok ? 'success' : 'warn'));
      return;
    }
    case 'start-from-card': {
      const task = TASK_BY_ID[actionEl.dataset.cardId];
      if (!task) return;
      store.beginTask(task);
      ui.start = { screen: 2, text: '', output: '', edit: '' };
      if (parseRoute().path === 'start') {
        lastRouteKey = 'start/';
        render();
      } else {
        location.hash = '#/start';
      }
      return;
    }
    case 'start-refine': {
      captureStartTexts();
      ui.start.screen = 4;
      render();
      return;
    }
    case 'start-copy-improvement': {
      const card = actionEl.closest('[data-improvement]');
      const text = card?.querySelector('.start-improve__prompt')?.textContent || '';
      if (!text) return;
      copyText(text).then((ok) => showToast(ok ? 'تم نسخ طلب التحسين.' : 'تعذر النسخ. جرّب تحدد النص يدويًا.', ok ? 'success' : 'warn'));
      return;
    }
    case 'start-finish': {
      captureStartTexts();
      const current = store.state.profile.task;
      if (!current) return;
      store.saveTaskDraft({ text: current.text || ui.start.text, output: ui.start.output });
      completeCurrentTask();
      ui.start.screen = 5;
      render();
      return;
    }
    case 'start-open-lesson': {
      completeCurrentTask();
      location.hash = '#/lesson/ai-basics';
      return;
    }
    case 'start-ask-ahmed': {
      completeCurrentTask();
      const current = store.state.profile.task;
      const task = current?.id ? TASK_BY_ID[current.id] : null;
      const question = `عايز أسأل عن مهمتي: ${task?.label || ''}`.trim();
      location.hash = `#/chat?q=${encodeURIComponent(question)}`;
      return;
    }
    case 'start-another': {
      store.clearTask();
      ui.start = { screen: 1, text: '', output: '', edit: '' };
      if (parseRoute().path === 'start') {
        lastRouteKey = 'start/';
        render();
      } else {
        location.hash = '#/start';
      }
      return;
    }
    case 'lesson-exit': {
      location.hash = '#/home';
      return;
    }
    case 'lesson-next': {
      const lesson = LESSONS.find((item) => item.id === ui.lesson.id);
      if (!lesson) return;
      const step = lesson.steps[ui.lesson.stepIndex];
      if (!step) return;
      if (ui.lesson.stepIndex >= lesson.steps.length - 1) {
        if (ui.lesson.review) {
          location.hash = '#/home';
          return;
        }
        const percent = ui.lesson.quizPercent || 0;
        const result = store.completeLesson(lesson.id, percent);
        ui.lesson.reward = true;
        ui.lesson.rewardXp = result.xp;
        ui.lesson.quizPercent = percent;
        render();
        return;
      }
      if (step.type === 'task') {
        const picked = step.options?.find((option) => option.id === ui.lesson.taskAnswer);
        if (!picked) {
          showToast('اختار إجابة الأول.', 'warn');
          return;
        }
        if (!picked.correct) {
          showToast('الإجابة دي مش صح. جرّب اختيار تاني عشان تكمل.', 'warn');
          return;
        }
      }
      if (step.type === 'quiz') {
        const allAnswered = step.questions.every((q) => ui.lesson.quizAnswers?.[q.id] !== undefined);
        if (!allAnswered) {
          showToast('جاوب كل الأسئلة عشان تكمل.', 'warn');
          return;
        }
        const score = Math.round((step.questions.filter((q) => ui.lesson.quizAnswers[q.id] === q.correct).length / step.questions.length) * 100);
        ui.lesson.quizPercent = score;
      }
      ui.lesson.stepIndex += 1;
      ui.lesson.taskAnswer = null;
      store.setLessonStep(lesson.id, ui.lesson.stepIndex);
      render();
      return;
    }
    case 'task-answer': {
      const lesson = LESSONS.find((item) => item.id === ui.lesson.id);
      const step = lesson?.steps[ui.lesson.stepIndex];
      if (!step || step.type !== 'task') return;
      const option = step.options[Number(actionEl.dataset.index)];
      if (!option) return;
      ui.lesson.taskAnswer = option.id;
      render({ preserveScroll: true });
      return;
    }
    case 'quiz-answer': {
      const lesson = LESSONS.find((item) => item.id === ui.lesson.id);
      const step = lesson?.steps[ui.lesson.stepIndex];
      if (!step || step.type !== 'quiz') return;
      const qid = actionEl.dataset.qid;
      if (ui.lesson.quizAnswers[qid] !== undefined) return;
      ui.lesson.quizAnswers[qid] = Number(actionEl.dataset.index);
      render({ preserveScroll: true });
      return;
    }
    case 'mission-exit': {
      location.hash = '#/home';
      return;
    }
    case 'mission-type': {
      ui.mission.draft.type = actionEl.dataset.value;
      render({ preserveScroll: true });
      return;
    }
    case 'mission-choice': {
      ui.mission.draft[actionEl.dataset.key] = actionEl.dataset.value;
      render({ preserveScroll: true });
      return;
    }
    case 'mission-next': {
      if (ui.mission.step === 0) {
        const name = document.querySelector('input[name="name"]')?.value.trim() || '';
        const idea = document.querySelector('textarea[name="idea"]')?.value.trim() || '';
        if (!name || !idea) {
          showToast('اكتب اسم المشروع والفكرة عشان نكمل.', 'warn');
          return;
        }
        ui.mission.draft.name = name.slice(0, 60);
        ui.mission.draft.idea = idea.slice(0, 240);
        ui.mission.step = 1;
        saveMission(1);
        render();
        return;
      }
      if (ui.mission.step === 1) {
        const audience = document.querySelector('input[name="audience"]')?.value.trim() || '';
        if (!audience) {
          showToast('اكتب الجمهور عشان البرومبت يبقى دقيق.', 'warn');
          return;
        }
        ui.mission.draft.audience = audience.slice(0, 120);
        ui.mission.step = 2;
        saveMission(2);
        render();
        return;
      }
      return;
    }
    case 'mission-back': {
      if (ui.mission.step > 0) {
        ui.mission.step -= 1;
        saveMission(ui.mission.step);
        render();
      }
      return;
    }
    case 'mission-check': {
      const index = Number(actionEl.dataset.index);
      ui.mission.checklist[index] = !ui.mission.checklist[index];
      render({ preserveScroll: true });
      return;
    }
    case 'submit-mission': {
      if (!ui.mission.checklist.every(Boolean)) {
        showToast('علّم على الـ3 خطوات الأول عشان تسلّم.', 'warn');
        return;
      }
      ui.mission.note = document.querySelector('textarea[name="note"]')?.value.trim().slice(0, 240) || '';
      const prompt = document.getElementById('mission-prompt')?.textContent || '';
      const result = store.completeMission({
        ...ui.mission.draft,
        checklist: ui.mission.checklist,
        note: ui.mission.note,
        prompt,
        step: 2
      });
      ui.mission.reward = true;
      ui.mission.rewardXp = result.xp;
      render();
      return;
    }
    case 'copy-prompt': {
      const target = document.querySelector(actionEl.dataset.target);
      if (!target) return;
      copyText(target.textContent).then((ok) => showToast(ok ? 'تم نسخ البرومبت. الصقه في الأداة.' : 'تعذر النسخ. جرّب تحدد النص يدويًا.', ok ? 'success' : 'warn'));
      return;
    }
    case 'copy-code': {
      const code = actionEl.closest('.code-block-wrap')?.querySelector('code')?.textContent || '';
      if (!code) return;
      copyText(code).then((ok) => showToast(ok ? 'تم نسخ القالب كامل.' : 'تعذر النسخ. جرّب تحدد النص يدويًا.', ok ? 'success' : 'warn'));
      return;
    }
    case 'copy-summary': {
      const name = actionEl.dataset.name || '';
      const idea = actionEl.dataset.idea || '';
      const text = `مشروعي: ${name}\nالفكرة: ${idea}\nالبرومبت:\n${state.progress.mission.data?.prompt || ''}`;
      copyText(text).then((ok) => showToast(ok ? 'تم نسخ ملخص المشروع.' : 'تعذر النسخ.', ok ? 'success' : 'warn'));
      return;
    }
    case 'ask': {
      const question = actionEl.dataset.question || '';
      if (!question) return;
      if (parseRoute().path === 'chat') {
        sendChat(question);
      } else {
        location.hash = `#/chat?q=${encodeURIComponent(question)}`;
      }
      return;
    }
    case 'focus-chat': {
      location.hash = '#/chat';
      return;
    }
    case 'play-voice': {
      playVoice(actionEl.dataset.noteId);
      return;
    }
    case 'speak': {
      speakClosest(actionEl);
      return;
    }
    case 'mic': {
      startMic(actionEl);
      return;
    }
    case 'queue-ahmed': {
      queueAhmed();
      return;
    }
    case 'feedback': {
      const msgId = actionEl.dataset.msgId;
      const value = actionEl.dataset.value;
      store.setMessageFeedback(msgId, value);
      render({ preserveScroll: true });
      showToast('شكرًا على الملاحظة. سجلناها للتطوير.', 'success');
      return;
    }
    case 'copy-answer': {
      const msg = state.chat.messages.find((item) => item.id === actionEl.dataset.msgId);
      if (!msg) return;
      copyText(messageToText(msg)).then((ok) => showToast(ok ? 'تم نسخ الإجابة.' : 'تعذر النسخ.', ok ? 'success' : 'warn'));
      return;
    }
    case 'clear-chat': {
      if (!window.confirm('هتمسح كل المحادثة؟ التقدم والشارات مش هيتأثروا.')) return;
      store.clearChat();
      ui.chat.prefill = '';
      ui.chat.queuePending = false;
      render();
      showToast('تم مسح المحادثة.', 'success');
      return;
    }
    case 'open-disclosure': {
      openDisclosure();
      return;
    }
    case 'close-sheet': {
      event?.preventDefault();
      closeSheet();
      return;
    }
    case 'badge-info': {
      openBadge(actionEl.dataset.badgeId);
      return;
    }
    case 'tool-category': {
      ui.tools.category = actionEl.dataset.category || 'all';
      render({ preserveScroll: true });
      setTimeout(() => filterToolsDom(ui.tools.query), 0);
      return;
    }
    case 'tool-jump': {
      const tool = TOOL_BY_ID[actionEl.dataset.toolId];
      if (!tool) return;
      ui.tools.query = tool.name;
      ui.tools.category = 'all';
      render();
      setTimeout(() => {
        const el = document.getElementById(`tool-${tool.id}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el?.classList.add('is-highlight');
        setTimeout(() => el?.classList.remove('is-highlight'), 1800);
      }, 80);
      return;
    }
    case 'open-tool': {
      store.markToolOpened(actionEl.dataset.toolId);
      return;
    }
    case 'source': {
      store.markSourceOpened({ title: actionEl.dataset.sourceTitle, url: actionEl.dataset.sourceUrl });
      return;
    }
    case 'journey-open': {
      store.track('journey_open', { type: actionEl.dataset.type, id: actionEl.dataset.id });
      return;
    }
    case 'set-theme': {
      const theme = actionEl.dataset.theme;
      if (!THEMES[theme] || state.settings.theme === theme) return;
      store.setTheme(theme);
      render({ preserveScroll: true });
      showToast(`اتغير الثيم: ${THEMES[theme].label}.`, 'success');
      return;
    }
    case 'toggle-setting': {
      const key = actionEl.dataset.key;
      if (!(key in state.settings)) return;
      const value = !state.settings[key];
      store.setSetting(key, value);
      if (key === 'voice' && !value) {
        stopAudio();
        stopSpeaking();
        document.querySelectorAll('.is-playing, .is-speaking').forEach((el) => el.classList.remove('is-playing', 'is-speaking'));
      }
      render({ preserveScroll: true });
      return;
    }
    case 'set-persona': {
      store.setPersonaMode(actionEl.dataset.mode);
      render({ preserveScroll: true });
      showToast('اتغير وضع الشخصية. جرّب الشات أو الدروس.', 'success');
      return;
    }
    case 'edit-profile': {
      ui.onboarding.edit = true;
      location.hash = '#/onboarding';
      return;
    }
    case 'sync-yes': {
      setConsent(true);
      renderPrivacy();
      showToast('تمام، تقدمك بيتحفظ من دلوقتي.', 'success');
      return;
    }
    case 'sync-no': {
      setConsent(false);
      renderPrivacy();
      showToast('ماشي، كل حاجة على جهازك بس.', 'info');
      return;
    }
    case 'sync-toggle': {
      setConsent(syncStatus().consent !== 'yes');
      renderPrivacy();
      render({ preserveScroll: true });
      return;
    }
    case 'book-redeem': {
      const rw = bookReward(store.state);
      if (!rw.unlocked || rw.redeemed) return;
      store.setProfile({ bookRedeem: { code: makeCode(), at: Date.now() } });
      store.track('book_redeem', { value: String(rw.threshold) });
      showToast('الكتاب اتفتح.', 'success');
      render({ preserveScroll: true });
      return;
    }
    case 'needs-start': {
      ui.needs = { active: true, step: 0, answers: {}, note: '' };
      render();
      return;
    }
    case 'needs-redo': {
      ui.needs = { active: true, step: 0, answers: { ...(store.state.profile.needs || {}) }, note: '' };
      render();
      return;
    }
    case 'needs-pick': {
      ui.needs.answers[actionEl.dataset.key] = actionEl.dataset.value;
      render({ preserveScroll: true });
      return;
    }
    case 'needs-back': {
      if (ui.needs.step > 0) { ui.needs.step -= 1; render(); } else { ui.needs.active = false; render(); }
      return;
    }
    case 'needs-next': {
      const q = NEEDS_QUESTIONS[ui.needs.step];
      if (!ui.needs.answers[q.key]) return;
      if (ui.needs.step < NEEDS_QUESTIONS.length - 1) { ui.needs.step += 1; render(); return; }
      const needs = Object.fromEntries(NEEDS_QUESTIONS.map((x) => [x.key, ui.needs.answers[x.key]]));
      if (!isValidNeeds(needs)) return;
      store.setProfile({ needs });
      ui.lead.note = ui.needs.note || '';
      store.track('needs_complete', { value: serviceInterest(needs) });
      ui.needs.active = false;
      render();
      return;
    }
    case 'lead-method': {
      ui.lead.method = actionEl.dataset.value;
      render({ preserveScroll: true });
      return;
    }
    case 'lead-submit': {
      const needs = store.state.profile.needs;
      if (!ui.lead.consent) { showToast('لازم توافق الأول عشان نبعت الطلب.', 'warn'); return; }
      if (!ui.lead.name.trim() || !ui.lead.contact.trim()) { showToast('اكتب اسمك ووسيلة التواصل.', 'warn'); return; }
      showToast('بنبعت الطلب...', 'info');
      submitLead({ ...ui.lead, note: ui.lead.note, service: serviceInterest(needs), consent: ui.lead.consent }).then((ok) => {
        if (ok) { store.track('lead_submit', { value: serviceInterest(needs) }); ui.lead = { name: '', method: 'whatsapp', contact: '', consent: false }; }
        showToast(ok ? 'وصلنا طلبك. هنتواصل معاك.' : 'مقدرناش نبعت الطلب. تأكد من النت وجرّب تاني.', ok ? 'success' : 'warn');
        render({ preserveScroll: true });
      });
      return;
    }
    case 'sync-delete': {
      if (!window.confirm('هتمسح اللي اتحفظ على السيرفر: تقدمك وخطواتك وإجاباتك وطلب الخدمة لو بعتّه. التقدم على جهازك هيفضل. تكمّل؟')) return;
      deleteCloudData().then((ok) => showToast(ok ? 'اتمسح من السيرفر.' : 'معرفناش نمسح دلوقتي. جرّب لما النت يبقى أحسن.', ok ? 'success' : 'warn'));
      return;
    }
    case 'reset-demo': {
      resetEverything();
      return;
    }

    case 'office-task-add': {
      const input = document.querySelector('[data-input="office-task"]');
      const text = (input?.value || '').trim().slice(0, 120);
      const office = store.state.office;
      if (!text) { showToast('اكتب المهمة الأول.', 'warn'); return; }
      if (office.tasks.length >= 5) { showToast('خمس مهام كفاية للوكيل الأول.', 'warn'); return; }
      const task = { id: `task-${Date.now()}`, text, kind: 'agent' };
      ui.office.draft = '';
      store.saveOffice({ tasks: [...office.tasks, task], chosen: office.chosen || task.id });
      render();
      return;
    }
    case 'office-task-suggest': {
      const office = store.state.office;
      if (office.tasks.length >= 5) { showToast('خمس مهام كفاية للوكيل الأول.', 'warn'); return; }
      const task = { id: `task-${Date.now()}`, text: 'الرد على رسائل العملاء', kind: 'agent' };
      store.saveOffice({ tasks: [...office.tasks, task], chosen: office.chosen || task.id });
      render();
      return;
    }
    case 'office-task-kind': {
      const office = store.state.office;
      const id = actionEl.dataset.taskId;
      const kind = actionEl.dataset.kind;
      store.saveOffice({ tasks: office.tasks.map((task) => (task.id === id ? { ...task, kind } : task)) });
      render();
      return;
    }
    case 'office-task-choose': {
      store.saveOffice({ chosen: actionEl.dataset.taskId });
      render();
      return;
    }
    case 'office-save-contract': {
      const office = store.state.office;
      const contract = { ...office.contract };
      ['role', 'job', 'sources', 'output', 'forbidden', 'escalate', 'criterion', 'owner', 'cost', 'review'].forEach((key) => {
        const field = document.querySelector(`[data-input="office-c-${key}"]`);
        if (field) contract[key] = field.value.trim().slice(0, 240);
      });
      store.saveOffice({ contract });
      if (!officeContractReady(store.state.office)) {
        showToast('لسه فيه حقول مطلوبة فاضية في العقد.', 'warn');
        render();
        return;
      }
      store.saveOffice({ step: 3, sub: 1 });
      render();
      scrollToTop();
      showToast('العقد اتحفظ. دلوقتي المعيار.', 'success');
      return;
    }
    case 'office-save-criteria': {
      const office = store.state.office;
      const criteria = { ...office.criteria };
      ['outC', 'resultC', 'normal', 'missing', 'conflict'].forEach((key) => {
        const field = document.querySelector(`[data-input="office-k-${key}"]`);
        if (field) criteria[key] = field.value.trim().slice(0, 240);
      });
      store.saveOffice({ criteria });
      if (!officeCriteriaReady(store.state.office)) {
        showToast('المعيار والحالات التلاتة مطلوبين قبل التشغيل.', 'warn');
        render();
        return;
      }
      store.saveOffice({ step: 4, sub: 1 });
      render();
      scrollToTop();
      showToast('المعيار اتكتب قبل التشغيل. تمام.', 'success');
      return;
    }
    case 'office-save-run': {
      const office = store.state.office;
      const area = document.querySelector('[data-input="office-output"]');
      const output = (area?.value || '').trim().slice(0, 4000);
      if (output.length < 10) { showToast('الصق مخرج الوكيل الأول.', 'warn'); return; }
      const run = { id: `run-${Date.now()}`, output, verdict: '', error: '', rule: '' };
      ui.office.output = '';
      store.saveOffice({ runs: [run, ...(office.runs || [])], step: 5, sub: 1 });
      render();
      scrollToTop();
      showToast('اتسجل. صنّفه في السجل.', 'success');
      return;
    }
    case 'office-verdict': {
      const office = store.state.office;
      const id = actionEl.dataset.runId;
      const verdict = actionEl.dataset.verdict;
      store.saveOffice({ runs: office.runs.map((run) => (run.id === id ? { ...run, verdict, error: verdict === 'accept' ? '' : run.error } : run)) });
      render();
      return;
    }
    case 'office-error': {
      const office = store.state.office;
      const id = actionEl.dataset.runId;
      const error = actionEl.dataset.error;
      store.saveOffice({ runs: office.runs.map((run) => (run.id === id ? { ...run, error } : run)) });
      render();
      return;
    }
    case 'office-save-rule': {
      const office = store.state.office;
      const id = actionEl.dataset.runId;
      const field = document.querySelector(`[data-input="office-rule-${id}"]`);
      const rule = (field?.value || '').trim().slice(0, 240);
      store.saveOffice({ runs: office.runs.map((run) => (run.id === id ? { ...run, rule } : run)) });
      render();
      showToast(rule ? 'القاعدة اتسجلت في العقد.' : 'مفيش قاعدة اتكتبت.', rule ? 'success' : 'warn');
      return;
    }
    case 'office-level': {
      store.saveOffice({ level: Number(actionEl.dataset.level) || 1 });
      render();
      return;
    }
    case 'office-decision': {
      store.saveOffice({ decision: actionEl.dataset.decision === 'fire' ? 'أقال واستبدل' : 'كمل بنفس العقد' });
      render();
      return;
    }
    case 'office-copy-block': {
      copyText(officeBlock(store.state.office)).then((ok) => showToast(ok ? 'تم نسخ العقد. الصقه في الأداة.' : 'تعذر النسخ. حدد النص يدويًا.', ok ? 'success' : 'warn'));
      return;
    }
    case 'office-copy-evidence': {
      copyText(officeEvidence(store.state.office)).then((ok) => showToast(ok ? 'تم نسخ دفتر الأدلة.' : 'تعذر النسخ.', ok ? 'success' : 'warn'));
      return;
    }
    case 'office-next': {
      captureOfficeInputs({ commit: true });
      const office = store.state.office;
      if (office.step === 1 && !office.chosen) { showToast('اختار مهمة الوكيل الأول.', 'warn'); return; }
      const step = Number(office.step) || 1;
      const sub = Number(office.sub) === 2 ? 2 : 1;
      if (sub === 1 && (step === 2 || step >= 5)) { store.saveOffice({ sub: 2 }); render(); scrollToTop(); return; }
      store.saveOffice({ step: Math.min(step + 1, 6), sub: 1 });
      render();
      scrollToTop();
      return;
    }
    case 'office-back': {
      captureOfficeInputs({ commit: true });
      const office = store.state.office;
      const step = Number(office.step) || 1;
      const sub = Number(office.sub) === 2 ? 2 : 1;
      if (step <= 1 && sub === 1) { location.hash = '#/home'; return; }
      if (sub === 2) { store.saveOffice({ sub: 1 }); render(); scrollToTop(); return; }
      const prev = Math.max(step - 1, 1);
      store.saveOffice({ step: prev, sub: (prev === 2 || prev >= 5) ? 2 : 1 });
      render();
      scrollToTop();
      return;
    }
    case 'office-restart': {
      if (!window.confirm('هتبدأ وكيل جديد وتمسح عقد وسجل الوكيل الحالي. باقي تقدمك في نور مش هيتأثر. متأكد؟')) return;
      ui.office = { draft: '', output: '' };
      store.saveOffice({ step: 1, sub: 1, tasks: [], chosen: '', contract: { role: '', job: '', sources: '', output: '', forbidden: '', escalate: '', criterion: '', owner: '', cost: '', review: '' }, criteria: { outC: '', resultC: '', normal: '', missing: '', conflict: '' }, runs: [], level: 1, decision: '' });
      render();
      scrollToTop();
      showToast('مكتب فاضي. ابدأ من المهمة.', 'info');
      return;
    }
    default:
      return;
  }
}

document.addEventListener('click', (event) => {
  const actionEl = event.target.closest('[data-action]');
  if (!actionEl) return;
  const action = actionEl.dataset.action;
  if (action === 'close-sheet' && actionEl.classList.contains('sheet-backdrop')) {
    event.preventDefault();
  }
  if (actionEl.tagName === 'A' && ['source', 'open-tool', 'journey-open'].includes(action)) {
    handleAction(actionEl, event);
    return;
  }
  if (actionEl.tagName === 'BUTTON' || actionEl.tagName === 'A') {
    if (action !== 'close-sheet') event.preventDefault();
  }
  handleAction(actionEl, event);
});

document.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  const type = form.dataset.form;
  if (type === 'chat') {
    const input = form.querySelector('input[name="message"]');
    sendChat(input?.value || '');
    return;
  }
  if (type === 'tools-search') {
    const input = form.querySelector('input[name="query"]');
    ui.tools.query = input?.value || '';
    filterToolsDom(ui.tools.query);
    return;
  }
  if (type === 'glossary-search') {
    const input = form.querySelector('input[name="query"]');
    ui.glossary.query = input?.value || '';
    filterGlossaryDom(ui.glossary.query);
    return;
  }
});

document.addEventListener('input', (event) => {
  const input = event.target.closest('[data-input]');
  if (!input) return;
  const type = input.dataset.input;
  if (type === 'office-task') { ui.office.draft = input.value; return; }
  if (type === 'office-output') { ui.office.output = input.value; return; }
  if (type.startsWith('office-c-')) {
    const key = type.slice('office-c-'.length);
    const office = store.state.office || {};
    store.saveOffice({ contract: { ...(office.contract || {}), [key]: input.value.slice(0, 240) } }, { commit: false });
    return;
  }
  if (type.startsWith('office-k-')) {
    const key = type.slice('office-k-'.length);
    const office = store.state.office || {};
    store.saveOffice({ criteria: { ...(office.criteria || {}), [key]: input.value.slice(0, 240) } }, { commit: false });
    return;
  }
  if (type === 'needs-note') { ui.needs.note = input.value.slice(0, 140); return; }
  if (type === 'lead-name') { ui.lead.name = input.value.slice(0, 60); return; }
  if (type === 'lead-contact') { ui.lead.contact = input.value.slice(0, 80); return; }
  if (type === 'lead-consent') { ui.lead.consent = input.checked; return; }
  if (type === 'onboard-name') {
    ui.onboarding.draft.name = input.value.slice(0, 60);
    return;
  }
  if (type === 'start-free-text' || type === 'start-task-text') {
    ui.start.text = input.value;
    if (type === 'start-task-text' && store.state.profile.task) {
      store.saveTaskDraft({ text: input.value });
    }
    return;
  }
  if (type === 'start-output') {
    ui.start.output = input.value;
    if (store.state.profile.task) store.saveTaskDraft({ output: input.value });
    return;
  }
  if (type === 'mission-name') {
    ui.mission.draft.name = input.value.slice(0, 60);
    return;
  }
  if (type === 'mission-idea') {
    ui.mission.draft.idea = input.value.slice(0, 240);
    return;
  }
  if (type === 'mission-audience') {
    ui.mission.draft.audience = input.value.slice(0, 120);
    return;
  }
  if (type === 'mission-note') {
    ui.mission.note = input.value.slice(0, 240);
    return;
  }
  if (type === 'tools-search') {
    ui.tools.query = input.value;
    filterToolsDom(input.value);
    return;
  }
  if (type === 'glossary-search') {
    ui.glossary.query = input.value;
    filterGlossaryDom(input.value);
    return;
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && ui.sheet) {
    closeSheet();
  }
});

window.addEventListener('hashchange', () => {
  stopSpeaking();
  handleRoute();
});

function renderPrivacy() {
  const route = parseRoute();
  const compact = route.path === 'onboarding' && ui.onboarding.step === 0;
  const html = privacyBanner({ compact });
  const main = document.querySelector('.app-main');
  let root = document.getElementById('privacy-root');
  if (!html) {
    if (root) root.remove();
    return;
  }
  // الشريط بيدخل جوه تدفق الصفحة (أول عنصر في main) بدل ما يطفو فوق الزراير.
  if (!main) {
    if (!root) {
      root = document.createElement('div');
      root.id = 'privacy-root';
      document.body.appendChild(root);
    }
    root.innerHTML = html;
    return;
  }
  if (!root) {
    root = document.createElement('div');
    root.id = 'privacy-root';
  }
  root.className = compact ? 'privacy-root privacy-root--inline privacy-root--compact' : 'privacy-root privacy-root--inline';
  root.innerHTML = html;
  if (root.parentNode !== main) main.insertBefore(root, main.firstChild);
}

function init() {
  if (!location.hash) history.replaceState(null, '', store.state.profile.onboarded ? '#/home' : '#/start');
  applySettings();
  handleRoute();
  renderPrivacy();
  initSync();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      location.reload();
    });
    navigator.serviceWorker.register('./sw.js').catch(() => { /* offline cache optional */ });
  }
}

init();

// أدوات تشخيص للفريق أثناء الاختبار.
window.nourApp = window.artelligenceDemo = { store, ui, handleRoute, render, openSheet, closeSheet, EVAL_SUMMARY, GLOSSARY };
