// حزمة أيقونات Artelligence v1.0 + طقم نور (light, route, cloud, cloudOff)
// 24×24، خط 1.7، أطراف مربعة، هندسة مشطوفة، ونقاط صلبة كتوقيع بصري.
// الأيقونات خطية وبتاخد لونها من currentColor؛ مفيش ألوان ثابتة أو روابط خارجية.

export const ICON_PACK_META = Object.freeze({
  version: '1.1.0',
  viewBox: '0 0 24 24',
  strokeWidth: 1.7,
  strokeLinecap: 'square',
  strokeLinejoin: 'round'
});

export const ICON_PACK = Object.freeze({
  home: '<path d="M3 11 12 3l9 8"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-6h5v6"/><circle cx="13.2" cy="17" r=".9" fill="currentColor" stroke="none"/>',
  chat: '<path d="M4 3h13l4 4v11H9l-5 4V3Z"/><circle cx="8.5" cy="11" r="1.1" fill="currentColor" stroke="none"/><circle cx="12" cy="11" r="1.1" fill="currentColor" stroke="none"/><circle cx="15.5" cy="11" r="1.1" fill="currentColor" stroke="none"/>',
  tools: '<path d="M3 10h18l-1.5 10H4.5L3 10Z"/><path d="M9 10V6h6v4"/><path d="M8 14h8"/><circle cx="12" cy="17" r="1" fill="currentColor" stroke="none"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M4 21v-2.4c0-2.8 2.2-5.1 5.1-5.1h5.8c2.9 0 5.1 2.3 5.1 5.1V21"/>',
  flame: '<path d="M12 3 14 7.5c2 1.5 3.5 3 3.5 5.5A5.5 5.5 0 0 1 12 19a5.5 5.5 0 0 1-5.5-6c0-2.5 1.5-4 3.5-5.5L12 3Z"/><path d="M12 10c0 2-1 3-1 4.5a1 1 0 0 0 2 0c0-1.5-1-2.5-1-4.5Z"/>',
  star: '<path d="m12 3 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.3l6-.8L12 3Z"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/>',
  arrowRight: '<path d="M4 12h15"/><path d="m13 6 6 6-6 6"/>',
  chevronLeft: '<path d="m15 5-7 7 7 7"/>',
  chevronRight: '<path d="m9 5 7 7-7 7"/>',
  mic: '<path d="M9 7V5a3 3 0 0 1 6 0v9a3 3 0 0 1-6 0V7Z"/><path d="M5 11.5a7 7 0 0 0 14 0"/><path d="M12 18v3"/><circle cx="12" cy="21" r="1" fill="currentColor" stroke="none"/>',
  send: '<path d="M21 3 3 10l7.5 3L13.5 21 21 3Z"/><path d="m10.5 13 10.5-10"/>',
  speaker: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15 9a4 4 0 0 1 0 6"/><path d="M18 6a8 8 0 0 1 0 12"/>',
  stop: '<path d="M7 5h10l2 2v10l-2 2H7l-2-2V7l2-2Z"/>',
  close: '<path d="M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5"/>',
  check: '<path d="m4.5 12 4.5 4.5L19.5 6"/>',
  lock: '<path d="M7 10h10l2 2v6l-2 2H7l-2-2v-6l2-2Z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/><circle cx="12" cy="15" r="1.2" fill="currentColor" stroke="none"/>',
  play: '<path d="M7 4.5 20 12 7 19.5V4.5Z"/>',
  pause: '<path d="M8 4v16M16 4v16"/>',
  copy: '<path d="M10 8h9l2 2v10l-2 2H10l-2-2V10l2-2Z"/><path d="M5 16V6l2-2h9"/>',
  external: '<path d="M14 3h7v7"/><path d="M10 14 21 3"/><path d="M21 14v6l-1 1H4l-1-1V5l1-1h6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r="1.2" fill="currentColor" stroke="none"/>',
  refresh: '<path d="M20.5 12a8.5 8.5 0 1 1-2.5-6"/><path d="M20.5 3v6h-6"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M5 6h14l-1 15H6L5 6Z"/><path d="M10 10v7M14 10v7"/>',
  download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 18v2l1 1h14l1-1v-2"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/><circle cx="10.5" cy="10.5" r="1.2" fill="currentColor" stroke="none"/>',
  spark: '<path d="M12 3 14.5 9.5 21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
  book: '<path d="M4 4h6l2 2 2-2h6v14h-6l-2 2-2-2H4V4Z"/><path d="M12 6v14"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  settings: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="17" r="2"/>',
  target: '<path d="M12 3 21 12 12 21 3 12 12 3Z"/><path d="M12 8 16 12 12 16 8 12 12 8Z"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
  shield: '<path d="M12 3 4.5 6v6c0 4.5 3 7.5 7.5 9 4.5-1.5 7.5-4.5 7.5-9V6L12 3Z"/><path d="m8.5 12 2.5 2.5 4.5-4.5"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 4.8 1c0 1.5-2.3 1.8-2.3 3.5"/><circle cx="12" cy="17" r="1.1" fill="currentColor" stroke="none"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15 9a4 4 0 0 1 0 6"/>',
  more: '<circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
  eye: '<path d="M2 12 7 7h10l5 5-5 5H7L2 12Z"/><circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
  edit: '<path d="M4 20 5.5 14 16 3.5 20.5 8 10 18.5 4 20Z"/><path d="m14 5.5 4.5 4.5"/><path d="m5.5 14 4.5 4.5"/>',
  briefcase: '<path d="M4 7h16l1 1v11l-1 1H4l-1-1V8l1-1Z"/><path d="M8 7V5h8v2"/><path d="M3 12h18"/><circle cx="12" cy="15" r="1.1" fill="currentColor" stroke="none"/>',
  store: '<path d="M4 10v10h16V10"/><path d="M3 4h18l-1.5 6H4.5L3 4Z"/><path d="M8 4v6M12 4v6M16 4v6"/><path d="M9 20v-5h6v5"/><circle cx="13.3" cy="17.5" r=".9" fill="currentColor" stroke="none"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-1 5.8V16a4 4 0 0 0 4 4h1V4H9Z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 1 5.8V16a4 4 0 0 1-4 4h-1V4h1Z"/><circle cx="9" cy="9" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="14" r="1" fill="currentColor" stroke="none"/><path d="M10 9h2M12 14h2"/>',
  rocket: '<path d="M13.5 4.5c3-2 6.5-1.5 6.5-1.5s.5 3.5-1.5 6.5l-6 6-4-4 5-7Z"/><path d="m9 15-3 3"/><path d="M5 19c-1 1-1 2-1 2s1 0 2-1"/><circle cx="16" cy="7" r="1.4" fill="currentColor" stroke="none"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="m8.5 13-1 8 4.5-2 4.5 2-1-8"/><circle cx="12" cy="9" r="1.1" fill="currentColor" stroke="none"/>',
  library: '<path d="M4 4h4v16H4zM10 4h4v16h-4zM16 5l3.5-1 2 15.5-3.5 1z"/><circle cx="6" cy="8" r=".8" fill="currentColor" stroke="none"/>',
  utensils: '<path d="M6 3v8M3 3v5a3 3 0 0 0 6 0V3M6 11v10"/><path d="M17 3v18M14 8c0-3 1.5-5 3-5s3 2 3 5-1.5 5-3 5"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.8 2.8-2.2-2.2 2.8-2.8Z"/>',
  package: '<path d="M12 3 20 7.5v9L12 21 4 16.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
  lightbulb: '<path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z"/><path d="M9 17h6M10 21h4"/><circle cx="12" cy="11" r="1.2" fill="currentColor" stroke="none"/>',
  layout: '<path d="M4 3h16l1 1v16l-1 1H4l-1-1V4l1-1Z"/><path d="M3 9h18M9 21V9"/><circle cx="6" cy="6" r=".9" fill="currentColor" stroke="none"/>',
  light: '<path d="M3 18h18"/><path d="M7.5 18a4.5 4.5 0 0 1 9 0"/><path d="M12 4v3.5M4.8 8.8l2.4 2.4M19.2 8.8l-2.4 2.4"/><circle cx="12" cy="18" r="1.1" fill="currentColor" stroke="none"/>',
  route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 8.6 4.7 4.7 0 0 0 7 18Z"/><circle cx="12" cy="13.5" r="1.1" fill="currentColor" stroke="none"/>',
  cloudOff: '<path d="M7 18h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7 8.6 4.7 4.7 0 0 0 7 18Z"/><path d="M4 4l16 16"/><circle cx="12" cy="13.5" r="1.1" fill="currentColor" stroke="none"/>'
});

export const ICON_NAMES = Object.freeze(Object.keys(ICON_PACK));
