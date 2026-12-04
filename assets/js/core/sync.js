// نور · مزامنة التقدم والأحداث مع Firebase (Spark) من غير تسجيل دخول.
// الهوية: Firebase Anonymous Auth عبر REST. مفيش SDK ولا CDN، فالتطبيق يفضل شغال أوفلاين.
// الخصوصية: بنبعت التقدم والأحداث بس. مفيش نص محادثة، ولا مسودات، ولا اسم، ولا روابط.
// القواعد (firestore.rules) بتخلي كل جهاز يوصل لمستنده بس.

import { store } from './store.js';
import { NEEDS_ENUM, SERVICE_IDS, CONTACT_METHODS, isValidNeeds, serviceInterest } from '../data/needs.js';

export const FIREBASE = Object.freeze({
  apiKey: 'AIzaSyCZaKMmCb5notC6ZlKpj9r-E9hGJZloa5I', // مفتاح الويب عام بطبيعته، الحماية في القواعد.
  projectId: 'nour-artelligence'
});

const KEY = 'nour_sync_v1';
const DOC_ROOT = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const FS = `https://firestore.googleapis.com/v1/${DOC_ROOT}`;
const AUTH = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE.apiKey}`;
const REFRESH = `https://securetoken.googleapis.com/v1/token?key=${FIREBASE.apiKey}`;

const MAX_QUEUE = 300;
const BATCH = 20;
const FLUSH_MS = 20000;

// أحداث مسموحة فقط، ومفاتيح payload مسموحة فقط.
const ALLOWED_EVENTS = new Set([
  'session_start', 'onboarding_complete', 'quick_start', 'task_started', 'task_complete', 'task_cleared',
  'lesson_start', 'lesson_complete', 'lesson_pause', 'mission_unlocked', 'mission_unlocked_demo',
  'mission_start', 'mission_complete', 'badge_awarded', 'daily_active', 'theme_changed',
  'tool_opened', 'voice_played', 'chat_question', 'chat_answer', 'chat_feedback', 'content_gap',
  'journey_open', 'source_opened', 'persona_mode_changed', 'needs_complete', 'book_redeem', 'service_view', 'lead_submit'
]);
const ALLOWED_KEYS = new Set([
  'lessonId', 'taskId', 'toolId', 'badgeId', 'theme', 'kind', 'confidence', 'value', 'step',
  'xp', 'quizScore', 'streak', 'platform', 'amount', 'mode', 'id', 'type', 'len', 'route'
]);

const sid = Math.random().toString(36).slice(2, 10);
let mem = { idToken: '', exp: 0 };
let timer = null;
let flushing = false;
let progressTimer = null;
let started = false;

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
function save(next) {
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
}
let st = load();
st.queue = Array.isArray(st.queue) ? st.queue : [];

function persist() { save(st); }

export function syncStatus() {
  return {
    consent: st.consent === 'yes' ? 'yes' : st.consent === 'no' ? 'no' : 'unset',
    uid: st.uid || '',
    pending: st.queue.length,
    lastSync: st.lastSync || 0,
    online: typeof navigator === 'undefined' ? true : navigator.onLine
  };
}

// ---------- ترميز Firestore REST ----------
function toFs(value) {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  if (typeof value === 'string') return { stringValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toFs) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(value).map(([k, v]) => [k, toFs(v)])) } };
}
function fromFs(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromFs);
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, fromFs(x)]));
  return null;
}

