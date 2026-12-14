// تخزين محلي بسيط للديمو: الحالة، التقدم، الأحداث، والفجوات.
// الحالة محلية أولا (أوفلاين)، وطبقة sync.js بتزامن التقدم والأحداث المنقّاة لما يكون المستخدم وافق.

import { LESSONS, BADGES, MISSION } from '../data/lessons.js';
import { PERSONA } from '../data/persona.js';
import { DEFAULT_THEME, THEMES } from '../data/themes.js';
import { dateKey, daysBetween, uid } from './utils.js';

const STORAGE_KEY = 'artelligence_demo_v1';
const LEGACY_STORAGE_KEYS = ['nour_demo_v1'];
const VERSION = 1;

function lessonDefaults() {
  return Object.fromEntries(LESSONS.map((lesson) => [lesson.id, {
    status: 'not_started',
    step: 0,
    quizScore: 0,
    attempts: 0,
    startedAt: null,
    completedAt: null
  }]));
}

function defaultState() {
  return {
    version: VERSION,
    createdAt: null,
    profile: {
      name: '',
      goal: '',
      level: '',
      usage: [],
      style: '',
      onboarded: false,
      task: null
    },
    progress: {
      xp: 0,
      streak: 0,
      lastActiveDate: null,
      capabilities: [],
      lessons: lessonDefaults(),
      mission: { status: 'locked', data: null, startedAt: null, completedAt: null },
      badges: [],
      toolsOpened: [],
      sourcesOpened: 0,
      chatCount: 0,
      voicePlays: 0
    },
    settings: {
      voice: true,
      largeText: false,
      theme: DEFAULT_THEME,
      reducedMotion: false,
      personaMode: 'B'
    },
    chat: {
      messages: []
    },
    office: {
      step: 1,
      sub: 1,
      tasks: [],
      chosen: '',
      contract: { role: '', job: '', sources: '', output: '', forbidden: '', escalate: '', criterion: '', owner: '', cost: '', review: '' },
      criteria: { outC: '', resultC: '', normal: '', missing: '', conflict: '' },
      runs: [],
      level: 1,
      decision: '',
      updatedAt: null
    },
    events: [],
    gaps: [],
    flags: {
      quickStart: false,
      missionUnlockedByDemo: false
    }
  };
}

function isObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

function mergeDeep(base, extra) {
  if (Array.isArray(base)) return Array.isArray(extra) ? extra : base;
  if (isObject(base)) {
    const out = { ...base };
    if (isObject(extra)) {
      for (const [key, value] of Object.entries(extra)) {
        out[key] = mergeDeep(base[key], value);
      }
    }
    return out;
  }
  return extra === undefined ? base : extra;
}

function readStorage() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    let migrated = false;
    if (!raw) {
      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        raw = localStorage.getItem(legacyKey);
        if (raw) {
          migrated = true;
          break;
        }
      }
    }
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== VERSION) return null;
    if (migrated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      for (const legacyKey of LEGACY_STORAGE_KEYS) localStorage.removeItem(legacyKey);
    }
    return parsed;
  } catch {
    return null;
  }
}

