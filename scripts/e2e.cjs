/* eslint-disable no-console */
// اختبار شامل للديمو على مقاس موبايل حقيقي (390×844) + فحص 320/206.
// التشغيل: NODE_PATH=... node scripts/e2e.cjs
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8000/';
const OUT = path.join(__dirname, '..', 'out', 'screens', 'e2e');
fs.mkdirSync(OUT, { recursive: true });

const errors = [];
const checks = [];
function ok(name, detail = '') {
  checks.push({ name, detail, pass: true });
  console.log(`✅ ${name}${detail ? ` — ${detail}` : ''}`);
}
function fail(name, detail = '') {
  checks.push({ name, detail, pass: false });
  console.log(`❌ ${name}${detail ? ` — ${detail}` : ''}`);
}
function check(name, condition, detail = '') {
  if (condition) ok(name, detail);
  else fail(name, detail);
}

(async () => {
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true
  });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    locale: 'ar-EG',
    timezoneId: 'Africa/Cairo',
    serviceWorkers: 'block',
    deviceScaleFactor: 2
  });
  const page = await context.newPage();

  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('requestfailed', (request) => {
    if (!request.url().includes('favicon')) errors.push(`requestfailed: ${request.url()} — ${request.failure()?.errorText}`);
  });

  async function shot(name, fullPage = false) {
    await page.waitForTimeout(220);
    await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
  }

  async function go(hash, waitFor) {
    await page.goto(`${BASE}${hash}`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => Boolean(document.querySelector('.app-frame')), null, { timeout: 8000 });
    if (waitFor) {
      await page.waitForFunction((selector) => Boolean(document.querySelector(selector)), waitFor, { timeout: 8000 });
    }
    await page.waitForTimeout(250);
  }

  async function overflowReport(label) {
    const info = await page.evaluate(() => {
      const visible = (el) => {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none';
      };
      const bad = [...document.querySelectorAll('body *')]
        .filter(visible)
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.right > window.innerWidth + 1 || r.left < -1)
        .slice(0, 8)
        .map(({ el, r }) => ({
          tag: el.tagName,
          cls: String(el.className).slice(0, 90),
          text: (el.textContent || '').trim().slice(0, 60),
          left: Math.round(r.left),
          right: Math.round(r.right)
        }));
      return {
        innerWidth: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        bodyScrollWidth: document.body.scrollWidth,
        bad
      };
    });
    check(`${label}: مفيش تمرير أفقي`, info.scrollWidth <= info.innerWidth + 1,
      `scrollWidth=${info.scrollWidth}, viewport=${info.innerWidth}`);
    if (info.bad.length) {
      console.log(`   ↳ عناصر خارج الشاشة في ${label}:`, JSON.stringify(info.bad, null, 2));
    }
    return info;
  }

  async function headerReport(label) {
    const info = await page.evaluate(() => {
      const get = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height, text: (el.textContent || '').trim().slice(0, 60) };
      };
      const overlaps = (a, b) => Boolean(a && b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1);
      const start = get('.app-header__side');
      const center = get('.app-header__center');
      const end = get('.app-header__side--end');
      const title = get('.app-header__center .header-center strong, .app-header__center .header-title');
      const chat = get('.chat-head');
      const brand = get('.brand-link');
      const pills = get('.header-pills');
      return {
        start, center, end, title, chat, brand, pills,
        startCenter: overlaps(start, center),
        centerEnd: overlaps(center, end),
        startEnd: overlaps(start, end),
        titleEnd: overlaps(title, end),
        titleStart: overlaps(title, start),
        chatEnd: overlaps(chat, end),
        chatStart: overlaps(chat, start),
        brandPills: overlaps(brand, pills),
        pillsOverStart: Boolean(pills && start && pills.right > start.left + 1)
      };
    });
    const bad = info.startCenter || info.centerEnd || info.startEnd || info.titleEnd || info.titleStart
      || info.chatEnd || info.chatStart || info.brandPills || info.pillsOverStart;
    check(`${label}: الهيدر مش متداخل`, !bad, bad ? JSON.stringify(info) : '');
    return info;
  }

  // ---------- 1) أونبوردينج جديد ----------
  await go('#/onboarding', '.onboard--welcome');
  const iconPackInfo = await page.evaluate(() => {
    const icons = [...document.querySelectorAll('svg.icon')];
    return {
      count: icons.length,
      pack: icons.every((el) => el.dataset.pack === 'artelligence' && Boolean(el.dataset.icon)),
      viewBox: icons.every((el) => el.getAttribute('viewBox') === '0 0 24 24'),
      caps: icons.every((el) => el.getAttribute('stroke-linecap') === 'square'),
      stroke: icons.every((el) => el.getAttribute('stroke-width') === '1.7'),
      empty: icons.filter((el) => !el.innerHTML.trim()).length
    };
  });
  check(
    'الأيقونات: حزمة Artelligence مطبقة',
    iconPackInfo.count >= 3
      && iconPackInfo.pack
      && iconPackInfo.viewBox
      && iconPackInfo.caps
      && iconPackInfo.stroke
      && iconPackInfo.empty === 0,
    JSON.stringify(iconPackInfo)
  );
  await shot('01-onboarding-welcome');
  await page.locator('[data-action="onboard-next"]').click();
  await page.waitForSelector('[data-input="onboard-name"]');
  await page.locator('[data-input="onboard-name"]').fill('محمود');
  await page.locator('[data-action="onboard-choice"][data-key="goal"][data-value="business"]').click();
  await shot('02-onboarding-step1');
  await page.locator('[data-action="onboard-next"]').click();
  await page.waitForSelector('[data-action="onboard-choice"][data-key="level"]');
  await page.locator('[data-action="onboard-choice"][data-key="level"][data-value="beginner"]').click();
  await page.locator('[data-action="onboard-choice"][data-key="usage"][data-value="content"]').click();
  await shot('03-onboarding-step2');
  await page.locator('[data-action="onboard-next"]').click();
  await page.waitForSelector('[data-action="onboard-choice"][data-key="style"]');
  await page.locator('[data-action="onboard-choice"][data-key="style"][data-value="practice"]').click();
  await shot('04-onboarding-step3');
  await page.locator('[data-action="onboard-next"]').click();
  await page.waitForSelector('[data-action="onboard-finish"]');
  await shot('05-onboarding-plan');
  await page.locator('[data-action="onboard-finish"]').click();
  await page.waitForURL(/#\/lesson\/ai-basics/);
  await page.waitForSelector('.lesson-step');
  ok('الأونبوردينج بدأ الدرس الأول');

  // ---------- 2) بيانات الدروس للاختيار الصحيح ----------
  const lessonData = await page.evaluate(async () => {
    const mod = await import(new URL('assets/js/data/lessons.js', location.origin + location.pathname).href);
    return mod.LESSONS.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      xp: lesson.xp,
      steps: lesson.steps.map((step) => ({
        id: step.id,
        type: step.type,
        taskCorrect: step.type === 'task' ? step.options.findIndex((option) => option.correct) : null,
        quizCorrect: step.type === 'quiz' ? step.questions.map((q) => q.correct) : null
      }))
    }));
  });

  async function completeLesson(lesson, shotPrefix) {
    await page.waitForSelector('.lesson-step');
    await shot(`${shotPrefix}-step1`);
    let firstTaskShot = false;
    let firstQuizShot = false;
    for (let guard = 0; guard < 20; guard += 1) {
      if (await page.locator('.reward-screen').count()) break;
      const state = await page.evaluate(() => ({
        id: window.artelligenceDemo?.ui?.lesson?.id,
        stepIndex: window.artelligenceDemo?.ui?.lesson?.stepIndex,
        reward: window.artelligenceDemo?.ui?.lesson?.reward
      }));
      if (state.reward) break;
      assert.equal(state.id, lesson.id, `الدرس الحالي مش ${lesson.id}`);
      const step = lesson.steps[state.stepIndex];
      assert.ok(step, `خطوة غير معروفة رقم ${state.stepIndex}`);

      if (step.type === 'task') {
        await page.locator('.answer-list .answer').nth(step.taskCorrect).click();
        await page.waitForTimeout(180);
        if (!firstTaskShot) { await shot(`${shotPrefix}-task`); firstTaskShot = true; }
      } else if (step.type === 'quiz') {
        for (let qi = 0; qi < step.quizCorrect.length; qi += 1) {
          await page.locator('.quiz-card').nth(qi).locator('.answer').nth(step.quizCorrect[qi]).click();
          await page.waitForTimeout(80);
        }
        if (!firstQuizShot) { await shot(`${shotPrefix}-quiz`); firstQuizShot = true; }
      }
      const next = page.locator('[data-action="lesson-next"]');
      await next.waitFor({ state: 'visible' });
      check(`${shotPrefix}: زر التالي مفعّل عند الخطوة ${state.stepIndex + 1}`, await next.isEnabled());
      await next.click();
      await page.waitForTimeout(250);
    }
    await page.waitForSelector('.reward-screen', { timeout: 5000 });
    await shot(`${shotPrefix}-reward`);
    const stats = await page.evaluate(() => window.artelligenceDemo.store.summary());
    return stats;
  }

  const l1 = lessonData.find((lesson) => lesson.id === 'ai-basics');
  let summary = await completeLesson(l1, '06-lesson1');
  check('الدرس 1: XP = 30', summary.xp === 30, `xp=${summary.xp}`);
  check('الدرس 1: شارة أول خطوة', summary.badges >= 1, `badges=${summary.badges}`);
  await page.locator('.reward-screen a[href="#/lesson/first-chat"]').click();
  await page.waitForSelector('.lesson-step');

  const l2 = lessonData.find((lesson) => lesson.id === 'first-chat');
  summary = await completeLesson(l2, '07-lesson2');
  check('الدرس 2: XP = 70', summary.xp === 70, `xp=${summary.xp}`);
  check('الدرس 2: شارة أول برومبت', summary.badges >= 2, `badges=${summary.badges}`);
  await page.locator('.reward-screen a[href="#/lesson/prompt-iterate"]').click();
  await page.waitForSelector('.lesson-step');

  const l3 = lessonData.find((lesson) => lesson.id === 'prompt-iterate');
  summary = await completeLesson(l3, '08-lesson3');
  check('الدرس 3: XP = 120', summary.xp === 120, `xp=${summary.xp}`);
  check('الدرس 3: شارة مهندس برومبت', summary.badges >= 3, `badges=${summary.badges}`);
  check('المهمة اتفتحت بعد الدروس', summary.missionStatus !== 'locked', `mission=${summary.missionStatus}`);
  await page.locator('.reward-screen a[href="#/mission"]').click();
  await page.waitForSelector('.mission-panel');

  // ---------- 3) المهمة ----------
  await shot('09-mission-step1');
  await page.locator('[data-input="mission-name"]').fill('كشري بابا');
  await page.locator('[data-input="mission-idea"]').fill('كشري بيتي في الإسكندرية، طعم بلدي وتوصيل سريع.');
  await page.locator('[data-action="mission-next"]').click();
  await page.waitForSelector('[data-input="mission-audience"]');
  await page.locator('[data-input="mission-audience"]').fill('شباب 20-35 سنة في الإسكندرية');
  await page.locator('[data-action="mission-choice"][data-key="platform"][data-value="landing"]').click();
  await page.locator('[data-action="mission-choice"][data-key="goal"][data-value="leads"]').click();
  await shot('10-mission-step2');
  await page.locator('[data-action="mission-next"]').click();
  await page.waitForSelector('#mission-prompt');
  const promptText = await page.locator('#mission-prompt').innerText();
  check('المهمة: البرومبت فيه اسم المشروع', promptText.includes('كشري بابا'));
  check('المهمة: البرومبت فيه صفحة هبوط', promptText.includes('صفحة هبوط'));
  check('المهمة: البرومبت فيه الجمهور', promptText.includes('شباب 20-35'));
  await shot('11-mission-step3');
  for (let i = 0; i < 3; i += 1) await page.locator(`[data-action="mission-check"][data-index="${i}"]`).click();
  await page.locator('[data-action="submit-mission"]').click();
  await page.waitForSelector('.reward-screen');
  await shot('12-mission-reward');
  summary = await page.evaluate(() => window.artelligenceDemo.store.summary());
  check('المهمة: XP الكلي = 220', summary.xp === 220, `xp=${summary.xp}`);
  check('المهمة: شارة أول مشروع + التخرج', summary.badges >= 5, `badges=${summary.badges}`);
  check('المهمة: الحالة done', summary.missionStatus === 'done', `mission=${summary.missionStatus}`);
  await page.locator('.reward-screen a[href="#/home"]').click();
  await page.waitForSelector('.home-hero');
  await shot('13-home-complete');
  const homeHero = await page.locator('.home-hero h2').innerText();
  check('الرئيسية: خلصت الرحلة', homeHero.includes('خلصت الرحلة'), homeHero);
  check('الرئيسية: كارت الكتاب بيوصل لصفحة الكتاب', await page.locator('.book-callout a[href="#/book"]').count() >= 1);
  const voicePlayStyle = await page.evaluate(() => {
    const el = document.querySelector('.voice-note__play');
    if (!el) return null;
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return { background: style.backgroundColor, color: style.color, width: rect.width, height: rect.height };
  });
  check('الرئيسية: زر تشغيل الصوت ظاهر وواضح',
    Boolean(voicePlayStyle) && voicePlayStyle.background !== 'rgba(0, 0, 0, 0)' && voicePlayStyle.width >= 39,
    JSON.stringify(voicePlayStyle));

  const audioInfo = await page.evaluate(async () => {
    const { PERSONA } = await import(new URL('assets/js/data/persona.js', document.baseURI).href);
    const notes = PERSONA.voiceNotes.map((note) => ({
      id: note.id,
      audio: note.audio,
      duration: note.duration
    }));
    const files = await Promise.all(notes.map(async (note) => {
      const response = await fetch(note.audio, { cache: 'no-store' });
      const blob = await response.blob();
      return {
        id: note.id,
        status: response.status,
        type: response.headers.get('content-type') || '',
        bytes: blob.size
      };
    }));
    return { notes, files };
  });
  check('الصوت: الستة ملفات مربوطة في PERSONA',
    audioInfo.notes.length === 6
      && audioInfo.notes.every((note) => note.audio?.endsWith('.mp3') && /^\d+:\d{2}$/.test(note.duration)),
    JSON.stringify(audioInfo.notes));
  check('الصوت: الستة ملفات موجودة وبتتحمل كـMP3',
    audioInfo.files.every((file) => file.status === 200 && (file.type.includes('audio/mpeg') || file.type.includes('audio/mp3')) && file.bytes > 100000),
    JSON.stringify(audioInfo.files));

  await page.evaluate(() => {
    window.__audioPlayed = [];
    window.__origAudio = window.Audio;
    window.Audio = function FakeAudio(src) {
      const fake = {
        src: new URL(src, location.href).href,
        preload: '',
        currentTime: 0,
        paused: true,
        play() {
          window.__audioPlayed.push(fake.src);
          setTimeout(() => fake.onended?.(), 40);
          return Promise.resolve();
        },
        pause() {
          fake.paused = true;
        }
      };
      return fake;
    };
  });
  await page.locator('.voice-note__play').first().click();
  await page.waitForTimeout(120);
  const playedAudio = await page.evaluate(() => window.__audioPlayed.slice());
  await page.evaluate(() => {
    window.Audio = window.__origAudio;
  });
  check('الصوت: زر الترحيب بيشغّل ملف welcome.mp3',
    playedAudio.some((src) => src.includes('/assets/audio/welcome.mp3')),
    JSON.stringify(playedAudio));

  // ---------- 4) الشات ----------
  await page.locator('.bottom-nav__item[href="#/chat"]').click();
  await page.waitForSelector('.chat-composer');
  const chatSupport = await page.evaluate(() => {
    const link = document.querySelector('[data-support="chat"]');
    return {
      href: link?.href || '',
      target: link?.getAttribute('target') || '',
      text: link?.innerText || ''
    };
  });
  check(
    'الشات: رابط واتساب بشري ظاهر',
    chatSupport.href.startsWith('https://wa.me/201501656010?text=')
      && chatSupport.target === '_blank'
      && chatSupport.text.includes('واتساب')
      && chatSupport.text.includes('مش دعم فوري'),
    JSON.stringify(chatSupport).slice(0, 180)
  );
  await shot('14-chat-welcome');
  await page.locator('.chat-input').fill('إزاي أكتب برومبت حلو؟');
  await page.locator('.chat-composer button[type="submit"]').click();
  await page.waitForFunction(() => document.querySelectorAll('.msg--assistant:not(.msg--typing)').length >= 1, null, { timeout: 8000 });
  await page.waitForTimeout(300);
  const answerInfo = await page.evaluate(() => {
    const msg = document.querySelector('.msg--assistant:not(.msg--typing)');
    return {
      text: msg?.querySelector('.msg__text')?.textContent || '',
      sources: msg?.querySelectorAll('.source-chip').length || 0,
      refusal: Boolean(msg?.querySelector('.msg__flag--refusal')),
      feedback: msg?.querySelectorAll('.msg-action').length || 0
    };
  });
  check('الشات: إجابة موجودة', answerInfo.text.length > 20, answerInfo.text.slice(0, 60));
  check('الشات: مصادر ظاهرة', answerInfo.sources >= 1, `sources=${answerInfo.sources}`);
  check('الشات: مفيش رفض غلط', answerInfo.refusal === false);
  check('الشات: أزرار التقييم ظاهرة', answerInfo.feedback >= 3, `actions=${answerInfo.feedback}`);
  await shot('15-chat-answer');

  await page.locator('.msg--assistant:not(.msg--typing) .msg-action[data-value="up"]').first().click();
  await page.waitForTimeout(200);
  const feedbackActive = await page.locator('.msg--assistant:not(.msg--typing) .msg-action[data-value="up"].is-active').count();
  check('الشات: تقييم "مفيدة" اتسجل', feedbackActive >= 1);
  await page.waitForTimeout(3200); // نخلي التوست يختفي قبل صورة الرفض.

  await page.locator('.chat-input').fill('مين رئيس مصر؟');
  await page.locator('.chat-composer button[type="submit"]').click();
  await page.waitForFunction(() => document.querySelectorAll('.msg--assistant:not(.msg--typing)').length >= 2, null, { timeout: 8000 });
  await page.waitForTimeout(300);
  const refusalInfo = await page.evaluate(() => {
    const msgs = [...document.querySelectorAll('.msg--assistant:not(.msg--typing)')];
    const msg = msgs[msgs.length - 1];
    return {
      text: msg?.querySelector('.msg__text')?.textContent || '',
      refusal: Boolean(
        msg?.querySelector('.msg__flag--refusal')
        || msg?.querySelector('.msg__bubble--refusal')
        || msg?.querySelector('.msg__flag--safety')
        || msg?.querySelector('.msg__bubble--safety')
      ),
      askAhmed: Boolean(msg?.querySelector('.ask-ahmed-btn'))
    };
  });
  check('الشات: سؤال سياسي اترفض بأمان', refusalInfo.refusal, refusalInfo.text.slice(0, 80));
  await shot('16-chat-refusal');

  // نجرب طابور أحمد من وضع الشخصية C (الزر بيظهر بعد آخر سؤال).
  await go('#/profile', '.profile-hero');
  await page.locator('[data-action="set-persona"][data-mode="C"]').click();
  await go('#/chat', '.chat-composer');
  await page.waitForSelector('.ask-ahmed-strip');
  await page.locator('.ask-ahmed-strip').click();
  await page.waitForTimeout(3200);
  const queueInfo = await page.evaluate(() => ({
    queue: document.querySelectorAll('.queue-card').length,
    voiceReply: document.querySelectorAll('.msg__voice-label').length
  }));
  check('الشات: طابور أحمد + رد صوتي تجريبي', queueInfo.queue >= 1 && queueInfo.voiceReply >= 1, JSON.stringify(queueInfo));
  await shot('17-chat-queue');

  // ---------- 5) الأدوات ----------
  await go('#/tools', '[data-form="tools-search"]');
  await shot('18-tools');
  const toolsAll = await page.locator('[data-tool-card]').count();
  await page.locator('[data-input="tools-search"]').fill('chatgpt');
  await page.waitForTimeout(250);
  const toolsFiltered = await page.locator('[data-tool-card]:visible').count();
  check('الأدوات: البحث بيرجع نتائج', toolsFiltered >= 1 && toolsFiltered < toolsAll, `${toolsFiltered}/${toolsAll}`);
  await shot('19-tools-search');
  await page.locator('[data-input="tools-search"]').fill('');
  await page.waitForTimeout(150);

  // ---------- 6) القاموس ----------
  await go('#/glossary', '.glossary-list');
  await shot('20-glossary');
  const glossaryAll = await page.locator('[data-glossary-item]').count();
  await page.locator('[data-input="glossary-search"]').fill('برومبت');
  await page.waitForTimeout(250);
  const glossaryFiltered = await page.locator('[data-glossary-item]:visible').count();
  check('القاموس: البحث بيرجع نتائج', glossaryFiltered >= 1 && glossaryFiltered < glossaryAll, `${glossaryFiltered}/${glossaryAll}`);
  await shot('21-glossary-search');

  // ---------- 7) الملف الشخصي والإعدادات ----------
  await go('#/profile', '.profile-hero');
  await page.locator('[data-action="set-persona"][data-mode="B"]').click();
  await page.waitForTimeout(3200); // التوست يختفي
  await page.evaluate(() => { const main = document.querySelector('.app-main'); if (main) main.scrollTop = 0; });
  await page.waitForTimeout(250);
  await shot('22-profile');
  check('الملف: كارت الكتاب بيوصل لصفحة الكتاب', await page.locator('.book-callout a[href="#/book"]').count() >= 1);
  check('الملف: رابط واتساب بشري ظاهر', await page.locator('[data-support="profile"]').count() === 1);
  const themeCards = page.locator('[data-action="set-theme"]');
  const themeLabels = (await themeCards.allInnerTexts()).join(' ');
  check(
    'الإعدادات: 3 ثيمات ظاهرة (ورقي/ليلي/رمادي)',
    (await themeCards.count()) === 3 && themeLabels.includes('رمادي') && !themeLabels.includes('زيتوني'),
    `cards=${await themeCards.count()} · ${themeLabels.replace(/\s+/g, ' ').trim()}`
  );
  await page.locator('[data-action="set-theme"][data-theme="midnight"]').click();
  await page.waitForTimeout(250);
  check('الإعدادات: الثيم الليلي', (await page.getAttribute('html', 'data-theme')) === 'midnight');
  check('الإعدادات: theme-color بيتبع الثيم الليلي', (await page.getAttribute('meta[name="theme-color"]', 'content')) === '#0a0a0a');
  await shot('23-profile-midnight');
  await page.locator('[data-action="toggle-setting"][data-key="largeText"]').click();
  await page.waitForTimeout(250);
  check('الإعدادات: خط أكبر', (await page.getAttribute('html', 'data-large-text')) === 'true');
  await shot('24-profile-midnight-large');
  await page.locator('[data-action="set-theme"][data-theme="gray"]').click();
  await page.waitForTimeout(250);
  check('الإعدادات: الثيم الرمادي', (await page.getAttribute('html', 'data-theme')) === 'gray');
  check('الإعدادات: theme-color بيتبع الثيم الرمادي', (await page.getAttribute('meta[name="theme-color"]', 'content')) === '#e9eae8');
  await shot('25-profile-gray');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(document.querySelector('.profile-hero')), null, { timeout: 8000 });
  check('الإعدادات: الثيم بيتحفظ بعد إعادة التحميل', (await page.getAttribute('html', 'data-theme')) === 'gray');
  await page.locator('[data-action="set-theme"][data-theme="paper"]').click();
  await page.locator('[data-action="toggle-setting"][data-key="largeText"]').click();
  await page.waitForTimeout(200);
  check('الإعدادات: رجوع للثيم الورقي', (await page.getAttribute('html', 'data-theme')) === 'paper');

  // ترحيل المستخدمين القدامى من settings.dark إلى theme.
  await page.evaluate(() => {
    const key = 'artelligence_demo_v1';
    const data = JSON.parse(localStorage.getItem(key));
    data.settings.dark = true;
    delete data.settings.theme;
    localStorage.setItem(key, JSON.stringify(data));
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(document.querySelector('.profile-hero')), null, { timeout: 8000 });
  const migratedSettings = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('artelligence_demo_v1'));
    return { theme: data.settings.theme, dark: 'dark' in data.settings };
  });
  check(
    'الإعدادات: ترحيل الوضع الليلي القديم',
    (await page.getAttribute('html', 'data-theme')) === 'midnight'
      && migratedSettings.theme === 'midnight'
      && migratedSettings.dark === false,
    JSON.stringify(migratedSettings)
  );

  // ترحيل المستخدمين القدامى من الثيم الزيتوني إلى الرمادي.
  await page.evaluate(() => {
    const key = 'artelligence_demo_v1';
    const data = JSON.parse(localStorage.getItem(key));
    data.settings.theme = 'olive';
    delete data.settings.dark;
    localStorage.setItem(key, JSON.stringify(data));
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => Boolean(document.querySelector('.profile-hero')), null, { timeout: 8000 });
  const migratedOlive = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('artelligence_demo_v1'));
    return { theme: data.settings.theme, dark: 'dark' in data.settings };
  });
  check(
    'الإعدادات: ترحيل الثيم الزيتوني القديم',
    (await page.getAttribute('html', 'data-theme')) === 'gray'
      && migratedOlive.theme === 'gray'
      && migratedOlive.dark === false,
    JSON.stringify(migratedOlive)
  );
  await page.locator('[data-action="set-theme"][data-theme="paper"]').click();
  await page.waitForTimeout(200);
  check('الإعدادات: رجع ورقي بعد الترحيل', (await page.getAttribute('html', 'data-theme')) === 'paper');

  // ---------- 8) عن التطبيق ----------
  await go('#/about', '.about-page, .app-main');
  await shot('29-about');
  check('عن التطبيق: رقم واتساب الأعمال ظاهر', await page.locator('[data-support="about"]').count() === 1);

  // ---------- 8b) صفحة الكتاب (Placeholder واضح قبل وصول المخطوطة) ----------
  await go('#/book', '.book-hero');
  await shot('29-book');
  const bookInfo = await page.evaluate(() => {
    const hero = document.querySelector('.book-hero');
    const text = hero?.innerText || '';
    const links = [...document.querySelectorAll('a')];
    return {
      text,
      title: document.querySelector('.book-hero h1')?.textContent?.trim() || '',
      status: document.querySelector('.book-hero__status')?.textContent?.trim() || '',
      statusRows: document.querySelectorAll('.book-status__row').length,
      cta: document.querySelector('.book-hero .btn')?.getAttribute('href') || '',
      buyCta: links.some((link) => /(احجز|اشتري|ادفع)\s*(الآن|دلوقتي)/.test((link.textContent || '').trim())),
      numericPrice: /(?:£|\$|€|\d+\s*(?:جنيه|ج\.م|EGP))/i.test(document.body.innerText),
      brandLine: (() => {
        const line = document.querySelector('.book-footer span[dir="ltr"]');
        return { text: line?.textContent?.trim() || '', dir: line ? getComputedStyle(line).direction : '' };
      })()
    };
  });
  check('الكتاب: صفحة pre-launch ظاهرة', bookInfo.title.includes('Artelligence'), bookInfo.title);
  check('الكتاب: حالة الإعداد ظاهرة', bookInfo.status.includes('الإعداد'), bookInfo.status);
  check('الكتاب: 4 عناصر حالة واضحة', bookInfo.statusRows === 4, `rows=${bookInfo.statusRows}`);
  check('الكتاب: مفيش CTA شراء وهمي', bookInfo.buyCta === false);
  check('الكتاب: مفيش سعر رقمي مخترع', bookInfo.numericPrice === false);
  check('الكتاب: زر الرجوع للتجربة', bookInfo.cta === '#/home', bookInfo.cta);
  check('الكتاب: سطر العلامة بالترتيب اللاتيني', bookInfo.brandLine.text === 'ART • INTELLIGENCE • IMPACT' && bookInfo.brandLine.dir === 'ltr', JSON.stringify(bookInfo.brandLine));
  await headerReport('390 الكتاب');
  await overflowReport('390 الكتاب');

  // ---------- 9) فحص الهيدر والتمرير الأفقي على 390 ----------
  await go('#/home', '.home-hero');
  await headerReport('390 الرئيسية');
  await overflowReport('390 الرئيسية');
  await go('#/lesson/ai-basics', '.lesson-step');
  await headerReport('390 الدرس');
  await overflowReport('390 الدرس');
  await go('#/chat', '.chat-composer');
  await headerReport('390 الشات');
  await overflowReport('390 الشات');
  await go('#/profile', '.profile-hero');
  await headerReport('390 الملف');
  await overflowReport('390 الملف');

  // ---------- 10) 320px ----------
  await page.setViewportSize({ width: 320, height: 700 });
  await go('#/home', '.home-hero');
  await shot('30-home-320');
  await headerReport('320 الرئيسية');
  await overflowReport('320 الرئيسية');
  await go('#/lesson/ai-basics', '.lesson-step');
  await shot('31-lesson-320');
  await headerReport('320 الدرس');
  await overflowReport('320 الدرس');
  await go('#/chat', '.chat-composer');
  await shot('32-chat-320');
  await headerReport('320 الشات');
  await overflowReport('320 الشات');
  await go('#/mission', '.mission-panel, .reward-screen');
  await shot('33-mission-320');
  await headerReport('320 المهمة');
  await overflowReport('320 المهمة');
  await go('#/book', '.book-hero');
  await shot('33b-book-320');
  await headerReport('320 الكتاب');
  await overflowReport('320 الكتاب');

  // ---------- 11) 206px (عرض لوحة المتصفح في الهارنس) ----------
  await page.setViewportSize({ width: 206, height: 600 });
  await go('#/home', '.home-hero');
  await shot('34-home-206');
  const narrow = await headerReport('206 الرئيسية');
  await overflowReport('206 الرئيسية');
  await go('#/lesson/ai-basics', '.lesson-step');
  await shot('35-lesson-206');
  await headerReport('206 الدرس');
  await overflowReport('206 الدرس');
  await go('#/chat', '.chat-composer');
  await shot('36-chat-206');
  await headerReport('206 الشات');
  await overflowReport('206 الشات');
  await go('#/tools', '[data-form="tools-search"]');
  await shot('37-tools-206');
  await headerReport('206 الأدوات');
  await overflowReport('206 الأدوات');
  await go('#/glossary', '.glossary-list');
  await shot('38-glossary-206');
  await headerReport('206 القاموس');
  await overflowReport('206 القاموس');
  await go('#/profile', '.profile-hero');
  await shot('40-profile-206');
  await headerReport('206 الملف');
  await overflowReport('206 الملف');
  await go('#/book', '.book-hero');
  await shot('40b-book-206');
  await headerReport('206 الكتاب');
  await overflowReport('206 الكتاب');

  // أونبوردينج على أضيق عرض — من غير بيانات محفوظة.
  const freshContext = await browser.newContext({
    viewport: { width: 206, height: 600 },
    locale: 'ar-EG',
    timezoneId: 'Africa/Cairo',
    serviceWorkers: 'block',
    deviceScaleFactor: 2
  });
  const freshPage = await freshContext.newPage();
  freshPage.on('console', () => {});
  freshPage.on('pageerror', () => {});
  await freshPage.bringToFront();
  await freshPage.goto(`${BASE}#/onboarding`, { waitUntil: 'domcontentloaded' });
  await freshPage.waitForTimeout(1200);
  if (!(await freshPage.locator('.onboard--welcome').count())) {
    await freshPage.reload({ waitUntil: 'domcontentloaded' });
    await freshPage.waitForTimeout(1500);
  }
  await freshPage.waitForFunction(() => Boolean(document.querySelector('.onboard--welcome')), null, { timeout: 8000 });
  await freshPage.waitForTimeout(300);
  await freshPage.screenshot({ path: path.join(OUT, '41-onboarding-206.png') });
  const onboardingHeader = await freshPage.evaluate(() => {
    const get = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height, text: (el.textContent || '').trim().slice(0, 40) };
    };
    const overlaps = (a, b) => Boolean(a && b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1);
    const start = get('.app-header__side');
    const center = get('.app-header__center');
    const end = get('.app-header__side--end');
    return { start, center, end, startCenter: overlaps(start, center), centerEnd: overlaps(center, end) };
  });
  check('206 الأونبوردينج: الهيدر مش متداخل', !(onboardingHeader.startCenter || onboardingHeader.centerEnd), JSON.stringify(onboardingHeader));
  check('206 الأونبوردينج: مفيش تمرير أفقي', (await freshPage.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)));
  await freshContext.close();

  // ---------- 12) حفظ الحالة النهائية ----------
  await page.setViewportSize({ width: 390, height: 844 });
  const finalState = await page.evaluate(() => ({
    summary: window.artelligenceDemo.store.summary(),
    state: window.artelligenceDemo.store.state
  }));
  fs.writeFileSync(path.join(OUT, 'final-state.json'), JSON.stringify(finalState, null, 2));
  fs.writeFileSync(path.join(OUT, 'checks.json'), JSON.stringify({ checks, errors, narrow }, null, 2));

  const failed = checks.filter((item) => !item.pass);
  console.log(`\nنتيجة: ${checks.length - failed.length}/${checks.length} فحص ناجح.`);
  if (failed.length) {
    console.log('فشل:', failed.map((item) => item.name).join(' | '));
  }
  if (errors.length) {
    console.log('أخطاء الكونسول:', errors);
  }
  await browser.close();
  process.exit(failed.length || errors.length ? 1 : 0);
})().catch(async (error) => {
  console.error('E2E CRASH', error);
  process.exit(2);
});
