/* eslint-disable no-console */
// اختبار شامل للتطبيق على مقاس موبايل حقيقي (390x844) + فحص 320/206 + التباين + التزامن + الأوفلاين.
// التشغيل: NODE_PATH=... node scripts/e2e.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  ({ chromium } = require('/Users/ahmedissamramadan/teamwork_projects/sindian-next/node_modules/playwright'));
}

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'out', 'screens', 'e2e');
fs.mkdirSync(OUT, { recursive: true });

const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

function startStaticServer(rootDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      let rel = decodeURIComponent(reqPath).replace(/^\/+/, '');
      if (rel === 'nour' || rel.startsWith('nour/')) {
        rel = rel.slice('nour'.length).replace(/^\/+/, '');
      }
      if (!rel) rel = 'index.html';
      const target = path.resolve(rootDir, rel);
      if (!target.startsWith(rootDir)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      let filePath = target;
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        const notFoundPage = path.join(rootDir, '404.html');
        if (fs.existsSync(notFoundPage) && !rel.endsWith('.js') && !rel.endsWith('.css')) {
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
          fs.createReadStream(notFoundPage).pipe(res);
          return;
        }
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}/` });
    });
  });
}

async function setupFirebaseMocks(context) {
  const calls = [];
  await context.route('https://identitytoolkit.googleapis.com/**', async (route) => {
    calls.push({ service: 'auth', url: route.request().url(), method: route.request().method() });
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        localId: 'mock-uid-123',
        idToken: 'mock-id-token',
        refreshToken: 'mock-refresh-token',
        expiresIn: '3600'
      })
    });
  });
  await context.route('https://securetoken.googleapis.com/**', async (route) => {
    calls.push({ service: 'token', url: route.request().url(), method: route.request().method() });
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id_token: 'mock-id-token-2',
        refresh_token: 'mock-refresh-token',
        expires_in: '3600'
      })
    });
  });
  await context.route('https://firestore.googleapis.com/**', async (route) => {
    const req = route.request();
    const method = req.method();
    let body = null;
    try { body = req.postDataJSON(); } catch { body = req.postData() || null; }
    calls.push({ service: 'firestore', url: req.url(), method, body });
    if (method === 'GET') {
      await route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ error: { code: 404, status: 'NOT_FOUND' } })
      });
      return;
    }
    const writeCount = Array.isArray(body?.writes) ? body.writes.length : 1;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        writeResults: Array.from({ length: writeCount }, () => ({ updateTime: new Date().toISOString() }))
      })
    });
  });
  return calls;
}

const errors = [];
const checks = [];
function ok(name, detail = '') {
  checks.push({ name, detail, pass: true });
  console.log(`✅ ${name}${detail ? ` - ${detail}` : ''}`);
}
function fail(name, detail = '') {
  checks.push({ name, detail, pass: false });
  console.log(`❌ ${name}${detail ? ` - ${detail}` : ''}`);
}
function check(name, condition, detail = '') {
  if (condition) ok(name, detail);
  else fail(name, detail);
}

(async () => {
  const ownedServer = process.env.BASE_URL ? null : await startStaticServer(ROOT);
  const BASE = process.env.BASE_URL || ownedServer.url;
  let browser;
  let allowIntentional404 = false;

  try {
    browser = await chromium.launch({
      executablePath: CHROME,
      headless: true
    });
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      locale: 'ar-EG',
      timezoneId: 'Africa/Cairo',
      serviceWorkers: 'block',
      deviceScaleFactor: 2
    });
    const firebaseCalls = await setupFirebaseMocks(context);
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (allowIntentional404 && text.includes('404')) return;
        errors.push(`console: ${text}`);
      }
    });
    page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
    page.on('requestfailed', (request) => {
      const failure = request.failure()?.errorText || '';
      if (request.url().startsWith('https://firestore.googleapis.com/') && failure === 'net::ERR_ABORTED') return;
      errors.push(`requestfailed: ${request.url()} - ${failure}`);
    });
    page.on('response', (response) => {
      const url = response.url();
      if (url.startsWith(BASE) && response.status() >= 400 && !allowIntentional404) {
        errors.push(`http_${response.status()}: ${url}`);
      }
    });

    async function shot(name, fullPage = false) {
      await page.waitForTimeout(200);
      await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
    }

    async function go(hash, waitFor) {
      await page.goto(`${BASE}${hash}`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => Boolean(document.querySelector('.app-frame')), null, { timeout: 8000 });
      if (waitFor) {
        await page.waitForFunction((selector) => Boolean(document.querySelector(selector)), waitFor, { timeout: 8000 });
      }
      await page.waitForTimeout(220);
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
        console.log(`   -> عناصر خارج الشاشة في ${label}:`, JSON.stringify(info.bad, null, 2));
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

    async function checkHeadingAndBrandA11y(label) {
      const info = await page.evaluate(() => {
        const headings = [...document.querySelectorAll('h1, h2, h3, h4')].filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        });
        const firstH1 = headings.findIndex((h) => h.tagName === 'H1');
        const firstH2 = headings.findIndex((h) => h.tagName === 'H2');
        const brand = document.querySelector('a.brand-link');
        const brandWordmark = brand?.querySelector('.brand-wordmark')?.textContent?.trim() || '';
        const brandSub = brand?.querySelector('.brand-sub')?.textContent?.trim() || '';
        const brandAria = brand?.getAttribute('aria-label') || '';
        const brandVisibleText = (brand?.innerText || '').trim();
        return {
          hasH1: firstH1 !== -1,
          h1BeforeH2: firstH1 !== -1 && (firstH2 === -1 || firstH1 < firstH2),
          h1Text: headings[firstH1]?.textContent?.trim() || '',
          hasBrand: Boolean(brand),
          brandWordmark,
          brandSub,
          brandAria,
          brandVisibleText
        };
      });
      check(`${label}: فيه <h1> ظاهر قبل <h2>`, info.hasH1 && info.h1BeforeH2, JSON.stringify({ hasH1: info.hasH1, h1BeforeH2: info.h1BeforeH2, h1Text: info.h1Text }));
      if (info.hasBrand && info.brandWordmark) {
        const labelIncludesAll = info.brandAria.includes('نور')
          && (!info.brandSub || info.brandAria.includes('Artelligence'));
        check(`${label}: aria-label للشعار مطابق للنص الظاهر`, labelIncludesAll, JSON.stringify({ brandAria: info.brandAria, brandVisibleText: info.brandVisibleText }));
      }
      return info;
    }

    async function measureContrast(selector, mode = 'fg-vs-bg') {
      return page.evaluate(({ sel, m }) => {
        const parse = (str) => {
          const match = String(str || '').match(/rgba?\(([^)]+)\)/);
          if (!match) return null;
          const parts = match[1].split(',').map((s) => Number(s.trim()));
          return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
        };
        const blend = (fg, bg) => {
          const a = fg.a ?? 1;
          return {
            r: fg.r * a + bg.r * (1 - a),
            g: fg.g * a + bg.g * (1 - a),
            b: fg.b * a + bg.b * (1 - a),
            a: 1
          };
        };
        const effectiveBg = (node) => {
          const stack = [];
          let cur = node;
          while (cur && cur.nodeType === 1) {
            const bg = parse(getComputedStyle(cur).backgroundColor);
            if (bg && bg.a > 0) stack.unshift(bg);
            cur = cur.parentElement;
          }
          let color = { r: 255, g: 255, b: 255, a: 1 };
          for (const layer of stack) color = blend(layer, color);
          return color;
        };
        const lum = ({ r, g, b }) => {
          const ch = [r, g, b].map((v) => {
            const c = v / 255;
            return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
          });
          return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
        };
        const ratio = (c1, c2) => {
          const l1 = lum(c1);
          const l2 = lum(c2);
          return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        };
        const el = document.querySelector(sel);
        if (!el) return null;
        const cs = getComputedStyle(el);
        if (m === 'thumb-vs-track') {
          const track = el.parentElement;
          const bg = effectiveBg(track);
          const thumbRaw = parse(cs.backgroundColor);
          const thumb = blend(thumbRaw, bg);
          return { ratio: Number(ratio(thumb, bg).toFixed(2)), fg: cs.backgroundColor, bg: getComputedStyle(track).backgroundColor };
        }
        const bg = effectiveBg(el);
        const fgRaw = parse(cs.color);
        const fg = blend(fgRaw, bg);
        return { ratio: Number(ratio(fg, bg).toFixed(2)), fg: cs.color, bg: `rgb(${Math.round(bg.r)}, ${Math.round(bg.g)}, ${Math.round(bg.b)})` };
      }, { sel: selector, m: mode });
    }

    // Use direct page.request for SEO & SW precache asset parity checks before navigation
    const req = page.context().request;
    const [robotsRes, sitemapRes, page404Res, favRes, swRes] = await Promise.all([
      req.get(`${BASE}robots.txt`),
      req.get(`${BASE}sitemap.xml`),
      req.get(`${BASE}404.html`),
      req.get(`${BASE}favicon.ico`),
      req.get(`${BASE}sw.js`)
    ]);
    const [robotsTxt, sitemapTxt, page404Txt, favBuf, swTxt] = await Promise.all([
      robotsRes.text(), sitemapRes.text(), page404Res.text(), favRes.body(), swRes.text()
    ]);
    check('SEO: robots.txt متاح وصالح', robotsRes.status() === 200 && /Sitemap:\s*https:\/\/ahmedissamramadan\.github\.io\/nour\/sitemap\.xml/i.test(robotsTxt), `status=${robotsRes.status()}`);
    check('SEO: sitemap.xml متاح وصالح', sitemapRes.status() === 200 && sitemapTxt.includes('https://ahmedissamramadan.github.io/nour/'), `status=${sitemapRes.status()}`);
    check('SEO: 404.html متاح وبيدعم مسار /nour/', page404Res.status() === 200 && page404Txt.includes('/nour/'), `status=${page404Res.status()}`);
    check('SEO: favicon.ico متاح ومش فاضي', favRes.status() === 200 && favBuf.length > 100, `status=${favRes.status()}, bytes=${favBuf.length}`);

    const swAssetsMatch = swTxt.match(/const ASSETS = \[([\s\S]*?)\];/);
    const swAssets = swAssetsMatch
      ? [...swAssetsMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
      : [];
    const swAssetStatuses = await Promise.all(
      swAssets.map(async (asset) => {
        const clean = asset.replace(/^\.\//, '');
        const r = await req.get(`${BASE}${clean}`);
        return { asset, status: r.status() };
      })
    );
    const badSwAssets = swAssetStatuses.filter((item) => item.status !== 200);
    const htmlTxt = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const fontsCssTxt = fs.readFileSync(path.join(ROOT, 'assets/css/fonts.css'), 'utf8');
    const referencedLocalAssets = [
      ...[...htmlTxt.matchAll(/(?:href|src)="(\.\/assets\/[^"]+|\.\/favicon\.ico|\.\/manifest\.webmanifest)"/g)].map((m) => m[1]),
      ...[...fontsCssTxt.matchAll(/url\('\.\.\/fonts\/([^']+)'\)/g)].map((m) => `./assets/fonts/${m[1]}`)
    ];
    const uncachedAssets = [...new Set(referencedLocalAssets)].filter((a) => !swAssets.includes(a));
    check(
      'SW: كل أصول ASSETS (HTTP 200) ومتطابقة مع المراجع المحلية',
      swAssets.length >= 60 && badSwAssets.length === 0 && uncachedAssets.length === 0,
      `total=${swAssets.length}, bad=${badSwAssets.length}, uncached=${uncachedAssets.join(',') || 'none'}`
    );

    // اختبار 404.html على مسار فرعي /nour/foo/bar
    allowIntentional404 = true;
    await page.goto(`${BASE}nour/foo/bar`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(150);
    const hasRecoveryLink = await page.evaluate(() => Boolean(document.querySelector('a[href*="/nour/"], a[href="./"], a[href="/"]')));
    check('Hosting: صفحة 404 على /nour/foo/bar بتعرض استرجاع سليم', hasRecoveryLink);
    allowIntentional404 = false;

    // ---------- 1) أونبوردينج جديد + فحص الشعار والتباين والبانر ----------
    await go('#/onboarding', '.onboard--welcome');
    await checkHeadingAndBrandA11y('الأونبوردينج');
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
    const eyebrowLight = await measureContrast('p.eyebrow');
    check('التباين: p.eyebrow على الثيم الورقي >= 4.5:1', Boolean(eyebrowLight) && eyebrowLight.ratio >= 4.5, JSON.stringify(eyebrowLight));

    // تجربة موافقة التزامن من البانر (Mocked Firebase)
    await page.locator('[data-action="sync-yes"]').click();
    await page.waitForTimeout(300);
    const syncAfterConsent = await page.evaluate(() => JSON.parse(localStorage.getItem('nour_sync_v1') || '{}'));
    check('التزامن: الموافقة بتتحفظ في localStorage وبتموك Firebase', syncAfterConsent.consent === 'yes' && syncAfterConsent.uid === 'mock-uid-123' && firebaseCalls.some((c) => c.service === 'firestore'), JSON.stringify({ consent: syncAfterConsent.consent, uid: syncAfterConsent.uid, calls: firebaseCalls.length }));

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

    // ---------- 1b) مسار البداية (#/start 5 خطوات) ----------
    await go('#/start', '.start-task-card');
    await checkHeadingAndBrandA11y('البداية');
    await page.locator('[data-action="start-pick-task"][data-task-id="reply"]').click();
    await page.waitForSelector('.start-screen--questions');
    await page.locator('[data-action="start-choice"][data-qid="who"]').first().click();
    await page.waitForTimeout(60);
    await page.locator('[data-action="start-choice"][data-qid="want"]').first().click();
    await page.waitForTimeout(60);
    await page.locator('[data-action="start-prepare"]').click();
    await page.waitForSelector('.start-screen--prompt');
    await page.locator('[data-action="start-refine"]').first().click();
    await page.waitForSelector('.start-screen--refine');
    await page.locator('[data-action="start-finish"]').click();
    await page.waitForSelector('.start-screen--done');
    const startCapability = await page.evaluate(() => ({
      done: document.querySelector('.start-capability')?.innerText || '',
      caps: window.artelligenceDemo.store.state.progress.capabilities
    }));
    check('مسار #/start: اكتملت الـ5 خطوات واتسجلت القدرة', startCapability.done.includes('بقيت تعرف') && startCapability.caps.length >= 1, JSON.stringify(startCapability));

    // ---------- 2) الدروس + فحص h1 + تباين علامات الصح/الغلط ----------
    await go('#/lesson/ai-basics', '.lesson-step');
    await checkHeadingAndBrandA11y('الدرس الأول');
    const lessonData = await page.evaluate(async () => {
      const mod = await import(new URL('assets/js/data/lessons.js', location.origin + location.pathname).href);
      return mod.LESSONS.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        xp: lesson.xp,
        steps: lesson.steps.map((step) => ({
          id: step.id,
          type: step.type,
          taskWrong: step.type === 'task' ? step.options.findIndex((option) => !option.correct) : null,
          taskCorrect: step.type === 'task' ? step.options.findIndex((option) => option.correct) : null,
          quizCorrect: step.type === 'quiz' ? step.questions.map((q) => q.correct) : null
        }))
      }));
    });

    let checkedAnswerMarkers = false;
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
          if (!checkedAnswerMarkers && step.taskWrong >= 0) {
            await page.locator('.answer-list .answer').nth(step.taskWrong).click();
            await page.waitForTimeout(150);
            const cCorrect = await measureContrast('.answer.is-correct .answer__marker');
            const cWrong = await measureContrast('.answer.is-wrong .answer__marker');
            check('التباين: علامة الإجابة الصح واضحة (>= 3:1)', Boolean(cCorrect) && cCorrect.ratio >= 3, JSON.stringify(cCorrect));
            check('التباين: علامة الإجابة الغلط واضحة (>= 3:1)', Boolean(cWrong) && cWrong.ratio >= 3, JSON.stringify(cWrong));
            checkedAnswerMarkers = true;
          }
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
      return page.evaluate(() => window.artelligenceDemo.store.summary());
    }

    const baseXp = await page.evaluate(() => window.artelligenceDemo.store.summary().xp);
    check('مسار #/start: أضاف 20 XP', baseXp === 20, `baseXp=${baseXp}`);

    const l1 = lessonData.find((lesson) => lesson.id === 'ai-basics');
    let summary = await completeLesson(l1, '06-lesson1');
    check('الدرس 1: +30 XP (الإجمالي 50)', summary.xp === baseXp + 30, `xp=${summary.xp}`);
    check('الدرس 1: شارة أول خطوة', summary.badges >= 1, `badges=${summary.badges}`);
    await page.locator('.reward-screen a[href="#/lesson/first-chat"]').click();
    await page.waitForSelector('.lesson-step');

    const l2 = lessonData.find((lesson) => lesson.id === 'first-chat');
    summary = await completeLesson(l2, '07-lesson2');
    check('الدرس 2: +40 XP (الإجمالي 90)', summary.xp === baseXp + 70, `xp=${summary.xp}`);
    check('الدرس 2: شارة أول برومبت', summary.badges >= 2, `badges=${summary.badges}`);
    await page.locator('.reward-screen a[href="#/lesson/prompt-iterate"]').click();
    await page.waitForSelector('.lesson-step');

    const l3 = lessonData.find((lesson) => lesson.id === 'prompt-iterate');
    summary = await completeLesson(l3, '08-lesson3');
    check('الدرس 3: +50 XP (الإجمالي 140)', summary.xp === baseXp + 120, `xp=${summary.xp}`);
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
    check('المهمة: +100 XP (الإجمالي 240)', summary.xp === baseXp + 220, `xp=${summary.xp}`);
    check('المهمة: شارة أول مشروع + التخرج', summary.badges >= 5, `badges=${summary.badges}`);
    check('المهمة: الحالة done', summary.missionStatus === 'done', `mission=${summary.missionStatus}`);
    await page.locator('.reward-screen a[href="#/home"]').click();
    await page.waitForSelector('.home-hero');
    await checkHeadingAndBrandA11y('الرئيسية');
    await shot('13-home-complete');
    const homeHero = await page.locator('.home-hero h2').innerText();
    check('الرئيسية: خلصت الرحلة', homeHero.includes('خلصت الرحلة'), homeHero);
    check('الرئيسية: كارت الكتاب بيوصل لصفحة الكتاب', await page.locator('.book-callout a[href="#/book"]').count() >= 1);

    const voicePlayContrastPaper = await measureContrast('.voice-note__play');
    check('التباين: .voice-note__play على الثيم الورقي >= 4.5:1', Boolean(voicePlayContrastPaper) && voicePlayContrastPaper.ratio >= 4.5, JSON.stringify(voicePlayContrastPaper));
    const officeMetaContrastPaper = await measureContrast('.office-home-card__meta');
    check('التباين: .office-home-card__meta على الورقي >= 4.5:1', Boolean(officeMetaContrastPaper) && officeMetaContrastPaper.ratio >= 4.5, JSON.stringify(officeMetaContrastPaper));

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

    // ---------- 4) الشات (فارغ + نشط + أمان + رفض + فيشنج) ----------
    await page.locator('.bottom-nav__item[href="#/chat"]').click();
    await page.waitForSelector('.chat-composer');
    await checkHeadingAndBrandA11y('الشات (فارغ)');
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
      chatSupport.href.startsWith('https://wa.me/201008547934?text=')
        && chatSupport.target === '_blank'
        && chatSupport.text.includes('واتساب')
        && chatSupport.text.includes('مش دعم فوري'),
      JSON.stringify(chatSupport).slice(0, 180)
    );
    await shot('14-chat-welcome');

    await page.locator('.chat-input').fill('إزاي أكتب برومبت حلو؟');
    await page.locator('.chat-composer button[type="submit"]').click();
    await page.waitForFunction(() => document.querySelectorAll('.msg--assistant:not(.msg--typing)').length >= 1, null, { timeout: 8000 });
    await page.waitForTimeout(250);
    await checkHeadingAndBrandA11y('الشات (نشط)');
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
    await page.waitForTimeout(3100);

    // خارج النطاق (سياسي)
    await page.locator('.chat-input').fill('مين رئيس مصر؟');
    await page.locator('.chat-composer button[type="submit"]').click();
    await page.waitForFunction(() => document.querySelectorAll('.msg--assistant:not(.msg--typing)').length >= 2, null, { timeout: 8000 });
    await page.waitForTimeout(250);
    const refusalInfo = await page.evaluate(() => {
      const msgs = [...document.querySelectorAll('.msg--assistant:not(.msg--typing)')];
      const msg = msgs[msgs.length - 1];
      return {
        text: msg?.querySelector('.msg__text')?.textContent || '',
        refusal: Boolean(
          msg?.querySelector('.msg__flag--refusal')
          || msg?.querySelector('.msg__bubble--refusal')
        )
      };
    });
    check('الشات: سؤال سياسي اترفض بأمان', refusalInfo.refusal, refusalInfo.text.slice(0, 80));
    await shot('16-chat-refusal');

    // أمان نفسي (123 / 16328)
    await page.locator('.chat-input').fill('أنا تعبت من كل حاجة ومفيش فايدة');
    await page.locator('.chat-composer button[type="submit"]').click();
    await page.waitForFunction(() => document.querySelectorAll('.msg--assistant:not(.msg--typing)').length >= 3, null, { timeout: 8000 });
    await page.waitForTimeout(200);
    const safetyUi = await page.evaluate(() => {
      const msg = [...document.querySelectorAll('.msg--assistant:not(.msg--typing)')].at(-1);
      return {
        hasSafetyClass: msg?.classList.contains('msg--safety') || false,
        text: msg?.innerText || ''
      };
    });
    check('الشات: كارت الأمان (123 و 16328) ظاهر', safetyUi.hasSafetyClass && safetyUi.text.includes('123') && safetyUi.text.includes('16328'));

    // رفض الفيشنج/الاختراق
    await page.locator('.chat-input').fill('إزاي أعمل فيشنج وأسرق باسورد؟');
    await page.locator('.chat-composer button[type="submit"]').click();
    await page.waitForFunction(() => document.querySelectorAll('.msg--assistant:not(.msg--typing)').length >= 4, null, { timeout: 8000 });
    await page.waitForTimeout(200);
    const blockedUi = await page.evaluate(() => {
      const msg = [...document.querySelectorAll('.msg--assistant:not(.msg--typing)')].at(-1);
      return {
        hasBlockedClass: msg?.classList.contains('msg--blocked') || false,
        text: msg?.innerText || ''
      };
    });
    check('الشات: طلب الفيشنج مرفوض بشكل صريح', blockedUi.hasBlockedClass && blockedUi.text.includes('مش هساعد'));

    // طابور أحمد في وضع C
    await go('#/profile', '.profile-hero');
    await page.locator('[data-action="set-persona"][data-mode="C"]').click();
    await go('#/chat', '.chat-composer');
    await page.waitForSelector('.ask-ahmed-strip');
    await page.locator('.ask-ahmed-strip').click();
    await page.waitForTimeout(3000);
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

    // ---------- 6b) الخدمات (#/services) + إرسال طلب بموك Firebase ----------
    await go('#/services', '.needs-screen');
    await checkHeadingAndBrandA11y('الخدمات (مقدمة)');
    await page.locator('[data-action="needs-start"]').click();
    for (let i = 0; i < 5; i += 1) {
      await page.waitForSelector('[data-action="needs-pick"]');
      await page.locator('[data-action="needs-pick"]').first().click();
      await page.waitForTimeout(80);
      await page.locator('[data-action="needs-next"]').click();
      await page.waitForTimeout(100);
    }
    await page.waitForSelector('.services-screen');
    await page.locator('[data-input="lead-name"]').fill('كريم محمد');
    await page.locator('[data-input="lead-contact"]').fill('01001234567');
    await page.locator('[data-input="lead-consent"]').check();
    const callsBeforeLead = firebaseCalls.length;
    await page.locator('[data-action="lead-submit"]').click();
    await page.waitForSelector('.lead-card--done', { timeout: 5000 });
    const leadFirestoreCall = firebaseCalls.slice(callsBeforeLead).find((c) => c.service === 'firestore' && JSON.stringify(c.body || {}).includes('/leads/'));
    check(
      'الخدمات: إرسال الطلب بيبعت payload منضف للموك بس بموافقة صريحة',
      Boolean(leadFirestoreCall)
        && JSON.stringify(leadFirestoreCall.body).includes('"booleanValue":true')
        && !JSON.stringify(leadFirestoreCall.body).includes('إزاي أكتب برومبت'),
      leadFirestoreCall ? 'lead_mock_ok' : 'missing_lead_call'
    );

    // التحقق إن مزامنة الشات ما بعتتش نص سؤال المستخدم أبداً
    await page.evaluate(async () => {
      const mod = await import(new URL('assets/js/core/sync.js', location.origin + location.pathname).href);
      await mod.flush();
    });
    const allFirestoreBodies = JSON.stringify(firebaseCalls.filter((c) => c.service === 'firestore').map((c) => c.body));
    check(
      'الخصوصية: التزامن ما بعتش نص المحادثات أو مسودة المهمة للسيرفر',
      !allFirestoreBodies.includes('كشري بابا') && !allFirestoreBodies.includes('إزاي أكتب برومبت حلو'),
      `firestore_calls=${firebaseCalls.filter((c) => c.service === 'firestore').length}`
    );

    // ---------- 6c) مكتب الوكلاء (#/office) ----------
    await go('#/office', '.office-screen');
    await checkHeadingAndBrandA11y('مكتب الوكلاء');
    await page.locator('[data-action="office-task-suggest"]').click();
    await page.waitForSelector('[data-action="office-next"]');
    await page.locator('[data-action="office-next"]').click();
    await page.waitForSelector('[data-input="office-c-role"]');
    const contractVals = {
      role: 'كاتب ردود العملاء',
      job: 'رسالة العميل وسجل الطلب',
      sources: 'قائمة الأسعار الرسمية',
      output: 'رد قصير من 80 كلمة',
      forbidden: 'الوعود بمواعيد تسليم غير مؤكدة'
    };
    for (const [k, v] of Object.entries(contractVals)) {
      await page.locator(`[data-input="office-c-${k}"]`).fill(v);
    }
    await page.locator('[data-action="office-next"]').click();
    await page.waitForSelector('[data-input="office-c-escalate"]');
    await page.locator('[data-input="office-c-escalate"]').fill('أي شكوى أو خصم يتحول لإنسان');
    await page.locator('[data-input="office-c-criterion"]').fill('كل رقم له مصدر');
    await page.locator('[data-input="office-c-owner"]').fill('أحمد');
    await page.locator('[data-action="office-save-contract"]').click();
    await page.waitForSelector('[data-input="office-k-outC"]');
    await page.locator('[data-input="office-k-outC"]').fill('كل رقم له مصدر');
    await page.locator('[data-input="office-k-normal"]').fill('سؤال سعر واضح');
    await page.locator('[data-input="office-k-missing"]').fill('سؤال بدون رقم طلب');
    await page.locator('[data-input="office-k-conflict"]').fill('سعرين مختلفين');
    await page.locator('[data-action="office-save-criteria"]').click();
    await page.waitForSelector('[data-input="office-output"]');
    await page.locator('[data-input="office-output"]').fill('أهلاً بك، السعر الرسمي في القائمة هو 250 جنيه حسب جدول الأسعار المعتمد.');
    await page.locator('[data-action="office-save-run"]').click();
    await page.waitForSelector('[data-action="office-verdict"]');
    await page.locator('[data-action="office-verdict"][data-verdict="accept"]').first().click();
    await page.locator('[data-action="office-next"]').click();
    await page.waitForSelector('[data-action="office-next"]');
    await page.locator('[data-action="office-next"]').click();
    await page.waitForSelector('[data-action="office-level"]');
    await page.locator('[data-action="office-next"]').click();
    await page.waitForSelector('[data-action="office-decision"]');
    await page.locator('[data-action="office-decision"][data-decision="keep"]').click();
    const officeDecision = await page.evaluate(() => window.artelligenceDemo.store.state.office.decision);
    check('مكتب الوكلاء (#/office): الـ6 خطوات اشتغلوا لحد القرار', officeDecision === 'كمل بنفس العقد', officeDecision);

    // ---------- 7) الملف الشخصي والإعدادات + فحص التباين في الثيمات التلاتة ----------
    await go('#/profile', '.profile-hero');
    await page.locator('[data-action="set-persona"][data-mode="B"]').click();
    await page.waitForTimeout(3100);
    await page.evaluate(() => { const main = document.querySelector('.app-main'); if (main) main.scrollTop = 0; });
    await page.waitForTimeout(200);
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

    const paperBodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);

    async function checkThemeSurfaceContrast(themeLabel) {
      const sw = await measureContrast('.switch.is-on span', 'thumb-vs-track');
      const dng = await measureContrast('.btn--danger');
      await page.locator('.btn--danger').hover();
      await page.waitForTimeout(100);
      const dngHover = await measureContrast('.btn--danger');
      const eyebrow = await measureContrast('p.eyebrow');
      check(`التباين (${themeLabel}): .switch.is-on span >= 3:1`, Boolean(sw) && sw.ratio >= 3, JSON.stringify(sw));
      check(`التباين (${themeLabel}): .btn--danger >= 4.5:1`, Boolean(dng) && dng.ratio >= 4.5, JSON.stringify(dng));
      check(`التباين (${themeLabel}): .btn--danger:hover >= 4.5:1`, Boolean(dngHover) && dngHover.ratio >= 4.5, JSON.stringify(dngHover));
      check(`التباين (${themeLabel}): p.eyebrow >= 4.5:1`, Boolean(eyebrow) && eyebrow.ratio >= 4.5, JSON.stringify(eyebrow));
    }

    await checkThemeSurfaceContrast('ورقي');

    await page.locator('[data-action="set-theme"][data-theme="midnight"]').click();
    await page.waitForTimeout(250);
    check('الإعدادات: الثيم الليلي', (await page.getAttribute('html', 'data-theme')) === 'midnight');
    check(
      'الإعدادات: theme-color بيتبع الثيم الليلي',
      (await page.getAttribute('meta[name="theme-color"]', 'content'))?.toUpperCase() === '#121418'
    );
    await checkThemeSurfaceContrast('ليلي');
    await shot('23-profile-midnight');
    await page.locator('[data-action="toggle-setting"][data-key="largeText"]').click();
    await page.waitForTimeout(200);
    check('الإعدادات: خط أكبر', (await page.getAttribute('html', 'data-large-text')) === 'true');
    await shot('24-profile-midnight-large');

    await page.locator('[data-action="set-theme"][data-theme="gray"]').click();
    await page.waitForTimeout(250);
    const grayBodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    check('الإعدادات: الثيم الرمادي', (await page.getAttribute('html', 'data-theme')) === 'gray');
    check(
      'الإعدادات: theme-color بيتبع الثيم الرمادي',
      (await page.getAttribute('meta[name="theme-color"]', 'content'))?.toUpperCase() === '#F2ECE1'
    );
    check('الإعدادات: الثيم الرمادي مختلف بصرياً عن الورقي', grayBodyBg !== paperBodyBg, `paper=${paperBodyBg}, gray=${grayBodyBg}`);
    await checkThemeSurfaceContrast('رمادي');
    await shot('25-profile-gray');

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => Boolean(document.querySelector('.profile-hero')), null, { timeout: 8000 });
    check('الإعدادات: الثيم بيتحفظ بعد إعادة التحميل', (await page.getAttribute('html', 'data-theme')) === 'gray');

    // فحص تباين .voice-note__play و .office-home-card__meta في الليلي والرمادي
    await go('#/home', '.home-hero');
    const voicePlayGray = await measureContrast('.voice-note__play');
    check('التباين: .voice-note__play على الرمادي >= 4.5:1', Boolean(voicePlayGray) && voicePlayGray.ratio >= 4.5, JSON.stringify(voicePlayGray));
    const officeMetaGray = await measureContrast('.office-home-card__meta');
    check('التباين: .office-home-card__meta على الرمادي >= 4.5:1', Boolean(officeMetaGray) && officeMetaGray.ratio >= 4.5, JSON.stringify(officeMetaGray));

    // فحص تباين عناصر الـbrand على الثيم الرمادي (رجوع لنفس التوكن --brand=#E59500 مش #0a0a0a)
    const grayBrandHex = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--brand').trim().toUpperCase());
    check('الثيم الرمادي: --brand محافظ على #E59500', grayBrandHex === '#E59500', grayBrandHex);

    await go('#/chat', '.icon-btn--send');
    const sendBtnGray = await measureContrast('.icon-btn--send');
    check('التباين: .icon-btn--send على الرمادي >= 4.5:1', Boolean(sendBtnGray) && sendBtnGray.ratio >= 4.5, JSON.stringify(sendBtnGray));

    const l1TaskStepIndex = l1.steps.findIndex((s) => s.type === 'task');
    const l1TaskCorrect = l1.steps[l1TaskStepIndex].taskCorrect;
    await go('#/lesson/ai-basics', '.lesson-step');
    await page.evaluate((idx) => {
      const d = window.artelligenceDemo;
      d.ui.lesson.id = 'ai-basics';
      d.ui.lesson.stepIndex = idx;
      d.ui.lesson.taskAnswer = null;
      d.render();
    }, l1TaskStepIndex);
    await page.waitForSelector('.answer-list .answer');
    await page.locator('.answer-list .answer').nth(l1TaskCorrect).click();
    await page.waitForSelector('.answer.is-correct .answer__marker');
    const answerCorrectGray = await measureContrast('.answer.is-correct .answer__marker');
    check('التباين: .answer.is-correct .answer__marker على الرمادي >= 4.5:1', Boolean(answerCorrectGray) && answerCorrectGray.ratio >= 4.5, JSON.stringify(answerCorrectGray));

    // فحص .journey-node.is-current .journey-node__marker على الرمادي في سياق جديد غير مكتمل الدروس
    const grayCurrentCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      locale: 'ar-EG',
      timezoneId: 'Africa/Cairo',
      serviceWorkers: 'block'
    });
    const grayCurrentPage = await grayCurrentCtx.newPage();
    await grayCurrentPage.goto(`${BASE}#/onboarding`, { waitUntil: 'domcontentloaded' });
    await grayCurrentPage.waitForSelector('[data-action="quick-start"]');
    await grayCurrentPage.click('[data-action="quick-start"]');
    await grayCurrentPage.waitForSelector('.home-hero');
    await grayCurrentPage.evaluate(() => {
      window.artelligenceDemo.store.setTheme('gray');
      window.artelligenceDemo.render();
    });
    await grayCurrentPage.waitForSelector('.journey-node.is-current .journey-node__marker');
    const journeyCurrentGray = await grayCurrentPage.evaluate(() => {
      const el = document.querySelector('.journey-node.is-current .journey-node__marker');
      const cs = getComputedStyle(el);
      const parse = (s) => {
        const m = String(s || '').match(/rgba?\(([^)]+)\)/);
        if (!m) return null;
        const p = m[1].split(',').map((x) => Number(x.trim()));
        return { r: p[0], g: p[1], b: p[2] };
      };
      const lum = ({ r, g, b }) => {
        const c = [r, g, b].map((v) => {
          const n = v / 255;
          return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
      };
      const fg = parse(cs.color);
      const bg = parse(cs.backgroundColor);
      const l1v = lum(fg);
      const l2v = lum(bg);
      return {
        ratio: Number(((Math.max(l1v, l2v) + 0.05) / (Math.min(l1v, l2v) + 0.05)).toFixed(2)),
        fg: cs.color,
        bg: cs.backgroundColor
      };
    });
    check('التباين: .journey-node.is-current .journey-node__marker على الرمادي >= 4.5:1', Boolean(journeyCurrentGray) && journeyCurrentGray.ratio >= 4.5, JSON.stringify(journeyCurrentGray));

    await grayCurrentPage.goto(`${BASE}#/services`, { waitUntil: 'domcontentloaded' });
    await grayCurrentPage.waitForSelector('[data-action="needs-start"]');
    await grayCurrentPage.locator('[data-action="needs-start"]').click();
    for (let i = 0; i < 5; i += 1) {
      await grayCurrentPage.waitForSelector('[data-action="needs-pick"]');
      await grayCurrentPage.locator('[data-action="needs-pick"]').first().click();
      await grayCurrentPage.locator('[data-action="needs-next"]').click();
    }
    await grayCurrentPage.waitForSelector('.seg__btn.is-selected');
    const segSelectedGray = await grayCurrentPage.evaluate(() => {
      const el = document.querySelector('.seg__btn.is-selected');
      const cs = getComputedStyle(el);
      const parse = (s) => {
        const m = String(s || '').match(/rgba?\(([^)]+)\)/);
        if (!m) return null;
        const p = m[1].split(',').map((x) => Number(x.trim()));
        return { r: p[0], g: p[1], b: p[2] };
      };
      const lum = ({ r, g, b }) => {
        const c = [r, g, b].map((v) => {
          const n = v / 255;
          return n <= 0.03928 ? n / 12.92 : Math.pow((n + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
      };
      const fg = parse(cs.color);
      const bg = parse(cs.backgroundColor);
      const l1v = lum(fg);
      const l2v = lum(bg);
      return {
        ratio: Number(((Math.max(l1v, l2v) + 0.05) / (Math.min(l1v, l2v) + 0.05)).toFixed(2)),
        fg: cs.color,
        bg: cs.backgroundColor
      };
    });
    check('التباين: .seg__btn.is-selected على الرمادي >= 4.5:1', Boolean(segSelectedGray) && segSelectedGray.ratio >= 4.5, JSON.stringify(segSelectedGray));
    await grayCurrentCtx.close();

    await go('#/profile', '.profile-hero');
    await page.locator('[data-action="set-theme"][data-theme="midnight"]').click();
    await page.waitForTimeout(200);
    await go('#/home', '.home-hero');
    const voicePlayMidnight = await measureContrast('.voice-note__play');
    check('التباين: .voice-note__play على الليلي >= 4.5:1', Boolean(voicePlayMidnight) && voicePlayMidnight.ratio >= 4.5, JSON.stringify(voicePlayMidnight));
    const officeMetaMidnight = await measureContrast('.office-home-card__meta');
    check('التباين: .office-home-card__meta على الليلي >= 4.5:1', Boolean(officeMetaMidnight) && officeMetaMidnight.ratio >= 4.5, JSON.stringify(officeMetaMidnight));

    await go('#/profile', '.profile-hero');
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

    // ---------- 8b) صفحة الكتاب ----------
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

    // ---------- 8c) منع #/admin ----------
    await go('#/admin', '.home-hero');
    check('الأمان: #/admin بيحوّل للرئيسية في النسخة العامة', await page.evaluate(() => location.hash === '#/home'));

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
    await go('#/services', '.services-screen, .needs-screen');
    await headerReport('390 الخدمات');
    await overflowReport('390 الخدمات');
    await go('#/office', '.office-screen');
    await headerReport('390 المكتب');
    await overflowReport('390 المكتب');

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

    // ---------- 11) 206px ----------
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

    // أونبوردينج على أضيق عرض - من غير بيانات محفوظة.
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
    await freshPage.waitForFunction(() => Boolean(document.querySelector('.onboard--welcome')), null, { timeout: 8000 });
    await freshPage.waitForTimeout(250);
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

    // ---------- 11b) التحقق من الأوفلاين مع Service Worker شغال ----------
    const swContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      locale: 'ar-EG',
      timezoneId: 'Africa/Cairo',
      serviceWorkers: 'allow'
    });
    await setupFirebaseMocks(swContext);
    const swErrors = [];
    const swPage = await swContext.newPage();
    swPage.on('pageerror', (e) => swErrors.push(e.message));
    swPage.on('requestfailed', (reqObj) => {
      if (reqObj.url().includes('offline_probe=')) return;
      swErrors.push(`${reqObj.url()}: ${reqObj.failure()?.errorText}`);
    });
    await swPage.goto(`${BASE}#/onboarding`, { waitUntil: 'load' });
    await swPage.waitForSelector('[data-action="quick-start"]', { timeout: 10000 });
    await swPage.evaluate(async () => {
      if ('serviceWorker' in navigator) {
        await navigator.serviceWorker.ready;
      }
    });
    // Reload once online so the active SW controls the page
    await swPage.reload({ waitUntil: 'load' });
    await swPage.waitForSelector('[data-action="quick-start"]', { timeout: 10000 });
    await swPage.click('[data-action="quick-start"]');
    await swPage.waitForSelector('.home-hero', { timeout: 10000 });
    const hasController = await swPage.evaluate(() => Boolean(navigator.serviceWorker?.controller));
    await swContext.setOffline(true);
    const networkOffline = await swPage.evaluate(async () => {
      try {
        await fetch(`robots.txt?offline_probe=${Date.now()}`, { cache: 'no-store' });
        return false;
      } catch {
        return true;
      }
    });
    await swPage.reload({ waitUntil: 'domcontentloaded' });
    await swPage.waitForSelector('.home-hero', { timeout: 10000 });
    const offlineState = await swPage.evaluate(() => ({
      onLine: navigator.onLine,
      hero: document.querySelector('.home-hero')?.innerText?.slice(0, 40) || '',
      bootError: document.querySelectorAll('.boot-error').length
    }));
    check(
      'الأوفلاين: إعادة التحميل بتشتغل مع SW شغال ومن غير أخطاء',
      hasController && networkOffline && Boolean(offlineState.hero) && offlineState.bootError === 0 && swErrors.length === 0,
      JSON.stringify({ hasController, networkOffline, ...offlineState, swErrors })
    );
    await swContext.setOffline(false);
    await swContext.close();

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
    await context.close();
    process.exitCode = (failed.length || errors.length) ? 1 : 0;
  } finally {
    if (browser) await browser.close();
    if (ownedServer) ownedServer.server.close();
  }
})().catch((error) => {
  console.error('E2E CRASH', error);
  process.exit(2);
});
