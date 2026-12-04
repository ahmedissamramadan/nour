// صوت: قراءة TTS عربي + إدخال صوتي (لو المتصفح يدعم).
// ملاحظة: التسجيلات الثابتة بتشتغل من assets/audio، والـTTS هنا fallback للشات أو لو الملف فشل.

let voices = [];
let currentUtterance = null;
let currentRecognition = null;

function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  voices = window.speechSynthesis.getVoices() || [];
}

if ('speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function supportsSynthesis() {
  return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function supportsRecognition() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function arabicVoice() {
  if (!voices.length) loadVoices();
  const arabic = voices.filter((voice) => (voice.lang || '').toLowerCase().startsWith('ar'));
  if (!arabic.length) return null;
  return arabic.find((voice) => voice.lang.toLowerCase().includes('eg'))
    || arabic.find((voice) => voice.lang.toLowerCase().includes('sa'))
    || arabic[0];
}

export function hasArabicVoice() {
  return Boolean(arabicVoice());
}

export function voiceLabel() {
  const voice = arabicVoice();
  return voice ? `${voice.name} (${voice.lang})` : 'صوت النظام الافتراضي';
}

export function cleanForSpeech(text) {
  return String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_`>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1800);
}

export function stopSpeaking() {
  if (!supportsSynthesis()) return;
  try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  currentUtterance = null;
}

export function speak(text, { onStart, onEnd, onError, rate = 0.98, pitch = 1 } = {}) {
  if (!supportsSynthesis()) {
    onError?.('unsupported');
    return false;
  }
  const clean = cleanForSpeech(text);
  if (!clean) {
    onError?.('empty');
    return false;
  }
  stopSpeaking();
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.lang = 'ar-EG';
  utterance.rate = rate;
  utterance.pitch = pitch;
  const voice = arabicVoice();
  if (voice) utterance.voice = voice;
  utterance.onstart = () => onStart?.();
  utterance.onend = () => {
    if (currentUtterance === utterance) currentUtterance = null;
    onEnd?.();
  };
  utterance.onerror = (event) => {
    if (currentUtterance === utterance) currentUtterance = null;
    onError?.(event?.error || 'error');
  };
  currentUtterance = utterance;
  try {
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onError?.('error');
    return false;
  }
}

export function isSpeaking() {
  return supportsSynthesis() && window.speechSynthesis.speaking;
}

export function stopRecognition() {
  if (currentRecognition) {
    try { currentRecognition.stop(); } catch { /* ignore */ }
    currentRecognition = null;
  }
}

export function recognize({ onResult, onError, onStart, onEnd, lang = 'ar-EG' } = {}) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    onError?.('unsupported');
    return null;
  }
  stopRecognition();
  const recognition = new Recognition();
  recognition.lang = lang;
  recognition.interimResults = false;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;
  currentRecognition = recognition;
  recognition.onstart = () => onStart?.();
  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript?.trim();
    if (transcript) onResult?.(transcript);
  };
  recognition.onerror = (event) => {
    if (event.error === 'aborted') return;
    onError?.(event.error || 'error');
  };
  recognition.onend = () => {
    currentRecognition = null;
    onEnd?.();
  };
  try {
    recognition.start();
    return recognition;
  } catch {
    onError?.('start_failed');
    return null;
  }
}
