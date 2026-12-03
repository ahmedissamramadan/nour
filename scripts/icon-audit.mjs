#!/usr/bin/env node
// Artelligence — فحص ثابت لحزمة الأيقونات قبل التصدير.
// التشغيل: npm run audit:icons

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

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

const packPath = path.join(root, 'assets/js/ui/artelligence-icons.js');
const { ICON_PACK, ICON_PACK_META, ICON_NAMES } = await import(pathToFileURL(packPath).href);
const icons = Object.entries(ICON_PACK);

check(
  'الحزمة موجودة ومصدّرة',
  Boolean(ICON_PACK && ICON_PACK_META && ICON_NAMES?.length),
  `${icons.length} أيقونة`
);

check(
  'عدد الأيقونات يغطي الواجهة',
  icons.length >= 40,
  `${icons.length} أيقونة`
);

const allowedTags = new Set(['path', 'circle']);
const unsafeHits = [];
const malformedHits = [];
const colorHits = [];
const filledWithoutCurrentColor = [];
let filledDots = 0;

for (const [name, svg] of icons) {
  if (typeof svg !== 'string' || !svg.trim()) {
    malformedHits.push(`${name}: empty`);
    continue;
  }

  if (/<(script|image|use|foreignObject)\b/i.test(svg)
    || /\b(href|src|style|on\w+)=/i.test(svg)
    || /url\s*\(/i.test(svg)) {
    unsafeHits.push(name);
  }

  if (/#[0-9a-f]{3,8}\b|rgba?\s*\(/i.test(svg)) {
    colorHits.push(name);
  }

  const tags = [...svg.matchAll(/<([a-z][a-z0-9-]*)\b/gi)].map((match) => match[1].toLowerCase());
  if (!tags.length || tags.some((tag) => !allowedTags.has(tag))) {
    malformedHits.push(`${name}: tags=${[...new Set(tags)].join(',') || 'none'}`);
  }

  const paths = [...svg.matchAll(/<path\b[^>]*>/gi)].map((match) => match[0]);
  const circles = [...svg.matchAll(/<circle\b[^>]*>/gi)].map((match) => match[0]);
  if (paths.some((pathTag) => !/\bd="[^"]+"/i.test(pathTag))) {
    malformedHits.push(`${name}: path بدون d`);
  }
  if (circles.some((circleTag) => !/\bcx="[^"]+"/i.test(circleTag) || !/\bcy="[^"]+"/i.test(circleTag) || !/\br="[^"]+"/i.test(circleTag))) {
    malformedHits.push(`${name}: circle ناقص`);
  }

  for (const circleTag of circles) {
    if (/\bfill="currentColor"/i.test(circleTag)) {
      filledDots += 1;
      if (!/\bstroke="none"/i.test(circleTag)) filledWithoutCurrentColor.push(name);
    }
  }

  const fills = [...svg.matchAll(/\bfill="([^"]+)"/gi)].map((match) => match[1]);
  if (fills.some((fill) => fill !== 'currentColor' && fill !== 'none')) {
    filledWithoutCurrentColor.push(name);
  }
}

check('كل الأيقونات SVG آمنة', unsafeHits.length === 0, unsafeHits.slice(0, 6).join(' | '));
check('كل الأيقونات ليها مسارات صحيحة', malformedHits.length === 0, malformedHits.slice(0, 6).join(' | '));
check('مفيش ألوان ثابتة جوه الأيقونات', colorHits.length === 0, colorHits.slice(0, 6).join(' | '));
check(
  'إعدادات الرسم موحّدة',
  ICON_PACK_META.viewBox === '0 0 24 24'
    && ICON_PACK_META.strokeWidth === 1.7
    && ICON_PACK_META.strokeLinecap === 'square'
    && ICON_PACK_META.strokeLinejoin === 'round',
  JSON.stringify(ICON_PACK_META)
);
check(
  'النقاط الصلبة بتستخدم currentColor',
  filledDots >= 10 && filledWithoutCurrentColor.length === 0,
  `dots=${filledDots}${filledWithoutCurrentColor.length ? ` · ${[...new Set(filledWithoutCurrentColor)].slice(0, 5).join(',')}` : ''}`
);

const normalized = new Map();
const duplicateHits = [];
for (const [name, svg] of icons) {
  const key = svg.replace(/\s+/g, ' ').trim();
  if (normalized.has(key)) duplicateHits.push(`${normalized.get(key)} = ${name}`);
  else normalized.set(key, name);
}
check('مفيش أيقونات مكررة بالكامل', duplicateHits.length === 0, duplicateHits.slice(0, 6).join(' | '));

const used = new Set();
for (const file of walk(path.join(root, 'assets/js'), ['.js'])) {
  const text = fs.readFileSync(file, 'utf8');
  for (const match of text.matchAll(/icon\(\s*['"]([^'"]+)['"]/g)) used.add(match[1]);
  for (const match of text.matchAll(/icon:\s*['"]([^'"]+)['"]/g)) used.add(match[1]);
}
const missing = [...used].filter((name) => !ICON_PACK[name]).sort();
check('كل أسماء الأيقونات المستخدمة موجودة', missing.length === 0, missing.join(' | '));

const components = read('assets/js/ui/components.js');
check(
  'المكوّن بيستخدم الحزمة',
  components.includes("from './artelligence-icons.js'")
    && components.includes('ICON_PACK[name]')
    && components.includes('data-pack="artelligence"')
    && components.includes('ICON_PACK_META.viewBox'),
  'components.js'
);

const sw = read('sw.js');
check(
  'الـservice worker بيخزّن الحزمة',
  sw.includes("./assets/js/ui/artelligence-icons.js"),
  'sw.js'
);

const passed = checks.filter((item) => item.ok).length;
console.log('Artelligence — فحص حزمة الأيقونات');
console.log('==================================');
for (const item of checks) {
  console.log(`${item.ok ? '✅' : '❌'} ${item.name}${item.detail ? ` — ${item.detail}` : ''}`);
}
console.log('----------------------------------');
console.log(`${passed}/${checks.length} ناجح`);
if (failures.length) process.exitCode = 1;