// ---------- الهوية المجهولة ----------
async function token() {
  if (mem.idToken && Date.now() < mem.exp - 60000) return mem.idToken;
  if (st.refreshToken) {
    try {
      const res = await fetch(REFRESH, {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(st.refreshToken)}`
      });
      if (res.ok) {
        const data = await res.json();
        mem = { idToken: data.id_token, exp: Date.now() + Number(data.expires_in) * 1000 };
        if (data.refresh_token && data.refresh_token !== st.refreshToken) { st.refreshToken = data.refresh_token; persist(); }
        return mem.idToken;
      }
      if (res.status >= 500) throw new Error('auth-unavailable');
    } catch (error) {
      if (error.message === 'auth-unavailable' || !navigator.onLine) throw error;
    }
  }
  const res = await fetch(AUTH, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ returnSecureToken: true })
  });
  if (!res.ok) throw new Error(`auth-${res.status}`);
  const data = await res.json();
  st.uid = data.localId;
  st.refreshToken = data.refreshToken;
  persist();
  mem = { idToken: data.idToken, exp: Date.now() + Number(data.expiresIn) * 1000 };
  return mem.idToken;
}

async function api(path, init = {}) {
  const idToken = await token();
  return fetch(`https://firestore.googleapis.com/v1/${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', authorization: `Bearer ${idToken}`, ...(init.headers || {}) }
  });
}

// ---------- تنظيف البيانات ----------
function cleanPayload(payload) {
  const out = {};
  for (const [key, value] of Object.entries(payload || {})) {
    if (!ALLOWED_KEYS.has(key)) continue;
    if (typeof value === 'number' || typeof value === 'boolean') out[key] = value;
    else if (typeof value === 'string' && value.length <= 40) out[key] = value;
  }
  return out;
}

// نوع السؤال بس، من غير نصه.
function questionKind(text) {
  const t = text.toLowerCase();
  if (/(ازاي|إزاي|كيف|how)/.test(t)) return 'how_to';
  if (/(برومبت|prompt|اكتب|صياغ)/.test(t)) return 'prompting';
  if (/(اداة|أداة|tool|chatgpt|claude|gemini|افضل|أفضل)/.test(t)) return 'tool_choice';
  if (/(ايه|إيه|يعني|ما هو|what)/.test(t)) return 'concept';
  return 'other';
}

function sanitizeEvent(evt) {
  if (!evt || !ALLOWED_EVENTS.has(evt.name)) return null;
  const payload = cleanPayload(evt.payload);
  // نص السؤال مش بيتبعت أبدا، بس طوله.
  if (evt.name === 'chat_question') {
    const text = String(evt.payload?.text || '');
    payload.len = text.length;
    payload.kind = questionKind(text);
  }
  if (evt.name === 'needs_complete' || evt.name === 'service_view' || evt.name === 'lead_submit') {
    for (const k of Object.keys(payload)) if (!(k === 'value' && SERVICE_IDS.includes(payload[k]))) delete payload[k];
  }
  return { id: evt.id, name: evt.name, ts: evt.ts, payload };
}

function needsFields(n) {
  if (!isValidNeeds(n)) return {};
  return { needs: Object.fromEntries(Object.keys(NEEDS_ENUM).map((k) => [k, n[k]])), serviceInterest: serviceInterest(n) };
}

export function buildSnapshot(state = store.get()) {
  const p = state.progress;
  return {
    v: 1,
    app: 'nour',
    updatedAt: Date.now(),
    progress: {
      xp: p.xp,
      streak: p.streak,
      lastActiveDate: p.lastActiveDate || '',
      capabilities: (p.capabilities || []).slice(0, 30).map((c) => String(c).slice(0, 40)),
      lessons: Object.fromEntries(Object.entries(p.lessons || {}).map(([id, l]) => [id, {
        status: l.status, step: l.step, quizScore: l.quizScore, attempts: l.attempts,
        startedAt: l.startedAt || 0, completedAt: l.completedAt || 0
      }])),
      mission: { status: p.mission?.status || 'locked', startedAt: p.mission?.startedAt || 0, completedAt: p.mission?.completedAt || 0 },
      badges: (p.badges || []).slice(0, 40).map((b) => String(b).slice(0, 40)),
      toolsOpened: (p.toolsOpened || []).slice(0, 40).map((b) => String(b).slice(0, 40)),
      sourcesOpened: p.sourcesOpened || 0,
      chatCount: p.chatCount || 0,
      voicePlays: p.voicePlays || 0
    },
    settings: {
      theme: state.settings.theme, voice: !!state.settings.voice, largeText: !!state.settings.largeText,
      reducedMotion: !!state.settings.reducedMotion, personaMode: state.settings.personaMode
    },
    profile: {
      ...needsFields(state.profile.needs),
      goal: String(state.profile.goal || '').slice(0, 40),
      level: String(state.profile.level || '').slice(0, 40),
      style: String(state.profile.style || '').slice(0, 40),
      usage: (state.profile.usage || []).slice(0, 10).map((u) => String(u).slice(0, 40)),
      onboarded: !!state.profile.onboarded
    }
  };
}

// ---------- الإرسال ----------
function enqueue(evt) {
  const clean = sanitizeEvent(evt);
  if (!clean) return;
  st.queue.push({ ...clean, sid });
  if (st.queue.length > MAX_QUEUE) st.queue = st.queue.slice(-MAX_QUEUE);
  persist();
  schedule();
}

function schedule(ms = FLUSH_MS) {
  if (st.consent !== 'yes') return;
  clearTimeout(timer);
  timer = setTimeout(() => flush(), ms);
}

function eventWrite(uid, e) {
  return {
    update: {
      name: `${DOC_ROOT}/users/${uid}/events/${e.id}`,
      fields: { name: toFs(e.name), ts: toFs(e.ts), sid: toFs(e.sid || sid), payload: toFs(e.payload || {}) }
    }
  };
}

async function commit(writes) {
  return api(`${DOC_ROOT.replace(/\/documents$/, '')}/documents:commit`, { method: 'POST', body: JSON.stringify({ writes }) });
}

export async function flush({ withProgress = true } = {}) {
  if (flushing || st.consent !== 'yes' || !navigator.onLine) return false;
  flushing = true;
  try {
    await token();
    const uid = st.uid;
    if (withProgress && st.progressDirty) {
      const snap = buildSnapshot();
      const res = await commit([{ update: { name: `${DOC_ROOT}/users/${uid}`, fields: toFs(snap).mapValue.fields } }]);
      if (!res.ok) throw new Error(`progress-${res.status}`);
      st.progressDirty = false;
      st.lastSync = Date.now();
      persist();
    }
    while (st.queue.length) {
      const chunk = st.queue.slice(0, BATCH);
      const res = await commit(chunk.map((e) => eventWrite(uid, e)));
      if (res.ok) {
        st.queue = st.queue.slice(chunk.length);
      } else if (res.status >= 400 && res.status < 500 && res.status !== 401 && res.status !== 429) {
        // دفعة فيها حدث مرفوض أو مكرر: ابعت واحد واحد واسقط المرفوض.
        for (const e of chunk) {
          const one = await commit([eventWrite(uid, e)]);
          if (!one.ok && (one.status >= 500 || one.status === 429 || one.status === 401)) throw new Error(`event-${one.status}`);
          st.queue = st.queue.filter((x) => x.id !== e.id);
        }
      } else {
        throw new Error(`events-${res.status}`);
      }
      st.lastSync = Date.now();
      persist();
    }
    return true;
  } catch (error) {
    schedule(60000);
    return false;
  } finally {
    flushing = false;
  }
}

function markProgress() {
  if (st.consent !== 'yes') return;
  st.progressDirty = true;
  persist();
  clearTimeout(progressTimer);
  progressTimer = setTimeout(() => flush(), 8000);
}

// ---------- استرجاع التقدم لو الجهاز فقد حالته المحلية ----------
export async function restoreIfEmpty() {
  const s = store.get();
  const pristine = !s.profile.onboarded && s.progress.xp === 0
    && Object.values(s.progress.lessons).every((l) => l.status === 'not_started');
  if (!pristine || !st.uid || st.consent !== 'yes') return false;
  try {
    const res = await api(`${DOC_ROOT.replace(/^projects\//, 'projects/')}/users/${st.uid}`);
    if (!res.ok) return false;
    const doc = await res.json();
    const cloud = fromFs({ mapValue: { fields: doc.fields || {} } });
    if (!cloud?.progress || !(cloud.progress.xp > 0 || cloud.profile?.onboarded)) return false;
    store.restoreFromCloud(cloud);
    return true;
  } catch { return false; }
}

// ---------- أوامر المستخدم ----------
export function setConsent(yes) {
  st.consent = yes ? 'yes' : 'no';
  if (!yes) { st.queue = []; st.progressDirty = false; }
  persist();
  if (yes) {
    st.progressDirty = true;
    persist();
    enqueue({ id: `evt_${sid}_start`, name: 'session_start', ts: Date.now(), payload: {} });
    flush();
  }
}

export async function deleteCloudData() {
  try {
    const uid = st.uid;
    if (uid) {
      const listRes = await api(`${DOC_ROOT}/users/${uid}/events?pageSize=300&mask.fieldPaths=ts`);
      const list = listRes.ok ? await listRes.json() : {};
      const writes = (list.documents || []).map((d) => ({ delete: d.name }));
      writes.push({ delete: `${DOC_ROOT}/users/${uid}` });
      writes.push({ delete: `${DOC_ROOT}/leads/${uid}` });
      for (let i = 0; i < writes.length; i += 400) await commit(writes.slice(i, i + 400));
    }
    st.queue = []; st.progressDirty = false; st.lead = null;
    persist();
    return true;
  } catch { return false; }
}

export function leadStatus() {
  const l = st.lead;
  return { sent: !!l, methodLabel: l ? (CONTACT_METHODS.find((m) => m[0] === l.method)?.[1] || '') : '' };
}

// طلب خدمة: موافقة صريحة منفصلة، بيشتغل حتى لو حفظ التقدم واقف.
export async function submitLead({ name, method, contact, note, service, consent }) {
  name = String(name || '').trim().slice(0, 60);
  contact = String(contact || '').trim().slice(0, 80);
  note = String(note || '').trim().slice(0, 140);
  if (!consent || !name || !contact || !CONTACT_METHODS.some((m) => m[0] === method) || !SERVICE_IDS.includes(service)) return false;
  try {
    await token();
    const uid = st.uid;
    const fields = { name, method, contact, service, consent: true, note, createdAt: Date.now(), app: 'nour' };
    const res = await commit([{ update: { name: `${DOC_ROOT}/leads/${uid}`, fields: toFs(fields).mapValue.fields } }]);
    if (!res.ok) return false;
    st.lead = { method, at: Date.now() };
    persist();
    return true;
  } catch { return false; }
}

export function initSync() {
  if (started) return;
  started = true;
  window.addEventListener('nour:event', (e) => { enqueue(e.detail); markProgress(); });
  store.subscribe(() => markProgress());
  window.addEventListener('online', () => flush());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden') return;
    const s = store.get();
    const active = Object.entries(s.progress.lessons).find(([, l]) => l.status === 'in_progress');
    if (active && location.hash.startsWith('#/lesson')) {
      enqueue({ id: `evt_${sid}_p${Date.now().toString(36)}`, name: 'lesson_pause', ts: Date.now(), payload: { lessonId: active[0], step: active[1].step } });
    }
    flush();
  });
  if (st.consent === 'yes') {
    enqueue({ id: `evt_${sid}_start`, name: 'session_start', ts: Date.now(), payload: {} });
    restoreIfEmpty().finally(() => flush());
  }
}
