#!/usr/bin/env node
// Artelligence - فحص ثابت لهوية العلامة والـassets قبل التصدير.
// التشغيل: npm run audit:brand

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checks = [];
const failures = [];

function check(name, ok, detail = '') {
  checks.push({ name, ok: Boolean(ok), detail });
  if (!ok) failures.push({ name, detail });
}

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function exists(rel) {
  return fs.existsSync(path.join(root, rel));
}

function walk(dir, extensions) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, extensions));
    else if (extensions.includes(path.extname(entry.name))) out.push(full);
  }
  return out;
}

const legacyColors = [
  '#0b1714', '#fffdf8', '#f7f2e6', '#f4efe4', '#f8f4e8',
  '#0d4f43', '#083b32', '#072f28', '#14201d', '#1e6049', '#7b4c1f',
  '#0c4037', '#082e27', '#06241f', '#0a1512', '#f4d58f', '#fff3cf',
  '#fafafa'
];
const legacyRgba = [
  'rgba(201, 111, 74', 'rgba(15, 92, 77', 'rgba(214, 168, 79',
  'rgba(122, 199, 176', 'rgba(247, 242, 230', 'rgba(196, 154, 67',
  'rgba(244,239,228', 'rgba(7, 18, 15', 'rgba(227, 189, 114',
  'rgba(20, 32, 29', 'rgba(255, 253, 248', 'rgba(9, 60, 51'
];

const uiFiles = [
  ...walk(path.join(root, 'assets/css'), ['.css']),
  ...walk(path.join(root, 'assets/js'), ['.js']),
  path.join(root, 'index.html')
];
const uiText = uiFiles.map((file) => ({ file, text: fs.readFileSync(file, 'utf8') }));

const legacyColorHits = [];
const legacyRgbaHits = [];
for (const { file, text } of uiText) {
  const rel = path.relative(root, file);
  const lower = text.toLowerCase();
  for (const color of legacyColors) {
    if (lower.includes(color)) legacyColorHits.push(`${rel}: ${color}`);
  }
  for (const rgba of legacyRgba) {
    if (text.includes(rgba)) legacyRgbaHits.push(`${rel}: ${rgba}`);
  }
}
check('مفيش ألوان قديمة (warm/teal/terracotta)', legacyColorHits.length === 0, legacyColorHits.slice(0, 6).join(' | '));
check('مفيش rgba قديمة', legacyRgbaHits.length === 0, legacyRgbaHits.slice(0, 6).join(' | '));

const emojiHits = [];
for (const { file, text } of uiText) {
  const hits = text.match(/[\u{1F000}-\u{1FAFF}]/gu) || [];
  if (hits.length) emojiHits.push(`${path.relative(root, file)}: ${[...new Set(hits)].join('')}`);
}
check('مفيش إيموجي في الواجهة أو JS', emojiHits.length === 0, emojiHits.slice(0, 6).join(' | '));

const cssAndHtmlText = [
  ...uiFiles
    .filter((file) => file.endsWith('.css') || file.endsWith('.html'))
    .map((file) => fs.readFileSync(file, 'utf8'))
].join('\n');
check(
  'مفيش خطوط خارجية أو Google Fonts',
  !/fonts\.googleapis|fonts\.gstatic|@import\s+url\(/i.test(cssAndHtmlText)
);

const manifest = JSON.parse(read('manifest.webmanifest'));
check('manifest: theme_color = #e59500', manifest.theme_color?.toLowerCase() === '#e59500', manifest.theme_color);
check('manifest: background_color = #faf7f2', manifest.background_color?.toLowerCase() === '#faf7f2', manifest.background_color);
check('manifest: lang = ar و dir = rtl', manifest.lang === 'ar' && manifest.dir === 'rtl', `${manifest.lang}/${manifest.dir}`);

const pkg = JSON.parse(read('package.json'));
const sw = read('sw.js');
const cacheMatch = sw.match(/const CACHE = 'nour-v(\d+\.\d+\.\d+)';/);
check(
  'service worker: cache بإصدار متطابق مع package.json',
  Boolean(cacheMatch) && cacheMatch[1] === pkg.version,
  `package=${pkg.version}, sw=${cacheMatch ? `nour-v${cacheMatch[1]}` : 'missing'}`
);

const expectedHashes = {
  'artelligence-mark-black.svg': 'e395b0422082472db40051415f4801bca7c1ed7fdd6a369190813e57e5c8d5f3',
  'artelligence-mark-white.svg': 'de2b116dc80db9b55a87ab55d83acc61293f1bc95ef7a7ee538aa6b19f33add0',
  'artelligence-mark-outline.svg': '200e25c01f5b6a801f8526d9d8467e673498b68c42612baf180e6fefa2b88745',
  'artelligence-mark-safearea.svg': '0bb0a29725aa79866c0faab8c66f2246275b1f5fbd5e30578ece2c96aa3f839b',
  'artelligence-badge-black.svg': '44231a2795654efbf61934ddcd4e9dff76bbdb1423db1241fb94e3420cf1cf7a',
  'artelligence-badge-white.svg': '68a983a58e7581771fab53f974849302087bcaf766aec4c8ff1716127bbb285e',
  'artelligence-cad-grid.svg': '4778ef4bc27d048e305b8ca36e2d10d61409c801d970de76f90b3397173a2480'
};
const hashFailures = [];
for (const [name, expected] of Object.entries(expectedHashes)) {
  const rel = `assets/brand/${name}`;
  if (!exists(rel)) {
    hashFailures.push(`${name}: missing`);
    continue;
  }
  const actual = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, rel))).digest('hex');
  if (actual !== expected) hashFailures.push(`${name}: ${actual}`);
}
check('شعارات SSOT v1.0 مطابقة للهاشات', hashFailures.length === 0, hashFailures.join(' | '));

const fonts = [
  'IBMPlexSansArabic-400-arabic.woff2',
  'IBMPlexSansArabic-500-arabic.woff2',
  'IBMPlexSansArabic-600-arabic.woff2',
  'IBMPlexSansArabic-700-arabic.woff2',
  'NotoKufiArabic-Variable-arabic.woff2',
  'NotoNaskhArabic-Variable-arabic.woff2',
  'Inter-Variable-latin.woff2',
  'PlusJakartaSans-Variable-latin.woff2',
  'DejaVuSansMono-latin.woff2'
];
const missingFonts = fonts.filter((font) => !exists(`assets/fonts/${font}`));
check('الخطوط المحلية (9 ملفات) موجودة', missingFonts.length === 0, missingFonts.join(' | '));

const swMissingAssets = [
  ...fonts.map((font) => `./assets/fonts/${font}`),
  './favicon.ico'
].filter((asset) => !sw.includes(asset));
check('الخطوط (9) و favicon.ico متسجلين في sw.js', swMissingAssets.length === 0, swMissingAssets.join(' | '));
check('favicon.ico موجود على القرص', exists('favicon.ico'));

const passed = checks.filter((item) => item.ok).length;
console.log('Artelligence - فحص الهوية');
console.log('========================');
for (const item of checks) {
  console.log(`${item.ok ? '✅' : '❌'} ${item.name}${item.detail ? ` - ${item.detail}` : ''}`);
}
console.log(`\nالنتيجة: ${passed}/${checks.length} فحص ناجح.`);
if (failures.length) process.exitCode = 1;
