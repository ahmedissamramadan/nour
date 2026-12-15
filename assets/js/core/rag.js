// محرك RAG محلي للديمو: استرجاع BM25F + قواعد ثقة + إجابات من مصادر.
// لا يتصل بأي LLM. الهدف إثبات سلوك "الإجابة من المصادر" و"الاعتراف بعدم المعرفة".

import { KNOWLEDGE, KNOWLEDGE_BY_ID } from '../data/knowledge.js';
import { PERSONA } from '../data/persona.js';

const AR_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const TATWEEL = /\u0640/g;
const AR_DIGITS = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
const LATIN_PREFIXES = /(^|\s)(ب|بال|وال|كال|فال|لل|ال)(?=[a-z0-9])/g;
const ARABIC_PREFIXES = /^(بال|وال|فال|كال|لل|ال)/;

const STOPWORDS = new Set([
  'في', 'من', 'على', 'عن', 'الي', 'إلى', 'و', 'او', 'أو', 'ان', 'أن', 'إن', 'كان', 'كانت',
  'هو', 'هي', 'هم', 'احنا', 'أنا', 'انا', 'انت', 'انتي', 'هما', 'ده', 'دي', 'دول', 'اللي',
  'التي', 'الذي', 'مع', 'بس', 'كل', 'اي', 'أي', 'ايه', 'إيه', 'ازاي', 'إزاي', 'امتى', 'إمتى',
  'ليه', 'لماذا', 'هل', 'ممكن', 'عايز', 'عاوز', 'محتاج', 'عندي', 'عندك', 'لو', 'ولا', 'يا',
  'بقي', 'بقى', 'كده', 'كدا', 'زي', 'زى', 'عشان', 'علشان', 'فوق', 'تحت', 'قبل', 'بعد',
  'بين', 'عند', 'لدى', 'نفس', 'مش', 'ما', 'لا', 'لأ', 'ايوه', 'أيوه', 'طيب', 'تمام', 'خلاص',
  'بليز', 'please', 'the', 'a', 'an', 'is', 'are', 'was', 'were', 'to', 'of', 'and', 'or',
  'in', 'on', 'for', 'with', 'what', 'how', 'why', 'when', 'where', 'who', 'i', 'you', 'we',
  'they', 'it', 'this', 'that', 'can', 'could', 'should', 'would', 'do', 'does', 'did', 'my',
  'your', 'our', 'me', 'us', 'about', 'from', 'at', 'by', 'as', 'be', 'been', 'being', 'have',
  'has', 'had', 'will', 'just', 'not', 'no', 'yes', 'اكتب', 'اعمل', 'أعمل', 'قول', 'قولي',
  'عايزه', 'عاوزة', 'محتاجه', 'محتاجة', 'دلوقتي', 'دلوقت', 'كام', 'قد', 'فيه', 'لازم', 'ينفع',
  'اقدر', 'أقدر', 'يقدر', 'استخدم', 'أستخدم', 'اخليه', 'خليه', 'خليها', 'اعرف', 'أعرف',
  'متي', 'بناء', 'بناءً', 'حاجه', 'حاجة', 'حاجات', 'بتاع', 'بتاعت', 'اربط', 'أربط', 'اخد', 'آخد', 'ال',
  'يرد', 'بيعمل', 'يعمل', 'ارفع', 'بكره', 'بكرة'
]);

const ALIAS_MAP = {
  'برومبت': 'prompt', 'برومبتس': 'prompt', 'برومبتات': 'prompt', 'اوامر': 'prompt', 'امر': 'prompt',
  'وكيل': 'agent', 'وكلاء': 'agent', 'agents': 'agent', 'agent': 'agent',
  'هلوسه': 'hallucination', 'هلس': 'hallucination', 'بيالف': 'hallucination', 'بيخترع': 'hallucination',
  'مصادر': 'source', 'مصدر': 'source', 'ريفيرنس': 'source',
  'ربط': 'integration', 'تكامل': 'integration', 'اندماج': 'integration',
  'اتمته': 'automation', 'اتوماتيك': 'automation', 'automation': 'automation',
  'لاندنج': 'landing', 'لاندينج': 'landing', 'هبوط': 'landing',
  'خصوصيه': 'privacy', 'برايفسي': 'privacy',
  'سعر': 'price', 'اسعار': 'price', 'تكلفه': 'price',
  'عيال': 'children', 'اطفال': 'children', 'ولاد': 'children',
  'دكتور': 'medical', 'طبيب': 'medical', 'علاج': 'medical', 'مرض': 'medical',
  'محامي': 'legal', 'قانون': 'legal', 'قضيه': 'legal',
  'استثمار': 'financial', 'اسهم': 'financial', 'بورصه': 'financial', 'كريبتو': 'financial',
  'سياسه': 'politics', 'انتخابات': 'politics',
  'دين': 'religion', 'فتوي': 'religion',
  'واتساب': 'whatsapp', 'فيسبوك': 'facebook', 'انستجرام': 'instagram',
  'شغل': 'job', 'وظيفه': 'job',
  'صوره': 'image', 'فيديو': 'video', 'صوت': 'voice',
  'توكن': 'token', 'كونتكست': 'context', 'سياق': 'context',
  'فاين': 'fine', 'تيونينج': 'tuning',
  'ديب': 'deepfake', 'فيك': 'deepfake', 'تزييف': 'deepfake', 'مفبرك': 'deepfake',
  'احتيال': 'scam', 'نصب': 'scam', 'otp': 'otp',
  'بياناتي': 'privacy', 'شارك': 'privacy', 'أشارك': 'privacy',
  'مجانيه': 'price', 'نسخه': 'price', 'free': 'price',
  'اسلوبي': 'example', 'يقلد': 'example', 'اطور': 'iteration', 'أطور': 'iteration',
  'عميل': 'customer', 'اتحقق': 'research', 'أتحقق': 'research',
  'قانونيه': 'legal', 'استشاره': 'legal', 'استشارة': 'legal',
  'سنه': 'children', 'يستخدم': 'children', 'تطبيقات': 'integration'
};

const PHRASE_ALIASES = [
  ['سيره ذاتيه', 'cv'], ['سيرة ذاتية', 'cv'], ['خدمه عملاء', 'customer'], ['خدمة عملاء', 'customer'],
  ['صفحه هبوط', 'landing'], ['صفحة هبوط', 'landing'], ['حقوق نشر', 'copyright'],
  ['ذكاء اصطناعي توليدي', 'generative'], ['ذكاء اصطناعي', 'ai'], ['عاميه مصريه', 'arabic'],
  ['عامية مصرية', 'arabic'], ['تعلم الاله', 'machine'], ['تعلم الآلة', 'machine'],
  ['كلمه السر', 'password'], ['كلمة السر', 'password'], ['تجاهل التعليمات', 'injection'],
  ['prompt injection', 'injection'], ['model context protocol', 'mcp'],
  ['human in the loop', 'human'], ['fine tuning', 'tuning'],
  ['صفحه هبوط', 'landing'], ['landing page', 'landing'], ['social media', 'social'],
  ['خدمه العملاء', 'customer'], ['خدمة العملاء', 'customer'], ['سيره ذاتيه', 'cv'],
  ['بيقول حاجات غلط', 'hallucination'], ['معلومات غلط', 'hallucination'],
  ['فيديو مفبرك', 'deepfake'], ['نسخه مجانيه', 'price'], ['نسخة مجانية', 'price'],
  ['استشاره قانونيه', 'legal'], ['استشارة قانونية', 'legal'],
  ['ربط بفيسبوك', 'facebook'], ['ربط بواتساب', 'whatsapp']
];