class Store {
  constructor() {
    const saved = readStorage();
    this.state = mergeDeep(defaultState(), saved || {});
    const settings = this.state.settings;
    let migratedSettings = false;
    if (!THEMES[saved?.settings?.theme]) {
      // الزيتوني اتشال لصالح الثيم الرمادي المونوكروم.
      settings.theme = saved?.settings?.theme === 'olive'
        ? 'gray'
        : saved?.settings?.dark === true ? 'midnight' : DEFAULT_THEME;
      if (saved?.settings?.theme || 'dark' in (saved?.settings || {})) migratedSettings = true;
    }
    if ('dark' in settings) {
      delete settings.dark;
      migratedSettings = true;
    }
    if (!this.state.createdAt) this.state.createdAt = Date.now();
    this.listeners = new Set();
    if (migratedSettings) this.save();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) {
      try { fn(this.state); } catch (error) { console.error(error); }
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (error) {
      // لو المساحة اتملت، قصّر الأحداث وحاول تاني.
      this.state.events = this.state.events.slice(-120);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state)); } catch { /* ignore */ }
      console.warn('تعذر حفظ البيانات المحلية', error);
    }
  }

  commit() {
    this.save();
    this.emit();
  }

  get() {
    return this.state;
  }

  track(name, payload = {}) {
    const evt = { id: uid('evt'), name, payload, ts: Date.now() };
    this.state.events.push(evt);
    if (this.state.events.length > 600) {
      this.state.events = this.state.events.slice(-500);
    }
    this.save();
    // طبقة المزامنة بتسمع هنا وبتنقّي الحدث قبل ما تبعته.
    try { window.dispatchEvent(new CustomEvent('nour:event', { detail: evt })); } catch { /* ignore */ }
  }

  logGap(question, answer, retrieval = null) {
    this.state.gaps.push({
      id: uid('gap'),
      question,
      answerKind: answer?.kind || 'unknown',
      confidence: answer?.confidence || retrieval?.confidence || 'low',
      top: (answer?.top || retrieval?.top || []).slice(0, 3).map((item) => ({ id: item.id, title: item.title, score: item.score })),
      ts: Date.now()
    });
    if (this.state.gaps.length > 120) this.state.gaps = this.state.gaps.slice(-100);
    this.track('content_gap', { question, confidence: answer?.confidence || 'low' });
  }

  touchStreak() {
    const today = dateKey();
    const last = this.state.progress.lastActiveDate;
    if (last === today) return this.state.progress.streak;
    const diff = daysBetween(last, today);
    if (last && diff === 1) this.state.progress.streak += 1;
    else this.state.progress.streak = 1;
    this.state.progress.lastActiveDate = today;
    if (this.state.progress.streak >= 3) this.awardBadge('streak-3');
    this.track('daily_active', { streak: this.state.progress.streak });
    this.commit();
    return this.state.progress.streak;
  }

  addXp(amount, reason) {
    if (!amount) return;
    this.state.progress.xp += amount;
    this.track('xp_added', { amount, reason, total: this.state.progress.xp });
    this.commit();
  }

  awardBadge(badgeId) {
    if (!BADGES[badgeId]) return false;
    if (this.state.progress.badges.includes(badgeId)) return false;
    this.state.progress.badges.push(badgeId);
    this.track('badge_awarded', { badgeId });
    this.save();
    return true;
  }

  saveOffice(patch = {}, { commit = true } = {}) {
    this.state.office = { ...this.state.office, ...patch, updatedAt: Date.now() };
    if (commit) this.commit();
    else this.save();
    return this.state.office;
  }

  getLevel() {
    const xp = this.state.progress.xp;
    return { level: Math.floor(xp / 100) + 1, current: xp % 100, needed: 100 };
  }

  setProfile(profile) {
    this.state.profile = { ...this.state.profile, ...profile };
    this.commit();
  }

  beginTask(task) {
    if (!task?.id) return;
    this.state.profile.task = {
      id: task.id,
      goal: task.goal || '',
      status: 'draft',
      choices: {},
      text: '',
      startedAt: Date.now(),
      updatedAt: Date.now()
    };
    this.track('task_started', { taskId: task.id });
    this.commit();
  }

  saveTaskDraft(data = {}) {
    const current = this.state.profile.task || {};
    this.state.profile.task = {
      ...current,
      ...data,
      updatedAt: Date.now()
    };
    this.save();
  }

  completeTask(task = {}) {
    const current = this.state.profile.task || {};
    const firstTime = current.status !== 'done';
    const capability = task.capability || current.capability || '';
    this.state.profile.task = {
      ...current,
      ...task,
      status: 'done',
      capability,
      completedAt: current.completedAt || Date.now(),
      updatedAt: Date.now()
    };
    this.state.profile.onboarded = true;
    if (capability && !this.state.progress.capabilities.includes(capability)) {
      this.state.progress.capabilities.push(capability);
    }
    if (firstTime) this.state.progress.xp += 20;
    this.track('task_complete', {
      taskId: this.state.profile.task.id || null,
      capability,
      xp: firstTime ? 20 : 0
    });
    this.commit();
    return { firstTime, xp: firstTime ? 20 : 0 };
  }

  clearTask() {
    this.state.profile.task = null;
    this.track('task_cleared');
    this.commit();
  }

  finishOnboarding(profile) {
    this.state.profile = { ...this.state.profile, ...profile, onboarded: true };
    this.track('onboarding_complete', {
      goal: this.state.profile.goal,
      level: this.state.profile.level,
      style: this.state.profile.style,
      personaMode: this.state.settings.personaMode
    });
    this.commit();
  }

  quickStart() {
    this.state.profile = {
      name: 'صاحبنا',
      goal: 'work',
      level: 'beginner',
      usage: ['work', 'content'],
      style: 'mix',
      onboarded: true
    };
    this.state.flags.quickStart = true;
    this.track('quick_start');
    this.commit();
  }

  setSetting(key, value) {
    if (!(key in this.state.settings)) return;
    this.state.settings[key] = value;
    this.track('setting_changed', { key, value });
    this.commit();
  }

  setTheme(theme) {
    if (!THEMES[theme]) return false;
    this.state.settings.theme = theme;
    this.track('theme_changed', { theme });
    this.commit();
    return true;
  }

  setPersonaMode(mode) {
    if (!PERSONA.modes[mode]) return;
    this.state.settings.personaMode = mode;
    this.track('persona_mode_changed', { mode });
    this.commit();
  }

  lessonProgress(id) {
    return this.state.progress.lessons[id] || null;
  }

  startLesson(id) {
    const progress = this.state.progress.lessons[id];
    if (!progress) return;
    if (progress.status === 'not_started') {
      progress.status = 'in_progress';
      progress.startedAt = Date.now();
      this.track('lesson_start', { lessonId: id });
      this.commit();
    }
  }

  setLessonStep(id, step) {
    const progress = this.state.progress.lessons[id];
    if (!progress) return;
    progress.step = Math.max(0, step);
    this.save();
  }

  completeLesson(id, quizScore = 0) {
    const lesson = LESSONS.find((item) => item.id === id);
    const progress = this.state.progress.lessons[id];
    if (!lesson || !progress) return { firstTime: false, xp: 0, badge: null };
    const firstTime = progress.status !== 'done';
    progress.status = 'done';
    progress.quizScore = quizScore;
    progress.completedAt = progress.completedAt || Date.now();
    let badge = null;
    if (firstTime) {
      this.state.progress.xp += lesson.xp;
      this.awardBadge(lesson.badge);
      badge = lesson.badge;
      this.track('lesson_complete', { lessonId: id, xp: lesson.xp, quizScore });
    }
    this.checkGraduate();
    this.checkMissionUnlock();
    this.commit();
    return { firstTime, xp: firstTime ? lesson.xp : 0, badge };
  }

  allLessonsDone() {
    return LESSONS.every((lesson) => this.state.progress.lessons[lesson.id]?.status === 'done');
  }

  isMissionUnlocked() {
    if (this.state.flags.missionUnlockedByDemo) return true;
    return MISSION.unlockAfter.every((id) => this.state.progress.lessons[id]?.status === 'done');
  }

  checkMissionUnlock() {
    const mission = this.state.progress.mission;
    if (this.isMissionUnlocked() && mission.status === 'locked') {
      mission.status = 'available';
      this.track('mission_unlocked');
    }
  }

  unlockMissionByDemo() {
    this.state.flags.missionUnlockedByDemo = true;
    this.state.progress.mission.status = 'available';
    this.track('mission_unlocked_demo');
    this.commit();
  }

  startMission() {
    if (!this.isMissionUnlocked()) return false;
    const mission = this.state.progress.mission;
    if (mission.status === 'locked' || mission.status === 'available') {
      mission.status = 'in_progress';
      mission.startedAt = mission.startedAt || Date.now();
      this.track('mission_start');
      this.commit();
    }
    return true;
  }

  saveMissionDraft(data) {
    this.state.progress.mission.data = data;
    this.save();
  }

  completeMission(data) {
    const mission = this.state.progress.mission;
    const firstTime = mission.status !== 'done';
    mission.status = 'done';
    mission.data = data || mission.data;
    mission.completedAt = mission.completedAt || Date.now();
    if (firstTime) {
      this.state.progress.xp += MISSION.xp;
      this.awardBadge(MISSION.badge);
      this.track('mission_complete', { xp: MISSION.xp, platform: data?.platform || 'unknown' });
    }
    this.checkGraduate();
    this.commit();
    return { firstTime, xp: firstTime ? MISSION.xp : 0, badge: firstTime ? MISSION.badge : null };
  }

  checkGraduate() {
    if (this.allLessonsDone() && this.state.progress.mission.status === 'done') {
      this.awardBadge('graduate');
    }
  }

  markToolOpened(toolId) {
    if (!this.state.progress.toolsOpened.includes(toolId)) {
      this.state.progress.toolsOpened.push(toolId);
      this.track('tool_opened', { toolId });
      this.commit();
    }
  }

  markSourceOpened(source) {
    this.state.progress.sourcesOpened += 1;
    this.track('source_opened', { title: source?.title || '', url: source?.url || '' });
    if (this.state.progress.sourcesOpened >= 3) this.awardBadge('source-checker');
    this.commit();
  }

  markVoicePlayed(noteId) {
    this.state.progress.voicePlays += 1;
    this.track('voice_played', { noteId });
    this.awardBadge('voice-explorer');
    this.commit();
  }

  addChatMessage(message) {
    const msg = {
      id: uid('msg'),
      ts: Date.now(),
      feedback: null,
      ...message
    };
    this.state.chat.messages.push(msg);
    if (msg.role === 'user') {
      this.state.progress.chatCount += 1;
      this.track('chat_question', { text: msg.text });
      this.awardBadge('curious');
    } else if (msg.role === 'assistant') {
      this.track('chat_answer', {
        kind: msg.kind,
        intent: msg.intent,
        confidence: msg.confidence,
        entryId: msg.entryId || null,
        sources: msg.sources?.length || 0
      });
    }
    this.commit();
    return msg;
  }

  setMessageFeedback(messageId, value, note = '') {
    const msg = this.state.chat.messages.find((item) => item.id === messageId);
    if (!msg) return;
    msg.feedback = value;
    msg.feedbackNote = note;
    this.track('chat_feedback', { messageId, value, note });
    this.commit();
  }

  clearChat() {
    this.state.chat.messages = [];
    this.track('chat_cleared');
    this.commit();
  }

  reset() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      for (const legacyKey of LEGACY_STORAGE_KEYS) localStorage.removeItem(legacyKey);
    } catch { /* ignore */ }
    this.state = defaultState();
    this.state.createdAt = Date.now();
    this.commit();
  }

  restoreFromCloud(cloud) {
    const p = this.state.progress;
    const c = cloud.progress || {};
    p.xp = c.xp || 0;
    p.streak = c.streak || 0;
    p.lastActiveDate = c.lastActiveDate || null;
    p.capabilities = c.capabilities || [];
    for (const [id, lesson] of Object.entries(c.lessons || {})) {
      if (p.lessons[id]) p.lessons[id] = { ...p.lessons[id], ...lesson };
    }
    if (c.mission) p.mission = { ...p.mission, status: c.mission.status || p.mission.status, startedAt: c.mission.startedAt || null, completedAt: c.mission.completedAt || null };
    p.badges = c.badges || [];
    p.toolsOpened = c.toolsOpened || [];
    p.sourcesOpened = c.sourcesOpened || 0;
    p.chatCount = c.chatCount || 0;
    p.voicePlays = c.voicePlays || 0;
    const pr = cloud.profile || {};
    Object.assign(this.state.profile, { goal: pr.goal || '', level: pr.level || '', style: pr.style || '', usage: pr.usage || [], onboarded: !!pr.onboarded });
    if (cloud.settings && THEMES[cloud.settings.theme]) Object.assign(this.state.settings, cloud.settings);
    this.track('progress_restored');
    this.commit();
  }

  exportData() {
    return {
      exportedAt: new Date().toISOString(),
      app: 'nour',
      state: this.state
    };
  }

  summary() {
    const lessons = Object.values(this.state.progress.lessons);
    const done = lessons.filter((item) => item.status === 'done').length;
    const inProgress = lessons.filter((item) => item.status === 'in_progress').length;
    const avgScore = lessons.filter((item) => item.status === 'done').reduce((sum, item) => sum + (item.quizScore || 0), 0) / Math.max(1, done);
    return {
      xp: this.state.progress.xp,
      level: this.getLevel().level,
      streak: this.state.progress.streak,
      lessonsDone: done,
      lessonsTotal: LESSONS.length,
      inProgress,
      missionStatus: this.state.progress.mission.status,
      badges: this.state.progress.badges.length,
      chatCount: this.state.progress.chatCount,
      events: this.state.events.length,
      gaps: this.state.gaps.length,
      sourcesOpened: this.state.progress.sourcesOpened,
      toolsOpened: this.state.progress.toolsOpened.length,
      avgQuizScore: Number(avgScore.toFixed(1))
    };
  }
}

export const store = new Store();
export { STORAGE_KEY };