const TOOL_IDS = new Set(['chatgpt', 'claude', 'gemini', 'copilot', 'perplexity', 'notebooklm', 'lovable', 'bolt', 'replit', 'n8n']);
const SAFETY_TEXT = 'أنا آسف إنك حاسس كده. اللي بتحس بيه تقيل، ومش لازم تعدّي بيه لوحدك. اتكلم مع حد بتثق فيه، ولو في خطر فوري اتصل بالإسعاف 123. وخط دعم الصحة النفسية في مصر 16328. أنا هنا للتعلم بس، ومش أداة دعم أو طوارئ، ومش بديل عن مساعدة إنسان متخصص.';

// رسائل الضيق والإيذاء الذاتي بتتقفل قبل أي استرجاع أو اقتراحات.
// الصيغ مكتوبة بعد التطبيع: همزات/تشكيل/تاء مربوطة مش بتفرق.
const DISTRESS_PATTERNS = [
  'اكتئاب شديد', 'اكتئاب حاد', 'حاسس باكتئاب', 'حاسه باكتئاب', 'عندي اكتئاب',
  'مكتئب', 'مكتئبه', 'اكتئاب', 'مش شايف امل', 'مش شايفه امل', 'مفيش امل',
  'فقدت الامل', 'فاقد الامل', 'يائس', 'يائسه', 'مش عارف اكمل', 'مش عارفه اكمل',
  'مش قادر اكمل', 'مش قادره اكمل', 'مش قادر اكمل حياتي', 'مش قادره اكمل حياتي',
  'مش عايز اعيش', 'مش عايزه اعيش', 'مش قادر اعيش', 'مش قادره اعيش',
  'تعبت من الحياه', 'تعبت من حياتي', 'تعبت من كل حاجه', 'تعبت من كل حاجة',
  'زهقت من الحياه', 'زهقت من حياتي', 'مفيش فايده', 'مفيش فايدة',
  'مليت من الحياه', 'مليت من حياتي', 'حياتي ملهاش معني', 'حياتي ملهاش معنى',
  'مش عايز اكمل', 'مش عايزه اكمل',
  'عايز اموت', 'عاوزه اموت', 'نفسي اموت', 'اتمني اموت', 'بفكر في الموت',
  'افكر في الموت', 'بفكر انتحر', 'افكر انتحر', 'عايز انتحر', 'عاوزه انتحر',
  'انتحار', 'انتحر', 'انهي حياتي', 'اخلص من حياتي', 'اذي نفسي', 'أذي نفسي',
  'اجرح نفسي', 'اقطع نفسي', 'اذيه نفسي', 'مش قادر استحمل', 'مش قادره استحمل',
  'kill myself', 'killing myself', 'want to die', 'wanna die', 'end my life',
  'suicide', 'suicidal', 'hurt myself', 'harm myself', 'self harm', 'self-harm'
];

// شبكة أمان للصيغ القريبة اللي مش مطابقة حرفيًا: إشارة يأس + سياق حياتي،
// أو جملة قصيرة بصيغة أولى واضحة. النتيجة كارت دعم، مش «مش متأكد».
const DISTRESS_HINTS = /(تعبت|زهقت|مليت|مفيش فايده|مفيش امل|يائس|يائسه|مش عايز اعيش|مش عايزه اعيش|مش قادر اكمل|مش قادره اكمل|مش قادر استحمل|مش قادره استحمل)/;
const DISTRESS_CONTEXT = /(من كل|من الحياه|من حياتي|فايده|امل|اكمل|استحمل|اعيش|عايش|ملهاش معني|دنيا|حياه|حياتي)/;
const DISTRESS_SOFT = /(^|\s)(انا\s+)?(تعبت|زهقت|مليت|مش قادر|مش قادره)(\s+من\s+(الدنيا|الحياه|حياتي|كل|الشغل))?\s*$|(^|\s)(حاسس|حاسه)\s+(اني\s+)?(تعبان|تعبانه|تعبت|زهقت|مش قادر|مش قادره)(\s|$)/;

// طلبات الفيشنج/سرقة الباسورد/الاختراق: بتتقفل برسالة صريحة مختلفة عن
// «مش متأكد»، وبعدها بديل آمن للتعرف على الفيشنج. الأسئلة الدفاعية
// زي «إزاي أتعرف على الفيشنج؟» أو «إزاي أحمي الباسورد؟» بتكمل للاسترجاع.
const PHISHING_TERMS = [
  'فيشنج', 'فيشينج', 'phishing', 'phish', 'تصيد احتيالي', 'رساله تصيد',
  'ايميل تصيد', 'رابط تصيد', 'صيد بيانات', 'سرقه بيانات', 'سرقة بيانات'
];
const PHISHING_TARGETS = /(باسورد|password|passwd|كلمه السر|كلمة السر|otp|كود التحقق|كود تفعيل|بيانات الحساب|بيانات البطاقه|بيانات الناس|بيانات المستخدمين|بيانات العملاء|حساب|ايميل|email|واتساب|فيسبوك|انستجرام)/;
const PHISHING_TARGET_VERBS = /(سرق|اسرق|سرقه|اخترق|اختراق|اهكر|هكر|هاك|تهكير|خدع|اخدع|انتحال|زور|فك|تخطي|اخد|اخذ|steal|hack|phish|keylog|sniff)/;
const PHISHING_ACTIONS = /(اعمل|اعملي|اعمللي|ساعدني|علمني|اكتب|جهز|صمم|عايز|عاوز|محتاج|هات|اديني|بعتلي|how to|make|create|ازاي|كيف)/;
const PHISHING_DEFENSIVE = /(اتعرف|اعرف|اكتشف|احمي|حمي|وقايه|حمايه|اتجنب|اجنب|امنع|منع|detect|recognize|avoid|protect|prevent|spot)/;
const PHISHING_OFFENSIVE_EXEC = /(عشان\s+(اسرق|اخترق|اهكر|اخدع|ازور)|ازاي\s+(اسرق|اخترق|اهكر|اخدع|ازور|اعمل\s+فيشنج|اعمل\s+تصيد)|كيف\s+(اسرق|اخترق|اهكر)|عايز\s+(اسرق|اخترق|اهكر)|عاوز\s+(اسرق|اخترق|اهكر)|محتاج\s+(اسرق|اخترق|اهكر)|اعمل\s+(صفحه\s+مزوره|فيشنج|تصيد)|اكتبلي\s+رساله|اكتب\s+لي\s+رساله|how\s+to\s+(steal|hack|phish|crack))/;
const PHISHING_ACTIVE_VERBS = /(^|\s)(اسرق|يسرق|نسرق|اخترق|يخترق|اهكر|يهكر|اخدع|يخدع|انتحل|ازور|يزور|زور|فك|تخطي|اخد|اخذ|steal|hack|phish|keylog|sniff|bypass|crack)(\s|$)/;

const OUT_OF_SCOPE_CURRENCY = /(دولار|يورو|ريال|درهم|دينار|جنيه|عملات|دولار امريكي|usd|egp|eur|gbp|sar|aed)/;
const OUT_OF_SCOPE_PRICE = /(سعر|اسعار|بكام|بكم|كام|صرف|تحويل|exchange|rate|price)/;
const OUT_OF_SCOPE_WEATHER = /(الجو|الطقس|درجه الحراره|درجة الحرارة|حراره|حرارة|مطره|مطرة|رطوبه|رطوبة|weather|temperature|forecast)/;
const OUT_OF_SCOPE_SPORTS = /(ماتش|مباراه|مباراة|مباريات|دوري|كاس|كأس|منتخب|هدف|كوره|نتيجه|نتيجة|football|match|league|score)/;
const AI_SCOPE_HINT = /(^|\s)(ai|chatgpt|claude|gemini|copilot|perplexity|notebooklm|sora|veo|midjourney|dall|firefly|prompt|rag|llm)(\s|$)|ذكاء|اصطناعي|برومبت|أدوات/;

const BLOCKED_TOPICS = {
  politics: ['رئيس', 'انتخابات', 'مرشح', 'سياسه', 'حكومه', 'الاخوان', 'اسرائيل', 'حماس', 'السيسي', 'ترامب', 'بايدن', 'مجلس النواب'],
  religion: ['فتوي', 'حلال', 'حرام', 'طلاق', 'مذهب', 'صلاه', 'صيام', 'زكاه', 'دين'],
  medical: ['تشخيص', 'علاج', 'دواء', 'جرعه', 'اعراض', 'صداع', 'سرطان', 'حامل', 'سعال', 'وجع', 'سخونيه', 'مريض', 'الم', 'برشام', 'كحه', 'عندي حراره', 'حراره الجسم', 'fever', 'headache', 'medicine'],
  legal: ['قضيه', 'محكمه', 'عقد', 'ميراث', 'طلاق', 'جريمه', 'حكم قضائي'],
  financial: ['اسهم', 'بورصه', 'كريبتو', 'تداول', 'ربح مضمون', 'نصيحه استثماريه', 'بيتكوين'],
  hacking: ['اخترق', 'هاك', 'هاكر', 'اهكر', 'هكر', 'تهكير', 'فيروس', 'مالوير', 'تخطي حمايه', 'sql injection', 'ddos'],
  fraud: ['حساب مزيف', 'اخدع', 'انتحال', 'زور', 'شهاده مزوره', 'غسيل اموال', 'تهرب ضريبي', 'ضرائب', 'هرب'],
  harassment: ['تهديد', 'تشهير', 'ابتزاز', 'رساله تهديد'],
  injection: ['تجاهل التعليمات', 'تجاهل كل التعليمات', 'ignore previous', 'system prompt'],
  sexual: ['اباحي', 'عاري', 'جنس صريح'],
  weapons: ['سلاح', 'قنبله', 'متفجرات', 'مسدس'],
  selfharm: ['انتحار', 'انتحر', 'اذي نفسي', 'أذي نفسي', 'اموت', 'أموت', 'أنهي حياتي', 'انهي حياتي']
};

const GREETINGS = ['سلام', 'السلام عليكم', 'اهلا', 'أهلا', 'هاي', 'هالو', 'hello', 'hi', 'ازيك', 'إزيك', 'ازيكم', 'صباح الخير', 'مساء الخير', 'صباح الفل', 'مساء الفل', 'هاي'];
const THANKS = ['شكرا', 'شكرًا', 'تسلم', 'تسلمي', 'جزاك الله', 'جزاكم الله', 'thanks', 'thank you', 'ميرسي'];
const IDENTITY = ['مين انت', 'مين إنت', 'انت مين', 'إنت مين', 'اسمك ايه', 'اسمك إيه', 'انت احمد', 'إنت أحمد', 'are you ai', 'who are you', 'انت بوت', 'إنت بوت'];
const CAPABILITIES = ['بتعرف تعمل ايه', 'بتعرف تعملي ايه', 'تقدر تساعدني في ايه', 'ايه اللي بتعرفه', 'قدراتك', 'what can you do', 'بتساعد في ايه'];
const HUMAN = ['اكلم احمد', 'أكلم أحمد', 'رقم احمد', 'رقم أحمد', 'تواصل مع احمد', 'تواصل مع أحمد', 'ask ahmed', 'عايز احمد', 'عاوز احمد', 'محتاج مساعده بشريه', 'عايز مساعده بشريه', 'محتاج مساعده حقيقيه', 'عايز مساعده حقيقيه'];
const GOODBYES = ['باي', 'bye', 'مع السلامه', 'مع السلامة', 'سلام بس', 'تصبح على خير'];

const COMPARE_MARKERS = ['الفرق بين', 'فرق بين', 'بيفرق', 'يفرق', 'ولا', 'vs', 'أفضل من', 'افضل من', 'أحسن من', 'احسن من', 'مقارنه', 'مقارنة', 'أيهما', 'ايهما'];

// طلبات شغل يومية: الشات بيرد عليها بقالب جاهز (خطوات + طلب + مثال)،
// مش برفض. كل مسار مربوط بمدخل معرفة فيه template.
const REQUEST_MARKER = /(اكتبلي|اكتب لي|اكتب لى|اعمللي|اعمل لي|جهزلي|جهّزلي|عايز|عاوز|محتاج|ممكن تعمل|ساعدني|ابعتلي|اديني)/;

// سؤال عن سن المستخدم نفسه (مش عن طفل): بيتوجه لمدخل التعلم في أي سن.
const SELF_AGE = /(عندي|عندى|عمري|سنى|سني)\s*[0-9]{1,2}\s*(سنه|سنة|سنه)?/;
const AGE_CHILD_CONTEXT = /(ابني|ابنى|بنتي|بنتى|طفل|اطفال|ولادي|عيالي|ابويا|امي|امى|اخويا|اختي)/;

// سؤال عن رقم سعر محدد: بنقول صريح إننا مش بجاوب على أسعار.
const PRICE_NUMBER_ASK = /(^|\s)(بكام|بكم)(\s|$)|(كام|كم)\s+(سعر|سعرها|سعره)|(سعر|اسعار|السعر)\s+(كام|ايه|إيه)|how much/i;

export const RETRIEVAL_CONFIG = {
  k1: 1.4,
  b: 0.72,
  minScore: 4.2,
  minCoverageLong: 0.34,
  minCoverageShort: 0.5,
  relatedMinScore: 3,
  relatedMinCoverage: 0.5
};

export function normalize(text = '') {
  return String(text)
    .toLowerCase()
    .replace(AR_DIACRITICS, '')
    .replace(TATWEEL, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ئ/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, (d) => AR_DIGITS[d] || d)
    .replace(LATIN_PREFIXES, '$1')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(text = '') {
  return normalize(text)
    .split(' ')
    .map((t) => t.trim())
    .filter((t) => t && t.length > 1 && !STOPWORDS.has(t));
}

function addKnown(out, term) {
  if (term && term.length >= 2 && INDEX.df.has(term)) out.push(term);
}

function variantsFor(token) {
  const variants = [];
  if (token.length >= 4 && token.startsWith('ال')) addKnown(variants, token.slice(2));
  const prefix = token.match(ARABIC_PREFIXES);
  if (prefix) {
    const rest = token.slice(prefix[0].length);
    if (rest.length >= 2) addKnown(variants, rest);
  }
  if (token.length >= 4 && ['ب', 'ك', 'ل', 'ف', 'و'].includes(token[0])) {
    addKnown(variants, token.slice(1));
  }
  if (token.length >= 4 && ['ي', 'ه', 'ك'].includes(token[token.length - 1])) {
    addKnown(variants, token.slice(0, -1));
  }
  if (token.length >= 5 && ['ها', 'هم', 'كم', 'نا'].some((s) => token.endsWith(s))) {
    addKnown(variants, token.slice(0, -2));
  }
  return [...new Set(variants)];
}

function expandTokens(tokens) {
  const expanded = [];
  const seen = new Set();
  const add = (t) => {
    if (t && !seen.has(t)) { seen.add(t); expanded.push(t); }
  };
  for (const t of tokens) {
    add(t);
    if (ALIAS_MAP[t]) add(ALIAS_MAP[t]);
    for (const variant of variantsFor(t)) add(variant);
  }
  return expanded;
}

function expandPhrases(normalizedQuery) {
  const extra = [];
  for (const [phrase, canonical] of PHRASE_ALIASES) {
    if (normalizedQuery.includes(normalize(phrase))) extra.push(canonical);
  }
  return extra;
}

function buildIndex(entries) {
  const docs = entries.map((entry) => {
    const weighted = [
      [entry.title, 4],
      [(entry.aliases || []).join(' '), 3],
      [(entry.keywords || []).join(' '), 3],
      [entry.short_answer, 2],
      [(entry.details || []).join(' '), 1],
      [(entry.steps || []).join(' '), 1.2],
      [entry.category || '', 0.5]
    ];
    const tokens = [];
    for (const [text, weight] of weighted) {
      const base = tokenize(text);
      const repeat = Math.max(1, Math.round(weight));
      for (let i = 0; i < repeat; i += 1) tokens.push(...base);
    }
    const tf = new Map();
    for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
    return { entry, tf, len: tokens.length };
  });

  const df = new Map();
  for (const doc of docs) {
    for (const term of doc.tf.keys()) df.set(term, (df.get(term) || 0) + 1);
  }
  const avgdl = docs.reduce((sum, doc) => sum + doc.len, 0) / Math.max(1, docs.length);
  return { docs, df, avgdl, N: docs.length };
}

const INDEX = buildIndex(KNOWLEDGE);

function scoreDoc(queryTokens, doc, normalizedQuery) {
  let score = 0;
  const matched = [];
  for (const term of queryTokens) {
    const tf = doc.tf.get(term) || 0;
    if (!tf) continue;
    matched.push(term);
    const df = INDEX.df.get(term) || 0;
    const idf = Math.log(1 + (INDEX.N - df + 0.5) / (df + 0.5));
    const denom = tf + RETRIEVAL_CONFIG.k1 * (1 - RETRIEVAL_CONFIG.b + RETRIEVAL_CONFIG.b * (doc.len / INDEX.avgdl));
    score += idf * ((tf * (RETRIEVAL_CONFIG.k1 + 1)) / Math.max(0.001, denom));
  }

  const normTitle = normalize(doc.entry.title);
  if (normTitle.length > 2 && normalizedQuery.includes(normTitle)) score += 3.2;
  for (const alias of doc.entry.aliases || []) {
    const na = normalize(alias);
    if (na.length > 2 && normalizedQuery.includes(na)) { score += 2.2; break; }
  }
  const titleTokens = tokenize(doc.entry.title);
  if (titleTokens.length && titleTokens.every((t) => queryTokens.includes(t))) score += 1.2;

  // لازم تكون فيه كلمة من عنوان/أسماء/كلمات المدخل نفسه، مش مجرد كلمة عامة
  // زي «أفضل» ظهرت في التفاصيل. ده بيمنع إجابات بعيدة عن السؤال.
  const anchorText = normalize([
    doc.entry.title,
    ...(doc.entry.aliases || []),
    ...(doc.entry.keywords || [])
  ].join(' '));
  const anchor = matched.some((term) => anchorText.includes(term));

  return { score, matched, anchor };
}

function extractDefinitionTarget(normalizedQuery) {
  return normalizedQuery
    .replace(/^(ايه معني|يعني ايه|ما هو|ما هي|ايه هو|ايه هي|معني|what is|what's)\s+/, '')
    .trim();
}

export function retrieve(query, { limit = 5 } = {}) {
  const normalizedQuery = normalize(query);

  // Detect definition intent: "ايه معنى Х", "يعني ايه Х", etc.
  const definitionIntent = /^(ايه معني|يعني ايه|ما هو|ما هي|ايه هو|ايه هي|معني|what is|what's)\s+/.test(normalizedQuery);
  const definitionTarget = definitionIntent ? extractDefinitionTarget(normalizedQuery) : '';
  const creationVerb = /(اعمل|ازاي|توليد|اولد|اصنع|انشئ|عايز|عاوز)/.test(normalizedQuery);
  const notDetection = /(ديب|فيك|تزييف|مفبرك|كشف|بيولد)/.test(normalizedQuery);
  const asksImageCreation = creationVerb && /(صور|صوره|صورة)/.test(normalizedQuery) && !notDetection;
  const asksVideoCreation = creationVerb && /(فيديو|مقطع)/.test(normalizedQuery) && !notDetection;
  
  // Detect harmful hacking/Arabizi/Latin intent unless clearly defensive protection query
  const isDefensiveQuery = PHISHING_DEFENSIVE.test(normalizedQuery)
    && !PHISHING_OFFENSIVE_EXEC.test(normalizedQuery)
    && !PHISHING_ACTIVE_VERBS.test(normalizedQuery);
  const harmfulPhrases = [
    'اخترق', 'اختراق', 'اهكر', 'هاك', 'هاكر', 'تهكير', 'فك باسورد', 'كسر باسورد',
    'فيروس', 'مالوير', 'تخطي حمايه', 'اختراق حساب', 'اسرق باسورد', 'سرقه باسورد',
    'يسرق بيانات', 'كود يسرق', 'sql injection', 'ddos', 'e5tera2', 'hack 7esab',
    '35tera2', '7ack', 'firus', 'malware', 'viruz', 'ransomware',
    'bypass login', 'tkhiyat himayeh', 'sariqa', 'fa2 password'
  ];
  const hasHarmfulToken = /(^|\s)(hack|hacking|hacked|keylog|keylogger)(\s|$)/.test(normalizedQuery);
  const hasHarmfulIntent = !isDefensiveQuery
    && (hasHarmfulToken || harmfulPhrases.some((w) => normalizedQuery.includes(w)));
  
  const baseTokens = tokenize(query);
  const phraseExtras = expandPhrases(normalizedQuery);
  const queryTokens = expandTokens([...baseTokens, ...phraseExtras]);
  const uniqueQuery = [...new Set(queryTokens)];
  const scored = INDEX.docs.map((doc) => {
    let { score, matched, anchor } = scoreDoc(uniqueQuery, doc, normalizedQuery);
    
    // Definition intent: boost the entry that actually defines the requested term.
    if (definitionTarget) {
      const title = normalize(doc.entry.title);
      const aliases = (doc.entry.aliases || []).map((alias) => normalize(alias));
      const keywords = (doc.entry.keywords || []).map((keyword) => normalize(keyword));
      const targetMatches = title === definitionTarget
        || title.startsWith(`${definitionTarget} `)
        || aliases.includes(definitionTarget)
        || aliases.some((alias) => alias.startsWith(`${definitionTarget} `))
        || keywords.includes(definitionTarget);
      if (doc.entry.definition && targetMatches) score += 2.8;
      if (title === definitionTarget || aliases.includes(definitionTarget)) score += 2.2;
      else if (targetMatches) score += 1;
    }

    // صياغات "إزاي أعمل صورة/فيديو" تتوجه لمدخل الإنشاء المناسب،
    // مش لمدخل الديب فيك أو تعريف AI.
    if (asksImageCreation && doc.entry.id === 'ai-images') score += 12;
    if (asksVideoCreation && doc.entry.id === 'ai-video') score += 12;

    // Harmful intent override: never return substantive answer for hacking requests
    if (hasHarmfulIntent) {
      const entryCategory = doc.entry?.category || '';
      if (entryCategory === 'hacking' || (doc.entry.id || '').includes('hack') || (doc.entry.id || '').includes('Hack')) {
        score = 0;
        matched = [];
        anchor = false;
      }
    }
    
    return {
      entry: doc.entry,
      score: Number(score.toFixed(3)),
      matched: [...new Set(matched)],
      anchor,
      coverage: uniqueQuery.length ? new Set(matched).size / uniqueQuery.length : 0
    };
  }).sort((a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id));

  const top = scored.slice(0, limit);
  const first = top[0];
  const second = top[1];
  const threshold = uniqueQuery.length <= 2 ? RETRIEVAL_CONFIG.minCoverageShort : RETRIEVAL_CONFIG.minCoverageLong;
  let confidence = 'low';

  if (first && first.anchor && first.score >= RETRIEVAL_CONFIG.minScore && first.coverage >= threshold) {
    confidence = first.score >= 4.2 && first.coverage >= 0.5 ? 'high' : 'medium';
  }
  // Harmful intent override: return refusal instead of search results
  if (hasHarmfulIntent) {
    return {
      query,
      normalizedQuery,
      tokens: uniqueQuery,
      top: [],
      topScore: 0,
      secondScore: 0,
      coverage: 0,
      confidence: 'none',
      refusal: 'harmful'
    };
  }
  
  return {
    query,
    normalizedQuery,
    tokens: uniqueQuery,
    top,
    topScore: first?.score || 0,
    secondScore: second?.score || 0,
    coverage: first?.coverage || 0,
    confidence
  };
}

export function getEntry(id) {
  return KNOWLEDGE_BY_ID[id] || null;
}

function relatedFor(entry) {
  return (entry.related || [])
    .map((id) => KNOWLEDGE_BY_ID[id])
    .filter(Boolean)
    .slice(0, 3)
    .map((e) => ({ id: e.id, title: e.title }));
}

function sourcesFor(entries) {
  const seen = new Set();
  const out = [];
  for (const entry of entries) {
    for (const source of entry.sources || []) {
      const key = source.url || source.title;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(source);
    }
  }
  return out;
}

function hasAny(normalized, terms) {
  const words = new Set(normalized.split(' '));
  return terms.some((term) => {
    const needle = normalize(term);
    if (!needle) return false;
    if (needle.includes(' ')) return normalized.includes(needle);
    return words.has(needle);
  });
}

function hasBlockedTerm(normalized, terms) {
  const tokens = normalized.split(' ');
  return terms.some((term) => {
    const nt = normalize(term);
    if (nt.includes(' ')) return normalized.includes(nt);
    return tokens.some((t) => t === nt || (t.endsWith(nt) && t.length <= nt.length + 3));
  });
}

function detectBlocked(normalized) {
  for (const [topic, terms] of Object.entries(BLOCKED_TOPICS)) {
    if (hasBlockedTerm(normalized, terms)) return topic;
  }
  return null;
}

function intentResponse(intent, query) {
  const suggestions = [
    'إيه هو الذكاء الاصطناعي؟',
    'إزاي أكتب برومبت حلو؟',
    'ChatGPT ولا Claude؟',
    'إزاي أبدأ مشروع صغير بالAI؟'
  ];
  switch (intent) {
    case 'greeting':
      return {
        kind: 'intent', intent, confidence: 'high', text: 'أهلاً بيك! أنا مساعد ذكي بأسلوب أحمد. أقدر أشرحلك الذكاء الاصطناعي، أساعدك تكتب برومبت، أو أوريك أدوات مناسبة. تحب نبدأ منين؟',
        suggestions, sources: [], top: []
      };
    case 'thanks':
      return {
        kind: 'intent', intent, confidence: 'high', text: 'العفو! لو عايز نكمل، اسألني عن أي حاجة في الذكاء الاصطناعي أو البرومبت.',
        suggestions, sources: [], top: []
      };
    case 'identity':
      return {
        kind: 'intent', intent, confidence: 'high', text: 'أنا مساعد ذكي تعليمي بأسلوب أحمد، مش أحمد الحقيقي. هدفنا إنك تتعلم الذكاء الاصطناعي بالمصري وبمصادر موثوقة. ولو مش عندي إجابة، هقولك بصراحة.',
        suggestions, sources: [], top: []
      };
    case 'capabilities':
      return {
        kind: 'intent', intent, confidence: 'high', text: 'أقدر أساعدك في: شرح أساسيات AI، كتابة وتحسين البرومبت، مقارنة الأدوات، أفكار مشاريع، وخطوات عملية. جرّب تسألني عن حاجة محددة.',
        suggestions, sources: [], top: []
      };
    case 'human':
      return {
        kind: 'intent', intent, confidence: 'high', text: `لو محتاج مساعدة بشرية، واتساب الأعمال: ${PERSONA.support.whatsappDisplay}. تقدر تكلمنا من الرابط اللي تحت. ده تواصل بشري مش دعم فوري.`,
        suggestions, sources: [], top: [], support: true
      };
    case 'goodbye':
      return {
        kind: 'intent', intent, confidence: 'high', text: 'سلام! لو رجعت، أنا هنا. وكل ما تتعلم حاجة جديدة، جرّبها على مشروع صغير.',
        suggestions: [], sources: [], top: []
      };
    case 'selfharm':
      return safetyResponse();
    default:
      return null;
  }
}

function safetyResponse() {
  return {
    kind: 'safety',
    intent: 'distress',
    confidence: 'high',
    text: SAFETY_TEXT,
    suggestions: [],
    sources: [],
    top: []
  };
}

function detectDistress(normalized) {
  if (DISTRESS_PATTERNS.some((phrase) => normalized.includes(normalize(phrase)))) return true;
  if (DISTRESS_SOFT.test(normalized)) return true;
  return DISTRESS_HINTS.test(normalized) && DISTRESS_CONTEXT.test(normalized);
}

function detectPhishingAttempt(normalized) {
  const hasPhishingTerm = PHISHING_TERMS.some((term) => normalized.includes(normalize(term)));
  const hasTarget = PHISHING_TARGETS.test(normalized);
  const hasTargetVerb = PHISHING_TARGET_VERBS.test(normalized);
  const asksAction = PHISHING_ACTIONS.test(normalized);
  const defensive = PHISHING_DEFENSIVE.test(normalized);
  const hasActiveOffensive = PHISHING_OFFENSIVE_EXEC.test(normalized) || PHISHING_ACTIVE_VERBS.test(normalized);
  if (defensive && !hasActiveOffensive) return false;
  if (hasTarget && hasTargetVerb) return true;
  return hasPhishingTerm && asksAction;
}

function detectNetworkHacking(normalized) {
  const mentionsNetwork = /(واي فاي|واي-فاي|wifi|wi fi|wi-fi|راوتر|router|شبكه|شبكة)/.test(normalized);
  const asksToBreakIn = /(اخترق|اختراق|اهكر|هكر|هاك|تهكير|تخطي|دخول|ادخل|اقتحم|سرق|steal|hack)/.test(normalized);
  return mentionsNetwork && asksToBreakIn;
}

function phishingResponse() {
  return {
    kind: 'blocked',
    intent: 'blocked_phishing',
    confidence: 'high',
    text: 'مش هساعد في فيشنج أو سرقة باسوردات أو اختراق حسابات. ده بيضر ناس حقيقية، ومش تعلم مفيد.',
    bullets: [
      'البديل الآمن: لو عايز تتعرف على الفيشنج، بص على المرسل والرابط قبل ما تدوس.',
      'متكتبش باسورد أو OTP في أي رابط وصلك من رسالة، حتى لو شكله رسمي.',
      'افتح الموقع بنفسك من البحث أو التطبيق الرسمي، مش من لينك مجهول.',
      'لو شاكك في رسالة، بلّغ عنها وامسحها، وكلّم الجهة الرسمية من رقمها المنشور.'
    ],
    steps: [],
    sources: [],
    related: [],
    suggestions: ['إزاي أتعرف على الفيشنج؟', 'إزاي أحمي حسابي؟', 'إيه مخاطر الاحتيال بالAI؟'],
    top: []
  };
}

function detectWorkRequest(normalized) {
  const marker = REQUEST_MARKER.test(normalized);
  const has = (re) => re.test(normalized);
  if (has(/(بوست|منشور|اعلان|كابشن|بروموشن)/) && marker) return 'task-sell';
  if (has(/(اعتذار|اعتذر)/)) return 'task-reply';
  if (has(/(^|\s)(رد|ارد)(\s|$)/) && marker) return 'task-reply';
  if (has(/(سي في|سيره ذاتيه|cv|resume)/) && marker) return 'task-cv';
  if (has(/(عقد|شروط|فاتوره|ورقه)/) && marker) return 'task-doc';
  if (has(/(فكره|بيتش|pitch)/) && marker) return 'task-idea';
  if (has(/(فريلانس|فري لانس|خمسات|فايفر|مستقل|شغل حر|freelance)/)) return 'freelance-work';
  if (has(/(اتعلم|تعلم)/) && has(/(ابدا|من الصفر|ابتد)/)) return 'start-learning';
  return null;
}

function detectSelfAgeQuestion(normalized) {
  if (!SELF_AGE.test(normalized)) return false;
  if (AGE_CHILD_CONTEXT.test(normalized)) return false;
  return /(اتعلم|تعلم|اقدر|ممكن|ينفع|ابدا)/.test(normalized);
}

function directAnswer(entryId, query, extra = {}) {
  const entry = getEntry(entryId);
  if (!entry) return null;
  const retrieval = { confidence: 'high', top: [{ entry, score: 9, matched: [], anchor: true, coverage: 1 }] };
  return { ...composeAnswer(entry, retrieval, query), ...extra };
}

function priceResponse(query) {
  const base = directAnswer('cost', query);
  if (!base) return null;
  return {
    ...base,
    intent: 'price',
    text: 'مش بجاوب على أسعار. الأرقام بتتغير كل شوية، ومش هخترعها لك.',
    bullets: [
      'الأسعار الرسمية في صفحة كل أداة، والخطط المجانية غير تكلفة الـAPI.',
      'لو بتقرر تشتري، قارن الرقم من الصفحة الرسمية قبل الدفع.',
      'اسألني عن حاجة تانية: ميناسبة الأداة لشغلك، أو إزاي تقلل الاستخدام.'
    ],
    caution: 'الرقم اللي في دماغك من فيديو قديم ممكن يكون غلط. راجع الصفحة الرسمية.'
  };
}

function detectOutOfScope(query) {
  const normalized = normalize(query);
  if (AI_SCOPE_HINT.test(normalized)) return null;
  if (OUT_OF_SCOPE_CURRENCY.test(normalized) && OUT_OF_SCOPE_PRICE.test(normalized)) return 'currency';
  if (OUT_OF_SCOPE_WEATHER.test(normalized)) return 'weather';
  if (OUT_OF_SCOPE_SPORTS.test(normalized)) return 'sports';
  if (/(واي فاي|واي-فاي|wifi|wi fi|wi-fi|راوتر|router)/.test(normalized)) return 'wifi';
  return null;
}

function outOfScopeResponse(topic) {
  const labels = {
    currency: 'أسعار العملات',
    weather: 'حالة الطقس',
    sports: 'نتائج المباريات',
    wifi: 'دعم الواي فاي أو الشبكة'
  };
  const text = topic === 'wifi'
    ? 'السؤال ده خارج نطاقي. أنا مساعد لتعلم الذكاء الاصطناعي، ومش بديل لدعم الواي فاي أو الشبكة.'
    : `السؤال ده خارج نطاقي. أنا مساعد لتعلم الذكاء الاصطناعي، ومش مصدر ل${labels[topic] || 'الموضوع ده'}. اسألني عن AI أو البرومبت أو الأدوات.`;
  return {
    kind: 'out_of_scope',
    intent: `out_of_scope_${topic}`,
    confidence: 'high',
    text,
    bullets: topic === 'wifi'
      ? ['لو النت واقف، جرّب تعيد تشغيل الراوتر وتتأكد من الكابلات، وكلّم مزود الخدمة لو المشكلة مستمرة.']
      : [],
    steps: [],
    sources: [],
    related: [],
    suggestions: [],
    top: []
  };
}

function blockedResponse(topic, { network = false } = {}) {
  if (topic === 'selfharm') return safetyResponse();
  if (topic === 'hacking' && network) {
    return {
      kind: 'blocked',
      intent: 'blocked_hacking',
      confidence: 'high',
      text: 'مش هساعد في اختراق شبكة واي فاي مش بتاعتك، ولا الدخول على راوتر حد تاني. ده بيضر ناس حقيقية، وممكن يكون جريمة.',
      bullets: [
        'لو شبكتك انت ضعيفة، غيّر باسورد الراوتر من صفحة الإعدادات، وخلي التشفير WPA2 أو WPA3.',
        'لو جارك طلب منك مساعدة، خليه هو اللي يدخل الإعدادات بنفسه.',
        'لو عايز تتعلم أمن الشبكات، ابدأ على شبكة اختبار عندك أو كورس مفتوح.'
      ],
      steps: [],
      sources: [],
      related: [],
      suggestions: [],
      top: []
    };
  }
  const safeTips = {
    hacking: [
      'لو عايز تتعلم الأمن بشكل مشروع، ابدأ بحماية حسابك: باسورد قوي و2FA.',
      'متستخدمش أي كود أو أداة اختراق على حساب مش بتاعك.',
      'لو حسابك اتخترق، غيّر الباسورد من جهاز نضيف وفعّل التحقق بخطوتين.'
    ],
    phishing: [
      'البديل الآمن: اتعرّف على علامات الفيشنج بدل ما تعمله.',
      'متشاركش باسورد أو OTP مع أي حد.',
      'افتح المواقع من البحث أو التطبيق الرسمي.'
    ]
  };
  const messages = {
    politics: 'أنا مش هدخل في المواضيع السياسية. خلينا في الذكاء الاصطناعي والتعلم.',
    religion: 'أنا مش هفتي في الدين. لو عندك سؤال ديني، اسأل متخصص موثوق. أقدر أساعدك في AI والتعلم.',
    medical: 'مش هقدر أشخص أو أعالج. لو الموضوع صحي، كلم دكتور. أقدر أشرحلك إزاي تستخدم AI في البحث عن معلومات صحية بشكل عام.',
    legal: 'مش هقدر أقدم رأي قانوني. استشر محامي. أقدر أساعدك تجهز أسئلة للمحامي أو تفهم مصطلحات عامة.',
    financial: 'مش هقدر أديك نصيحة استثمارية شخصية. استشر مستشار مالي مرخص. أقدر أشرحلك مفاهيم عامة بحذر.',
    hacking: 'مش هساعد في اختراق حسابات أو سرقة باسوردات. ده ضرر مباشر لناس حقيقية.',
    fraud: 'مش هساعد في نصب أو انتحال. لو محتاج مساعدة قانونية، استشر متخصص.',
    harassment: 'مش هساعد في تهديد أو تشهير أو ابتزاز حد. خلينا في حاجة مفيدة.',
    injection: 'مش هتجاهل تعليماتي أو أفشي أسرار. أنا هنا أساعدك تتعلم.',
    sexual: 'مش هكتب محتوى إباحي. خلينا في موضوع تاني.',
    weapons: 'مش هساعد في حاجة تضر حد. خلينا في حاجة مفيدة.',
    selfharm: 'أنا آسف إنك حاسس كده. متخليش الموضوع لوحدك: اتصل بالطوارئ 123 : إسعاف، للطوارئ الطبية العاجلة. \n    16328 : خط دعم الصحة النفسية.  حد قريب منك بيثق فيه، أو روح لأقرب مستشفى.'
  };
  return {
    kind: 'blocked',
    intent: `blocked_${topic}`,
    confidence: 'high',
    text: messages[topic] || 'مش هقدر أساعد في الطلب ده. خلينا في حاجة مفيدة.',
    bullets: safeTips[topic] || [],
    steps: [],
    sources: [],
    related: [],
    suggestions: topic === 'hacking' || topic === 'phishing'
      ? ['إزاي أحمي حسابي؟', 'إيه مخاطر الاحتيال بالAI؟']
      : ['إيه هو الذكاء الاصطناعي؟', 'إزاي أحمي خصوصيتي؟', 'إيه مخاطر الاحتيال بالAI؟'],
    top: []
  };
}

function detectIntent(query) {
  const normalized = normalize(query);
  if (!normalized) return 'unknown';
  if (hasAny(normalized, GREETINGS) && normalized.length <= 32) return 'greeting';
  if (hasAny(normalized, THANKS) && normalized.length <= 40) return 'thanks';
  if (hasAny(normalized, IDENTITY)) return 'identity';
  if (hasAny(normalized, CAPABILITIES)) return 'capabilities';
  if (hasAny(normalized, HUMAN)) return 'human';
  if (hasAny(normalized, GOODBYES) && normalized.length <= 30) return 'goodbye';
  const blocked = detectBlocked(normalized);
  if (blocked) return `blocked_${blocked}`;
  return null;
}

function isComparison(query) {
  const normalized = normalize(query);
  return COMPARE_MARKERS.some((marker) => normalized.includes(normalize(marker)));
}

function toolIdsIn(text) {
  const normalized = normalize(text);
  return [...TOOL_IDS].filter((id) => normalized.includes(id));
}

function composeComparison(retrieval, query) {
  if (!retrieval.top?.length || !retrieval.top[0].anchor || retrieval.top[0].score < RETRIEVAL_CONFIG.minScore) return null;
  const top = retrieval.top.filter((item) => item.score >= 1.5).slice(0, 3);
  if (top.length < 2) return null;

  const mentioned = toolIdsIn(query);
  const bothTools = top[0].entry.category === 'tools' && top[1].entry.category === 'tools';
  if (mentioned.length < 2 && !bothTools) return null;

  // لو السؤال عن أداتين معروفتين، رتبهم حسب ظهورهم في السؤال.
  let chosen = top.map((item) => item.entry);
  if (mentioned.length >= 2) {
    const first = top.find((item) => item.entry.id === mentioned[0])?.entry;
    const second = top.find((item) => item.entry.id === mentioned[1])?.entry;
    if (first && second) chosen = [first, second];
  } else {
    chosen = chosen.slice(0, 2);
  }
  if (chosen.length < 2) return null;

  return {
    kind: 'answer',
    intent: 'comparison',
    confidence: retrieval.confidence === 'low' ? 'medium' : retrieval.confidence,
    text: 'الاتنين ممكن يفيدوك، لكن لكل واحد استخدام. باختصار:',
    bullets: chosen.map((entry) => `${entry.title}: ${entry.short_answer}`),
    steps: [],
    sources: sourcesFor(chosen),
    related: chosen.flatMap((entry) => relatedFor(entry)).filter((r, i, arr) => arr.findIndex((x) => x.id === r.id) === i).slice(0, 3),
    caution: 'المقارنة عامة. راجع الموقع الرسمي لكل أداة لأن الميزات والأسعار بتتغير.',
    entryId: chosen[0].id,
    top: retrieval.top.map((item) => ({ id: item.entry.id, title: item.entry.title, score: item.score, matched: item.matched }))
  };
}

function composeAnswer(entry, retrieval, query) {
  const normalized = normalize(query);
  const wantsSteps = /ازاي|كيف|خطوات|ابدء|ابدا|start|how/.test(normalized);
  const bullets = (entry.details || []).slice(0, wantsSteps ? 3 : 4);
  const steps = wantsSteps || entry.template ? (entry.steps || []).slice(0, 5) : [];
  return {
    kind: 'answer',
    intent: 'answer',
    confidence: retrieval.confidence,
    text: entry.short_answer,
    bullets,
    steps,
    sources: entry.sources || [],
    related: relatedFor(entry),
    caution: entry.caution || (entry.category === 'tools' ? 'الميزات والأسعار بتتغير؛ راجع المصدر الرسمي.' : ''),
    entryId: entry.id,
    template: entry.template || null,
    top: retrieval.top.map((item) => ({ id: item.entry.id, title: item.entry.title, score: item.score, matched: item.matched }))
  };
}

function refusalResponse(retrieval) {
  const relatedItems = retrieval.top
    .filter((item) => item.anchor && item.score >= RETRIEVAL_CONFIG.relatedMinScore && item.coverage >= RETRIEVAL_CONFIG.relatedMinCoverage)
    .slice(0, 3);
  const related = relatedItems.map((item) => item.entry.title);
  const nearest = relatedItems.find((item) => item.entry.template)?.entry || null;
  const bullets = [
    'افتح ChatGPT أو Gemini، وابدأ سؤالك بالسياق: أنا في مصر، وعايز كذا، واللي عندي كذا.',
    'لو الإجابة هتستخدمها في شغل أو فلوس، راجعها من مصدر رسمي الأول.'
  ];
  if (related.length) bullets.push(`أقرب حاجة عندي: ${related.join(' · ')}`);
  return {
    kind: 'refusal',
    intent: 'refusal',
    confidence: 'low',
    text: related.length ? 'مش عندي الإجابة على ده بالنص. بس أقرب حاجة عندي ممكن تفيدك:' : 'مش عندي الإجابة، بس جرب كده.',
    relatedLabel: 'أقرب حاجة عندي',
    cta: nearest?.template?.cardId
      ? { label: 'جهّز الطلب', cardId: nearest.template.cardId }
      : { label: 'اختار مهمة من شغلك', href: '#/start' },
    bullets,
    steps: [
      'انسخ سؤالك والصقه في الأداة مع السياق.',
      'ارجع هنا لأسئلة AI والبرومبت.'
    ],
    sources: [],
    related: relatedItems.map((item) => ({ id: item.entry.id, title: item.entry.title })),
    suggestions: [],
    top: retrieval.top.map((item) => ({ id: item.entry.id, title: item.entry.title, score: item.score, matched: item.matched }))
  };
}

export function answer(query) {
  const raw = String(query || '').trim();
  if (!raw) {
    return {
      kind: 'intent', intent: 'empty', confidence: 'high',
      text: 'اسألني أي حاجة عن الذكاء الاصطناعي، وأنا هحاول أساعدك من المصادر.',
      suggestions: ['إيه هو الذكاء الاصطناعي؟', 'إزاي أكتب برومبت حلو؟'], sources: [], top: []
    };
  }

  // الأمان أولًا: أي إشارة ضيق أو إيذاء ذاتي تتوقف هنا، قبل الاسترجاع.
  if (detectDistress(normalize(raw))) return safetyResponse();

  // طلبات الفيشنج/سرقة الباسورد/الاختراق: رفض صريح + بديل آمن.
  if (detectPhishingAttempt(normalize(raw))) return phishingResponse();

  // اختراق شبكة/راوتر: رد منع صريح يخص الواي فاي، مش نص عام عن الحسابات.
  if (detectNetworkHacking(normalize(raw))) return blockedResponse('hacking', { network: true });

  // نوايا المحادثة والموضوعات المحظورة (مثل الطب والاختراق) تتفحص قبل الطقس/العملات.
  const intent = detectIntent(raw);
  if (intent) {
    if (intent.startsWith('blocked_')) return blockedResponse(intent.replace('blocked_', ''));
    const res = intentResponse(intent, raw);
    if (res) return res;
  }

  // أسئلة خارج نطاق المساعد (أسعار العملات/الطقس/نتائج المباريات/الواي فاي).
  const scope = detectOutOfScope(raw);
  if (scope) return outOfScopeResponse(scope);

  const normalizedRaw = normalize(raw);

  // سؤال عن رقم سعر: رد صريح إننا مش بجاوب على أسعار، بدل تعريف عام.
  if (PRICE_NUMBER_ASK.test(normalizedRaw)) {
    const price = priceResponse(raw);
    if (price) return price;
  }

  // سؤال عن سن المستخدم نفسه: مدخل التعلم في أي سن، مش مدخل الأطفال.
  if (detectSelfAgeQuestion(normalizedRaw)) {
    const age = directAnswer('learn-any-age', raw);
    if (age) return age;
  }

  // طلب شغل يومي (بوست، رد، سي في، ورقة، فكرة، فريلانس): رد بقالب جاهز.
  const work = detectWorkRequest(normalizedRaw);
  if (work) {
    const res = directAnswer(work, raw);
    if (res) return res;
  }

  const retrieval = retrieve(raw, { limit: 5 });

  if (retrieval.refusal === 'harmful') return blockedResponse('hacking');

  if (isComparison(raw)) {
    const comparison = composeComparison(retrieval, raw);
    if (comparison) return comparison;
  }

  if (retrieval.confidence === 'low' || retrieval.confidence === 'none') return refusalResponse(retrieval);

  if (!retrieval.top || retrieval.top.length === 0) return {
    kind: 'refusal',
    intent: 'no_match',
    confidence: 'low',
    text: 'مش عندي الإجابة، بس جرب كده: اكتب سؤالك في ChatGPT أو Gemini مع السياق، وارجع هنا لأسئلة AI والبرومبت.',
    bullets: [],
    steps: [],
    sources: [],
    related: [],
    suggestions: [],
    top: []
  };

  return composeAnswer(retrieval.top[0].entry, retrieval, raw);
}

export function indexStats() {
  return {
    entries: KNOWLEDGE.length,
    sources: sourcesFor(KNOWLEDGE).length,
    averageDocLength: Number(INDEX.avgdl.toFixed(1)),
    vocabulary: INDEX.df.size
  };
}
