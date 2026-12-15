// قاعدة المعرفة الأصلية للديمو · ملخصات مكتوبة خصيصًا للمشروع.
// المصادر للاقتباس والتحقق، وليست نسخًا لنصوصها.
// آخر مراجعة عامة: نوفمبر 2026.

import { WORK_ENTRIES } from './knowledge-work.js';

const S = {
  openai: { title: 'OpenAI · الموقع الرسمي', url: 'https://openai.com/', publisher: 'OpenAI', last_verified: '2026-11' },
  openaiHelp: { title: 'OpenAI Help Center', url: 'https://help.openai.com/', publisher: 'OpenAI', last_verified: '2026-11' },
  openaiPrompt: { title: 'Prompt engineering guide', url: 'https://platform.openai.com/docs/guides/prompt-engineering', publisher: 'OpenAI', last_verified: '2026-11' },
  openaiSafety: { title: 'Safety best practices', url: 'https://platform.openai.com/docs/guides/safety-best-practices', publisher: 'OpenAI', last_verified: '2026-11' },
  openaiEvals: { title: 'OpenAI Evals', url: 'https://platform.openai.com/docs/guides/evals', publisher: 'OpenAI', last_verified: '2026-11' },
  openaiPricing: { title: 'OpenAI API Pricing', url: 'https://openai.com/api/pricing/', publisher: 'OpenAI', last_verified: '2026-11' },
  openaiPrivacy: { title: 'OpenAI Privacy Policy', url: 'https://openai.com/policies/privacy-policy/', publisher: 'OpenAI', last_verified: '2026-11' },
  openaiFineTuning: { title: 'OpenAI Fine-tuning', url: 'https://platform.openai.com/docs/guides/fine-tuning', publisher: 'OpenAI', last_verified: '2026-11' },
  openaiTokenizer: { title: 'OpenAI Tokenizer', url: 'https://platform.openai.com/tokenizer', publisher: 'OpenAI', last_verified: '2026-11' },
  openaiImages: { title: 'OpenAI · Image generation guide', url: 'https://platform.openai.com/docs/guides/images', publisher: 'OpenAI', last_verified: '2026-11' },
  openaiSora: { title: 'OpenAI Sora', url: 'https://openai.com/sora/', publisher: 'OpenAI', last_verified: '2026-11' },
  googleVeo: { title: 'Google DeepMind · Veo', url: 'https://deepmind.google/models/veo/', publisher: 'Google DeepMind', last_verified: '2026-11' },
  adobeFirefly: { title: 'Adobe Firefly', url: 'https://www.adobe.com/products/firefly.html', publisher: 'Adobe', last_verified: '2026-11' },
  anthropic: { title: 'Anthropic · الموقع الرسمي', url: 'https://www.anthropic.com/', publisher: 'Anthropic', last_verified: '2026-11' },
  anthropicPrompt: { title: 'Prompt engineering overview', url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview', publisher: 'Anthropic', last_verified: '2026-11' },
  anthropicAgents: { title: 'Building effective agents', url: 'https://www.anthropic.com/research/building-effective-agents', publisher: 'Anthropic', last_verified: '2026-11' },
  anthropicPricing: { title: 'Anthropic Pricing', url: 'https://www.anthropic.com/pricing', publisher: 'Anthropic', last_verified: '2026-11' },
  anthropicPrivacy: { title: 'Anthropic Privacy Policy', url: 'https://www.anthropic.com/legal/privacy', publisher: 'Anthropic', last_verified: '2026-11' },
  gemini: { title: 'Gemini · الموقع الرسمي', url: 'https://gemini.google.com/', publisher: 'Google', last_verified: '2026-11' },
  googleAI: { title: 'Google AI', url: 'https://ai.google/', publisher: 'Google', last_verified: '2026-11' },
  googlePrompt: { title: 'Gemini prompting strategies', url: 'https://ai.google.dev/gemini-api/docs/prompting-strategies', publisher: 'Google', last_verified: '2026-11' },
  geminiPricing: { title: 'Gemini API Pricing', url: 'https://ai.google.dev/gemini-api/docs/pricing', publisher: 'Google', last_verified: '2026-11' },
  googlePrivacy: { title: 'Google My Activity', url: 'https://myactivity.google.com/', publisher: 'Google', last_verified: '2026-11' },
  copilot: { title: 'Microsoft Copilot', url: 'https://www.microsoft.com/en-us/microsoft-copilot', publisher: 'Microsoft', last_verified: '2026-11' },
  microsoftPrivacy: { title: 'Microsoft Privacy', url: 'https://privacy.microsoft.com/', publisher: 'Microsoft', last_verified: '2026-11' },
  perplexity: { title: 'Perplexity', url: 'https://www.perplexity.ai/', publisher: 'Perplexity', last_verified: '2026-11' },
  notebooklm: { title: 'NotebookLM', url: 'https://notebooklm.google.com/', publisher: 'Google', last_verified: '2026-11' },
  lovable: { title: 'Lovable', url: 'https://lovable.dev/', publisher: 'Lovable', last_verified: '2026-11' },
  bolt: { title: 'Bolt', url: 'https://bolt.new/', publisher: 'StackBlitz', last_verified: '2026-11' },
  replit: { title: 'Replit', url: 'https://replit.com/', publisher: 'Replit', last_verified: '2026-11' },
  n8n: { title: 'n8n', url: 'https://n8n.io/', publisher: 'n8n', last_verified: '2026-11' },
  mcp: { title: 'Model Context Protocol', url: 'https://modelcontextprotocol.io/', publisher: 'MCP', last_verified: '2026-11' },
  wipo: { title: 'WIPO · AI and Intellectual Property', url: 'https://www.wipo.int/about-ip/en/frontier_technologies/ai.html', publisher: 'WIPO', last_verified: '2026-11' },
  nist: { title: 'NIST AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework', publisher: 'NIST', last_verified: '2026-11' },
  unesco: { title: 'UNESCO · Recommendation on the Ethics of AI', url: 'https://www.unesco.org/en/artificial-intelligence/recommendation-ethics', publisher: 'UNESCO', last_verified: '2026-11' },
  wef: { title: 'WEF · Future of Jobs Report 2025', url: 'https://www.weforum.org/publications/the-future-of-jobs-report-2025/', publisher: 'World Economic Forum', last_verified: '2026-11' },
  ragPaper: { title: 'Lewis et al. · Retrieval-Augmented Generation (arXiv)', url: 'https://arxiv.org/abs/2005.11401', publisher: 'arXiv', last_verified: '2026-11' },
  hallucinationPaper: { title: 'Survey on Hallucination in Natural Language Generation (arXiv)', url: 'https://arxiv.org/abs/2202.03629', publisher: 'arXiv', last_verified: '2026-11' },
  owasp: { title: 'OWASP Top 10 for LLM Applications', url: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/', publisher: 'OWASP', last_verified: '2026-11' },
  mcit: { title: 'وزارة الاتصالات وتكنولوجيا المعلومات · مصر', url: 'https://mcit.gov.eg/', publisher: 'MCIT Egypt', last_verified: '2026-11' },
  unicef: { title: 'UNICEF · AI for Children', url: 'https://www.unicef.org/globalinsight/reports/policy-guidance-ai-children', publisher: 'UNICEF', last_verified: '2026-11' },
  cbe: { title: 'البنك المركزي المصري · التوعية المصرفية', url: 'https://www.cbe.org.eg/', publisher: 'Central Bank of Egypt', last_verified: '2026-11' },
  metaDev: { title: 'Meta for Developers', url: 'https://developers.facebook.com/', publisher: 'Meta', last_verified: '2026-11' },
  xDev: { title: 'X Developer Platform', url: 'https://developer.x.com/', publisher: 'X', last_verified: '2026-11' },
  eff: { title: 'EFF · Privacy', url: 'https://www.eff.org/issues/privacy', publisher: 'EFF', last_verified: '2026-11' }
};

export const KNOWLEDGE = [
  {
    id: 'what-is-ai',
    title: 'إيه هو الذكاء الاصطناعي؟',
    aliases: ['الذكاء الاصطناعي', 'AI', 'ذكاء صناعي', 'يعني إيه AI', 'يعني ايه ذكاء اصطناعي', 'what is ai', 'what is artificial intelligence'],
    keywords: ['تعريف', 'أساسيات', 'برنامج', 'بيتعلم', 'بيانات', 'أمثلة'],
    category: 'basics',
    short_answer: 'الذكاء الاصطناعي هو برنامج بيتعلم من بيانات كتير ويستخدمها في مهام زي الفهم والتلخيص والتوليد. مش روبوت ومش سحر، وأحيانًا بيغلط.',
    details: [
      'بيتعلم أنماط من أمثلة كتير، مش بيحفظ قواعد ثابتة.',
      'منه أنظمة بسيطة زي اقتراحات البحث، ومنه نماذج توليدية زي ChatGPT.',
      'بيبني توقعات، فممكن يطلع نتيجة شكلها معقول لكن مضمونها غلط.'
    ],
    sources: [S.openai, S.unesco],
    related: ['generative-ai', 'llm', 'hallucination'],
    last_verified: '2026-11'
  },
  {
    id: 'generative-ai',
    title: 'الذكاء الاصطناعي التوليدي',
    aliases: ['AI توليدي', 'توليدي', 'generative AI', 'بيولد صور', 'بيولد نص'],
    keywords: ['توليد', 'نص', 'صورة', 'صوت', 'كود', 'محتوى'],
    category: 'basics',
    short_answer: 'الذكاء الاصطناعي التوليدي نوع بيطلع محتوى جديد: نص، صورة، صوت، أو كود. بيشتغل بالتوقع، مش بالبحث عن إجابة جاهزة.',
    details: [
      'مناسب للمسودات والأفكار وإعادة الصياغة، مش للحقائق النهائية.',
      'كل نتيجة بتتولد من جديد، فممكن تختلف في كل مرة.',
      'جودة الناتج بتعتمد على الطلب، والمصدر، والأداة.'
    ],
    sources: [S.openai, S.googleAI],
    related: ['llm', 'what-is-ai', 'copyright'],
    last_verified: '2026-11'
  },
  {
    id: 'llm',
    title: 'إيه هو الـLLM؟',
    aliases: ['LLM', 'نموذج لغوي', 'large language model', 'token', 'context window', 'توكن', 'كونتكست'],
    keywords: ['نموذج', 'لغة', 'توقع', 'توكن', 'سياق', 'نافذة'],
    category: 'basics',
    short_answer: 'الـLLM (نموذج لغوي كبير) برنامج بيتدرب على كم كبير من النصوص ويتوقع الجزء اللي بعده. ده اللي بيخليه يكتب ويجاوب.',
    details: [
      'الـToken هو قطعة صغيرة من النص؛ التكلفة والحدود بتتحسب بيها.',
      'الـContext window هو قد إيه النموذج يقدر يشوف من كلام وملفات في المرة.',
      'النموذج مش قاعدة بيانات؛ ممكن ينسى أو يخلط بين معلومات.'
    ],
    sources: [S.openaiTokenizer, S.anthropic],
    related: ['hallucination', 'rag', 'fine-tuning'],
    last_verified: '2026-11'
  },
  {
    id: 'hallucination',
    title: 'الهلوسة في الذكاء الاصطناعي',
    aliases: ['هلوسة', 'هلوسه', 'بيألف', 'بيخترع', 'معلومات غلط', 'hallucination', 'بيقول حاجات غلط'],
    keywords: ['غلط', 'ثقة', 'مصادر', 'تحقق', 'حقائق', 'معلومات', 'hallucination'],
    category: 'basics',
    short_answer: 'الهلوسة هي إن النموذج يطلع معلومة غلط بثقة. سببها إنه بيتوقع نص معقول، مش بيدور في قاعدة حقائق.',
    details: [
      'بتحصل أكتر في الأرقام والتواريخ والأسماء والاقتباسات.',
      'قللها بمصادر محددة، واطلب اقتباس، واستخدم أداة بترجع مصادر.',
      'راجع أي معلومة مهمة من المصدر الأصلي قبل الاعتماد عليها.'
    ],
    sources: [S.hallucinationPaper, S.openaiSafety],
    related: ['rag', 'prompt-evaluation', 'ai-limits'],
    last_verified: '2026-11'
  },
  {
    id: 'ai-vs-search',
    title: 'الفرق بين AI والبحث',
    aliases: ['AI ولا جوجل', 'بحث', 'Google', 'فرق بين AI والبحث', 'محرك بحث'],
    keywords: ['بحث', 'جوجل', 'مصادر', 'معلومات حديثة', 'مقارنة'],
    category: 'basics',
    short_answer: 'البحث زي Google بيلاقي صفحات موجودة؛ الـAI بيكتب إجابة جديدة. للأسئلة اللي محتاجة مصدر حديث، استخدم البحث أو أداة بترجع مصادر.',
    details: [
      'البحث أفضل للأحداث الحالية والأسعار والروابط الرسمية.',
      'الـAI أفضل للشرح والتلخيص وتوليد الأفكار.',
      'أفضل نتيجة غالبًا بتيجي من الجمع بين الاتنين: اسأل AI، ثم تحقق بالبحث.'
    ],
    sources: [S.perplexity, S.openai],
    related: ['perplexity', 'hallucination', 'research'],
    last_verified: '2026-11'
  },
  {
    id: 'ai-limits',
    title: 'حدود الذكاء الاصطناعي',
    aliases: ['عيوب AI', 'مش شاطر', 'حدود', 'AI بيفهم', 'مشاعر', 'هل AI بيفهم'],
    keywords: ['حدود', 'ضعف', 'حساب', 'أحداث', 'مشاعر', 'وعي'],
    category: 'basics',
    short_answer: 'الـAI شاطر في التلخيص والصياغة والأفكار، وضعيف في الحسابات الدقيقة والأحداث اللحظية والطب والقانون والفلوس. دايمًا راجع.',
    details: [
      'مش بيفهم زي الإنسان ومش عنده مشاعر أو وعي.',
      'معلوماته ممكن تكون قديمة أو ناقصة حسب الأداة.',
      'في القرارات المهمة، لازم متخصص وإنسان مسؤول.'
    ],
    sources: [S.unesco, S.nist],
    related: ['hallucination', 'medical-legal-financial', 'agi-hype'],
    last_verified: '2026-11'
  },
  {
    id: 'agi-hype',
    title: 'AGI والوعود الكبيرة',
    aliases: ['AGI', 'ذكاء عام', 'أذكى من الإنسان', 'مستقبل AI'],
    keywords: ['AGI', 'عام', 'مستقبل', 'وعود', 'مبالغة'],
    category: 'basics',
    short_answer: 'AGI يعني نظام يقدر يعمل أي مهمة ذهنية زي الإنسان. ده لسه هدف ونقاش، مش حاجة متاحة دلوقتي. خليك حذر من الوعود الكبيرة.',
    details: [
      'التعريفات مختلفة، ومفيش اتفاق علمي على موعد الوصول.',
      'الأنظمة الحالية قوية في مهام محددة، مش في كل حاجة.',
      'الأهم دلوقتي: تستخدم الأدوات المتاحة بأمان وتتعلم مهارات التحقق.'
    ],
    sources: [S.anthropic, S.openai],
    related: ['ai-limits', 'what-is-ai', 'jobs'],
    last_verified: '2026-11'
  },
  {
    id: 'bias',
    title: 'التحيز في الذكاء الاصطناعي',
    aliases: ['تحيز', 'ظلم', 'bias', 'عنصرية', 'تمييز', 'يظلم', 'فئة', 'فئات'],
    keywords: ['تحيز', 'عدالة', 'بيانات', 'فئات', 'تمييز', 'ظلم', 'يظلم', 'فئه'],
    category: 'basics',
    short_answer: 'التحيز في الـAI معناه إنه يطلع نتائج غير عادلة لفئة معينة، بسبب بيانات التدريب أو قرارات التصميم.',
    details: [
      'ممكن يظهر في اللهجة والجنس واللون والوظيفة.',
      'مش دايمًا واضح؛ لازم تختبر حالات مختلفة وتسأل مين اتأثر.',
      'المراجعة البشرية والتنويع في البيانات بيقللوا المخاطر.'
    ],
    sources: [S.nist, S.unesco],
    related: ['ai-limits', 'human-in-the-loop', 'disclosure'],
    last_verified: '2026-11'
  },
  {
    id: 'privacy',
    title: 'الخصوصية مع أدوات AI',
    aliases: ['خصوصية', 'privacy', 'بياناتي', 'أمان', 'بيستخدم كلامي', 'أشارك بياناتي', 'شارك بياناتك', 'باسورد', 'كلمة السر', 'أحمي حسابي', 'احمي حسابي'],
    keywords: ['خصوصية', 'بيانات', 'بياناتي', 'تدريب', 'حذف', 'إعدادات', 'أشارك', 'شارك', 'privacy', 'باسورد', 'كلمة السر', 'حساب'],
    category: 'safety',
    short_answer: 'متشاركش بيانات حساسة زي الرقم القومي أو العنوان أو الصور الخاصة أو كلمات المرور أو OTP مع أدوات AI. استخدم إعدادات الخصوصية واقرأ سياسة كل أداة.',
    details: [
      'بعض الخطط بتستخدم المحادثات في التدريب، وبعضها لأ؛ راجع الإعدادات.',
      'في الشغل، استخدم نسخة المؤسسة لو متاحة، مش الحساب الشخصي.',
      'في مصر، قانون حماية البيانات الشخصية رقم 151 لسنة 2020 بينظم التعامل مع البيانات.'
    ],
    sources: [S.openaiPrivacy, S.anthropicPrivacy, S.microsoftPrivacy, S.mcit],
    related: ['scams', 'medical-legal-financial', 'children'],
    last_verified: '2026-11'
  },
  {
    id: 'copyright',
    title: 'حقوق النشر والـAI',
    aliases: ['حقوق نشر', 'copyright', 'ملكية', 'ملكي', 'الصور ملكي', 'صور', 'نسخ'],
    keywords: ['حقوق', 'ملكية', 'ملكي', 'صور', 'صورة', 'استخدام تجاري', 'نسخ', 'ترخيص', 'توليد'],
    category: 'safety',
    short_answer: 'حقوق استخدام ناتج الـAI مش بسيطة وبتختلف حسب الأداة والبلد. متفترضش إن أي صورة أو نص ملكك؛ راجع شروط الأداة ومتنسخش محتوى محمي.',
    details: [
      'شروط الاستخدام بتحدد الاستخدام التجاري وإعادة التوزيع.',
      'تقليد أسلوب فنان أو علامة تجارية ممكن يكون مخاطرة قانونية.',
      'للمشاريع المهمة، استشر محامي متخصص في الملكية الفكرية.'
    ],
    sources: [S.wipo, S.openai],
    related: ['deepfakes', 'disclosure', 'chatgpt'],
    last_verified: '2026-11'
  },
  {
    id: 'deepfakes',
    title: 'الديب فيك',
    aliases: ['ديب فيك', 'deepfake', 'فيديو مفبرك', 'صوت مفبرك', 'تزييف', 'مفبرك'],
    keywords: ['تزييف', 'فيديو', 'صوت', 'تحقق', 'احتيال', 'مفبرك', 'كشف'],
    category: 'safety',
    short_answer: 'الديب فيك هو صورة أو صوت أو فيديو متصنع بالـAI. ممكن يكون ترفيه، لكن ممكن يكون احتيال أو تشهير. شكّك وتحقق من المصدر الأصلي.',
    details: [
      'دور على تفاصيل غريبة في الإضاءة والأيدي والصوت.',
      'تحقق من الحساب الرسمي أو مصدر تاني مستقل.',
      'متشاركش المحتوى المشكوك فيه؛ بلغ عنه.'
    ],
    sources: [S.unesco, S.wipo],
    related: ['scams', 'disclosure', 'privacy'],
    last_verified: '2026-11'
  },
  {
    id: 'ai-images',
    title: 'توليد الصور بالذكاء الاصطناعي',
    aliases: ['اعمل صور بالذكاء الاصطناعي', 'إزاي أعمل صور بالAI', 'ازاي اعمل صور', 'توليد صور', 'صور بالAI', 'AI images', 'midjourney', 'dall-e', 'dalle', 'imagen', 'firefly', 'ميدجورني'],
    keywords: ['صور', 'صورة', 'توليد', 'وصف', 'برومبت', 'ستايل', 'إضاءة', 'مقاس', 'أدوات', 'حقوق', 'استخدام تجاري'],
    category: 'generative',
    short_answer: 'تقدر تعمل صور بالـAI بأدوات زي ChatGPT (DALL·E) أو Midjourney أو Adobe Firefly. ابدأ بوصف واضح: الموضوع، الأسلوب، الإضاءة، والمقاس. جرّب كذا نسخة، وراجع الحقوق قبل الاستخدام التجاري.',
    details: [
      'الأداة بتحوّل وصف نصي لصورة، مش بتفهم نيتك لوحدها.',
      'الوصف الحلو يحدد الموضوع + الأسلوب (واقعي/رسم) + الإضاءة + زاوية الكاميرا + المقاس.',
      'مثال: «صورة واقعية لكوب قهوة على ترابيزة خشب، إضاءة نافذة دافئة، خلفية ضبابية، مقاس مربع».',
      'ممكن تحتاج تعديل أو تكبير جودة أو إزالة عناصر بعد التوليد.',
      'متستخدمش صورة شخص حقيقي أو علامة تجارية بدون موافقة، وراجع شروط الاستخدام.'
    ],
    steps: [
      'اختار أداة مناسبة للصور (ChatGPT/DALL·E أو Midjourney أو Firefly).',
      'اكتب وصف فيه الموضوع والأسلوب والإضاءة والمقاس.',
      'اطلب 3-4 نسخ بزوايا مختلفة، واختار الأقرب.',
      'عدّل الوصف أو استخدم أدوات التحرير لإصلاح التفاصيل.',
      'راجع حقوق الاستخدام قبل النشر أو البيع.'
    ],
    sources: [S.openaiImages, S.adobeFirefly],
    related: ['generative-ai', 'prompt-basics', 'copyright'],
    caution: 'الاستخدام التجاري وحقوق الصور بيختلفوا حسب الأداة والبلد؛ راجع الشروط الرسمية.',
    last_verified: '2026-11'
  },
  {
    id: 'ai-video',
    title: 'توليد الفيديو بالذكاء الاصطناعي',
    aliases: ['اعمل فيديو بالAI', 'إزاي أعمل فيديو بالذكاء الاصطناعي', 'ازاي اعمل فيديو', 'توليد فيديو', 'فيديو بالAI', 'AI video', 'sora', 'veo', 'runway', 'فيديو AI'],
    keywords: ['فيديو', 'مقطع', 'توليد', 'مشهد', 'حركة', 'كاميرا', 'إضاءة', 'أدوات', 'حقوق', 'موافقة'],
    category: 'generative',
    short_answer: 'تقدر تعمل فيديو قصير بالـAI بأدوات زي Sora أو Veo أو Runway. ابدأ بمشهد 5–10 ثواني، وحدد الحركة والكاميرا والإضاءة. راجع الجودة والحقوق، ومتستخدمش أشخاص حقيقيين بدون موافقة.',
    details: [
      'أدوات الفيديو بتحوّل وصف أو صورة لمقطع قصير؛ مش بديل عن مونتاج كامل.',
      'الوصف الحلو يحدد المشهد، حركة الكاميرا، الإضاءة، ومدة المقطع.',
      'مثال: «مشهد سينمائي 5 ثواني لطفل بيجري في شارع مصري وقت الغروب، كاميرا بتتحرك ببطء، إضاءة دافئة».',
      'الجودة ممكن تتأثر في الأيدي والنصوص والحركة السريعة، فجرّب أكتر من نسخة.',
      'راجع الحقوق والعلامة المائية والتكلفة، ومتستخدمش وجه أو صوت شخص حقيقي بدون موافقة.'
    ],
    steps: [
      'اختار أداة فيديو مناسبة (Sora أو Veo أو Runway).',
      'اكتب مشهد قصير: المكان، الشخص/العنصر، الحركة، الكاميرا، والإضاءة.',
      'اطلب نسختين أو ثلاثة، وقارن الاستمرارية والتفاصيل.',
      'اختار أفضل نسخة، وعدّلها في تطبيق مونتاج لو محتاج.',
      'راجع الحقوق والاستخدام التجاري قبل النشر.'
    ],
    sources: [S.openaiSora, S.googleVeo],
    related: ['ai-images', 'deepfakes', 'copyright'],
    caution: 'جودة الفيديو ومدته وتكلفته بتختلف حسب الأداة؛ راجع المصدر الرسمي.',
    last_verified: '2026-11'
  },
  {
    id: 'jobs',
    title: 'الـAI والشغل',
    aliases: ['شغلي', 'وظائف', 'مستقبل الشغل', 'jobs', 'بطالة'],
    keywords: ['وظائف', 'مهارات', 'أتمتة', 'مستقبل', 'تدريب'],
    category: 'basics',
    short_answer: 'الـAI غالبًا هيغير شغل أكتر ما هيشيله بالكامل. المهارات المهمة: استخدام الأدوات، التحقق، التفكير النقدي، والتواصل.',
    details: [
      'المهام المتكررة هي الأكثر عرضة للأتمتة، مش الوظيفة كلها.',
      'المهارات الهجينة (تخصصك + AI) بتبقى أقوى.',
      'اتعلم workflow كامل، مش أداة واحدة.'
    ],
    sources: [S.wef, S.unesco],
    related: ['agi-hype', 'cv-email', 'prompt-basics'],
    last_verified: '2026-11'
  },
  {
    id: 'arabic-support',
    title: 'الـAI واللغة العربية',
    aliases: ['مصري', 'عامية', 'عربي', 'arabic', 'بيفهم مصري', 'لهجة', 'يرد', 'رد'],
    keywords: ['عربي', 'عامية', 'لهجة', 'ترجمة', 'فصحى', 'يرد', 'رد'],
    category: 'basics',
    short_answer: 'الموديلات الكبيرة بتتعامل مع العربي، لكن جودة العامية المصرية بتختلف من أداة للتانية. اختبر بنفسك واطلب إعادة صياغة لو الرد فصحى زيادة.',
    details: [
      'الكتابة بالعامية في الطلب بتساعد، لكن ممكن تحتاج أمثلة.',
      'المصطلحات التقنية بالإنجليزي غالبًا أوضح للموديل.',
      'الصوت العربي متاح بس جودته بتختلف حسب الأداة والجهاز.'
    ],
    sources: [S.openai, S.googleAI, S.anthropic],
    related: ['prompt-context', 'prompt-examples', 'chatgpt'],
    last_verified: '2026-11'
  },
  {
    id: 'rag',
    title: 'إيه هو RAG؟',
    aliases: ['RAG', 'استرجاع', 'مصادر', 'retrieval', 'إجابات موثوقة'],
    keywords: ['استرجاع', 'مصادر', 'توليد', 'هلوسة', 'قاعدة معرفة'],
    category: 'basics',
    short_answer: 'RAG يعني إن الأداة تدور في مصادر موثوقة الأول، وبعدين تجاوب بناءً عليها. ده بيقلل الهلوسة ويخلي فيه مصادر، لكنه مش ضمان 100%.',
    details: [
      'بيتكون من استرجاع (Retrieval) + توليد (Generation).',
      'مناسب للمستندات الخاصة والمعلومات المتجددة.',
      'جودته بتعتمد على جودة المصادر والتقطيع والترتيب.'
    ],
    sources: [S.ragPaper, S.openai],
    related: ['hallucination', 'prompt-evaluation', 'notebooklm'],
    last_verified: '2026-11'
  },
  {
    id: 'fine-tuning',
    title: 'إيه هو Fine-tuning؟',
    aliases: ['fine-tuning', 'فاين تيونينج', 'تدريب إضافي', 'تخصيص الموديل'],
    keywords: ['تدريب', 'تخصيص', 'بيانات', 'أسلوب', 'مهمة'],
    category: 'basics',
    short_answer: 'Fine-tuning يعني تدريب الموديل على أمثلة إضافية عشان يتخصص في أسلوب أو مهمة. مش أول حل؛ جرب البرومبت وRAG الأول.',
    details: [
      'مناسب للأسلوب والتنسيق المتكرر، مش لإضافة حقائق جديدة.',
      'محتاج بيانات نظيفة وتكلفة ووقت واختبار.',
      'ممكن يعمل Overfitting لو البيانات قليلة أو غير متنوعة.'
    ],
    sources: [S.openaiFineTuning, S.googleAI],
    related: ['rag', 'prompt-basics', 'llm'],
    last_verified: '2026-11'
  },
  {
    id: 'cost',
    title: 'تكلفة استخدام الـAI',
    aliases: ['سعر', 'أسعار', 'تكلفة', 'فلوس', 'مجاني', 'اشتراك', 'price', 'نسخة مجانية', 'مجانية'],
    keywords: ['سعر', 'تكلفة', 'مجاني', 'مجانية', 'اشتراك', 'API', 'حدود', 'نسخة', 'free', 'price'],
    category: 'basics',
    short_answer: 'استخدام الـAI ممكن يكون مجاني أو مدفوع حسب الأداة والاستخدام. الأسعار بتتغير، وخطط الاشتراك غير تكلفة الـAPI.',
    details: [
      'الخطط المجانية غالبًا ليها حدود في الاستخدام أو الميزات.',
      'الصور والصوت والملفات الطويلة بتكلف أكتر من النص العادي.',
      'راجع صفحة الأسعار الرسمية قبل أي قرار شراء.'
    ],
    sources: [S.openaiPricing, S.anthropicPricing, S.geminiPricing],
    related: ['chatgpt', 'llm', 'fine-tuning'],
    last_verified: '2026-11'
  },
  {
    id: 'prompt-definition',
    title: 'برومبت: تعريف',
    aliases: ['يعني ايه برومبت', 'يعني إيه برومبت', 'ما هو البرومبت', 'تعريف البرومبت', 'what is prompt'],
    keywords: ['تعريف', 'برومبت', 'prompt', 'تعليمات', 'أداة'],
    category: 'prompting',
    definition: true,
    short_answer: 'البرومبت هو الطلب أو التعليمات اللي بتكتبها لأداة AI عشان تنفذ مهمة. لما يكون واضح ومحدد، الناتج بيبقى أقرب للي عايزه.',
    details: [
      'البرومبت مش سؤال في امتحان؛ هو تعليمات بتوجه الأداة.',
      'بيشمل غالبًا: الهدف، السياق، شكل الناتج، والقيود.',
      'البرومبت الواضح بيقلل التخمين، لكنه مش ضمان إن الناتج صح.',
      'تقدر تطوره بالتعديل وطلب بدائل ونقد.'
    ],
    sources: [S.openaiPrompt, S.anthropicPrompt],
    related: ['prompt-basics', 'prompt-context', 'prompt-format'],
    last_verified: '2026-11'
  },
  {
    id: 'prompt-basics',
    title: 'أساسيات البرومبت',
    aliases: ['برومبت', 'prompt', 'أوامر', 'هندسة الأوامر', 'إزاي أكتب برومبت', 'طلب'],
    keywords: ['برومبت', 'هدف', 'سياق', 'شكل', 'قيود', 'وضوح'],
    category: 'prompting',
    short_answer: 'البرومبت الحلو فيه 4 حاجات: هدف واضح، سياق، شكل الناتج، وقيود. كل ما تكون محدد، الناتج يبقى أقرب للي عايزه.',
    details: [
      'الهدف: إيه بالظبط اللي عايزه؟',
      'السياق: لمين، ليه، وإيه الخلفية؟',
      'الشكل: نقاط، جدول، عدد كلمات، لغة.',
      'القيود: النبرة، ممنوع إيه، لازم يكون فيه إيه.'
    ],
    steps: [
      'اكتب المهمة في جملة واحدة.',
      'حدد الجمهور والهدف.',
      'اطلب شكل محدد (نقاط/جدول/عدد كلمات).',
      'حدد النبرة والقيود.',
      'راجع الرد واطلب تعديل.'
    ],
    sources: [S.openaiPrompt, S.anthropicPrompt, S.googlePrompt],
    related: ['prompt-context', 'prompt-format', 'prompt-iteration'],
    last_verified: '2026-11'
  },
  {
    id: 'prompt-context',
    title: 'السياق في البرومبت',
    aliases: ['سياق', 'context', 'خلفية', 'معلومات مهمة', 'لمين'],
    keywords: ['سياق', 'جمهور', 'هدف', 'خلفية', 'أمثلة'],
    category: 'prompting',
    short_answer: 'السياق هو الخلفية اللي بتديها للموديل: لمين بتكتب، إيه المشكلة، إيه اللي اتجرب قبل كده، وإيه الأمثلة.',
    details: [
      'قول لمين الرد: عميل، مدير، طالب، جمهور سوشيال.',
      'قول الهدف: إقناع، شرح، تلخيص، بيع.',
      'الصق نصًا أو مثالًا بدل ما توصف من غير داعي.',
      'اطلب من الموديل يسألك لو السياق ناقص.'
    ],
    sources: [S.anthropicPrompt, S.openaiPrompt],
    related: ['prompt-basics', 'prompt-examples', 'arabic-support'],
    last_verified: '2026-11'
  },
  {
    id: 'prompt-role',
    title: 'الدور في البرومبت',
    aliases: ['دور', 'role', 'خبير', 'شخصية', 'زي خبير', 'كخبير'],
    keywords: ['دور', 'خبير', 'نبرة', 'عمق', 'شخصية', 'role'],
    category: 'prompting',
    short_answer: 'ممكن تديله دور زي خبير تسويق أو مدرس أو محرر عشان يضبط النبرة والعمق. الدور مساعد، مش سحر.',
    details: [
      'الدور الأفضل يكون مرتبط بالمهمة، مش عام.',
      'حدد الجمهور والهدف مع الدور، مش الدور لوحده.',
      'جرب دورين وقارن الناتج.'
    ],
    sources: [S.openaiPrompt, S.anthropicPrompt],
    related: ['prompt-basics', 'prompt-context', 'prompt-iteration'],
    last_verified: '2026-11'
  },
  {
    id: 'prompt-format',
    title: 'تحديد شكل الناتج',
    aliases: ['شكل الناتج', 'format', 'جدول', 'نقاط', 'طول الرد'],
    keywords: ['شكل', 'جدول', 'نقاط', 'طول', 'لغة', 'تنسيق'],
    category: 'prompting',
    short_answer: 'حدد شكل الناتج: جدول، نقاط، عدد كلمات، لغة، نبرة. ده بيقلل الردود الطويلة أو غير المنظمة.',
    details: [
      'اطلب عدد عناصر واضح: 3 أفكار، 5 نقاط، 80 كلمة.',
      'لو محتاج جدول، حدد الأعمدة.',
      'اطلب نسخة قصيرة ونسخة مفصلة للمقارنة.'
    ],
    sources: [S.openaiPrompt, S.googlePrompt],
    related: ['prompt-basics', 'prompt-constraints', 'prompt-iteration'],
    last_verified: '2026-11'
  },
  {
    id: 'prompt-examples',
    title: 'الأمثلة في البرومبت',
    aliases: ['أمثلة', 'few-shot', 'قلد أسلوبي', 'مثال', 'أسلوب', 'يقلد', 'أسلوبي'],
    keywords: ['أمثلة', 'أسلوب', 'few-shot', 'نماذج', 'تقليد', 'يقلد', 'أسلوبي', 'example'],
    category: 'prompting',
    short_answer: 'أقوى طريقة تتحكم في الأسلوب هي تديله 2-3 أمثلة. قول له: دي أمثلة للشكل اللي عايزه، اتبع نفس الأسلوب.',
    details: [
      'الأمثلة توضح الشكل والنبرة والطول.',
      'غطي حالات مختلفة، مش حالة واحدة.',
      'متكترش أمثلة متناقضة؛ هتلخبط الناتج.'
    ],
    sources: [S.openaiPrompt, S.anthropicPrompt],
    related: ['prompt-context', 'prompt-iteration', 'arabic-support'],
    last_verified: '2026-11'
  },
  {
    id: 'prompt-iteration',
    title: 'تطوير البرومبت',
    aliases: ['تعديل', 'iterate', 'الرد وحش', 'أحسن الرد', 'تطوير', 'أطور', 'تطوير البرومبت'],
    keywords: ['تعديل', 'نقد', 'بدائل', 'نسخ', 'تحسين', 'تطوير', 'أطور', 'iteration'],
    category: 'prompting',
    short_answer: 'أول رد غالبًا مسودة. اطلب نقد، تعديل، بدائل، أو نسخة أقصر. كرر لحد ما توصل للشكل المناسب.',
    details: [
      'اطلب من الموديل يقيّم رده بنفسه ويقول الناقص.',
      'اطلب 3 نسخ بأساليب مختلفة واختار.',
      'عدّل يدويًا في النهاية؛ أنت المسؤول عن الناتج.'
    ],
    steps: [
      'اطلب تقييم الرد من 10.',
      'حدد نقاط التعديل.',
      'اطلب نسخة معدلة.',
      'قارن بين نسختين.',
      'اختار وعدّل يدويًا.'
    ],
    sources: [S.openaiPrompt, S.anthropicPrompt],
    related: ['prompt-basics', 'prompt-evaluation', 'prompt-examples'],
    last_verified: '2026-11'
  },
  {
    id: 'prompt-constraints',
    title: 'القيود في البرومبت',
    aliases: ['قيود', 'نبرة', 'ممنوع', 'لازم', 'constraints', 'كلام'],
    keywords: ['قيود', 'نبرة', 'طول', 'ممنوع', 'لازم', 'كلام', 'الردود العامة', 'constraints'],
    category: 'prompting',
    short_answer: 'القيود هي الحدود: الطول، النبرة، اللغة، ممنوع إيه، لازم يكون فيه إيه. بتمنع الردود العامة.',
    details: [
      'حدد النبرة: رسمية، ودودة، مباشرة، فكاهية.',
      'حدد الممنوع: متذكرش أسعار، متستخدمش كلام سلبي.',
      'حدد الإلزامي: لازم يكون فيه CTA أو مثال.'
    ],
    sources: [S.openaiPrompt],
    related: ['prompt-format', 'prompt-basics', 'social-content'],
    last_verified: '2026-11'
  },
  {
    id: 'prompt-evaluation',
    title: 'تقييم ناتج الـAI',
    aliases: ['تقييم', 'أتأكد', 'evaluation', 'إزاي أعرف إنه صح', 'معايير', 'أقيّم', 'اقيم'],
    keywords: ['تقييم', 'معايير', 'صحة', 'وضوح', 'مراجعة', 'أقيّم', 'اقيم', 'evaluation'],
    category: 'prompting',
    short_answer: 'عشان تقيّم ناتج الـAI: حدد معايير قبل ما تبدأ (صحة، وضوح، اكتمال، نبرة)، واختبر على حالات مختلفة، ومتثقش في إحساسك بس.',
    details: [
      'حط Rubric بسيط: 1-5 لكل معيار.',
      'راجع الحقائق والأرقام من مصدر خارجي.',
      'جرب حالات حافة (نص ناقص، لغة مختلفة، طلب غامض).',
      'خلي إنسان يراجع في القرارات المهمة.'
    ],
    sources: [S.openaiEvals, S.anthropicPrompt],
    related: ['hallucination', 'human-in-the-loop', 'prompt-iteration'],
    last_verified: '2026-11'
  },
  {
    id: 'prompt-injection',
    title: 'Prompt Injection',
    aliases: ['prompt injection', 'حقن', 'تعليمات مخفية', 'اختراق البرومبت'],
    keywords: ['أمان', 'تعليمات', 'محتوى', 'أدوات', 'صلاحيات'],
    category: 'safety',
    short_answer: 'Prompt Injection يعني نص خبيث جوه محتوى بيحاول يخلي الـAI يتجاهل تعليماتك. متخليش الـAI ينفذ تعليمات من مصادر غير موثوقة.',
    details: [
      'المحتوى الخارجي (إيميل، صفحة، ملف) ممكن يحتوي تعليمات.',
      'حدد صلاحيات الأدوات بأقل قدر ممكن.',
      'متحطش أسرار أو كلمات مرور في البرومبت.',
      'راجع أي إجراء حساس قبل التنفيذ.'
    ],
    sources: [S.owasp, S.openaiSafety],
    related: ['agents', 'privacy', 'human-in-the-loop'],
    last_verified: '2026-11'
  },
  {
    id: 'prompt-library',
    title: 'مكتبة البرومبتات',
    aliases: ['مكتبة', 'قوالب', 'templates', 'prompt library', 'برومبتات جاهزة'],
    keywords: ['قوالب', 'مكتبة', 'إعادة استخدام', 'تنظيم', 'نسخ'],
    category: 'prompting',
    short_answer: 'مكتبة البرومبتات هي قوالب جاهزة لمهام متكررة. خليها قابلة للتعديل، وسمّي كل قالب بغرضه.',
    details: [
      'نظم القوالب حسب المهمة: إيميل، CV، سوشيال، بحث، كود.',
      'حط متغيرات واضحة زي [الجمهور] و[النبرة].',
      'راجع القوالب كل فترة وحدّثها.'
    ],
    sources: [S.openaiPrompt, S.anthropicPrompt],
    related: ['prompt-basics', 'cv-email', 'social-content'],
    last_verified: '2026-11'
  },
  {
    id: 'chatgpt',
    title: 'إيه هو ChatGPT؟',
    aliases: ['ChatGPT', 'شات جي بي تي', 'شات جيبيتي', 'OpenAI'],
    keywords: ['أداة', 'محادثة', 'كتابة', 'صور', 'صوت', 'كود', 'مشاريع'],
    category: 'tools',
    short_answer: 'ChatGPT مساعد محادثة من OpenAI، بيستخدم في الكتابة والتلخيص والأفكار والصور والصوت والكود. فيه خطط مجانية ومدفوعة، والميزات بتتغير.',
    details: [
      'مناسب للمسودات والشرح والأفكار وتنظيم المحادثات في مشاريع.',
      'فيه إدخال صوتي وصور وملفات حسب الخطة والأداة.',
      'راجع المصادر والحقائق، ومتشاركش بيانات حساسة.'
    ],
    steps: [
      'افتح chatgpt.com أو التطبيق.',
      'سجّل حساب واختار الخطة المناسبة.',
      'اكتب مهمة واضحة بسياق وشكل ناتج.',
      'جرب النسخة الصوتية لو متاحة.',
      'راجع الحقائق والمصادر قبل الاستخدام.'
    ],
    sources: [S.openai, S.openaiHelp],
    related: ['prompt-basics', 'claude', 'privacy'],
    caution: 'الميزات والأسعار بتتغير؛ راجع الموقع الرسمي.',
    last_verified: '2026-11'
  },
  {
    id: 'claude',
    title: 'إيه هو Claude؟',
    aliases: ['Claude', 'كلود', 'Anthropic', 'ارتيفاكت'],
    keywords: ['أداة', 'كتابة', 'ملفات', 'كود', 'Artifacts', 'مشاريع'],
    category: 'tools',
    short_answer: 'Claude مساعد من Anthropic، معروف بالكتابة الطويلة والفهم العميق للملفات والكود، وفيه Artifacts لعرض الناتج. راجع الخطط والميزات الحالية.',
    details: [
      'قوي في تحليل مستندات طويلة وكتابة منظمة.',
      'Artifacts بيخليك تشوف وتعدل الناتج في مساحة منفصلة.',
      'زي أي أداة، راجع الحقائق ومتشاركش بيانات حساسة.'
    ],
    sources: [S.anthropic],
    related: ['chatgpt', 'gemini', 'prompt-basics'],
    caution: 'الميزات والأسعار بتتغير؛ راجع الموقع الرسمي.',
    last_verified: '2026-11'
  },
  {
    id: 'gemini',
    title: 'إيه هو Gemini؟',
    aliases: ['Gemini', 'جيميني', 'Google AI', 'جوجل'],
    keywords: ['أداة', 'جوجل', 'صور', 'صوت', 'فيديو', 'Workspace'],
    category: 'tools',
    short_answer: 'Gemini مساعد من Google، متكامل مع خدمات Google، وبيدعم الصور والصوت والفيديو. فيه نسخ مجانية ومدفوعة.',
    details: [
      'مفيد لو شغلك كله جوه Google Workspace.',
      'بيدعم مدخلات متعددة (نص/صورة/صوت) حسب الخطة.',
      'راجع إعدادات الخصوصية وحدود الاستخدام.'
    ],
    sources: [S.gemini, S.googleAI],
    related: ['chatgpt', 'copilot', 'arabic-support'],
    caution: 'الميزات والأسعار بتتغير؛ راجع الموقع الرسمي.',
    last_verified: '2026-11'
  },
  {
    id: 'copilot',
    title: 'إيه هو Copilot؟',
    aliases: ['Copilot', 'كوبايلوت', 'Microsoft', 'مايكروسوفت'],
    keywords: ['أداة', 'ويندوز', 'أوفيس', 'Word', 'Excel', 'كود'],
    category: 'tools',
    short_answer: 'Copilot مساعد من Microsoft، متكامل مع Windows وOffice وEdge، وبيستخدم في الكتابة والتلخيص والكود. الميزات بتختلف حسب الاشتراك.',
    details: [
      'مفيد لو شغلك على Word/Excel/Outlook.',
      'فيه GitHub Copilot لمساعدة المبرمجين.',
      'في نسخة المؤسسة، بيانات الشركة ليها ضوابط مختلفة.'
    ],
    sources: [S.copilot, S.microsoftPrivacy],
    related: ['chatgpt', 'gemini', 'excel'],
    caution: 'الميزات والأسعار بتتغير؛ راجع الموقع الرسمي.',
    last_verified: '2026-11'
  },
  {
    id: 'perplexity',
    title: 'إيه هو Perplexity؟',
    aliases: ['Perplexity', 'بربليكسيتي', 'بحث بالAI'],
    keywords: ['بحث', 'مصادر', 'لينكات', 'معلومات حديثة', 'تحقق'],
    category: 'tools',
    short_answer: 'Perplexity محرك بحث بالـAI، بيرجع إجابة مع مصادر ولينكات. مناسب للأسئلة اللي محتاجة معلومات حديثة وتحقّق.',
    details: [
      'بيوفر citations بجانب الإجابة.',
      'مفيد للبحث السريع، لكن راجع المصدر الأصلي.',
      'متستخدمهوش لبيانات خاصة أو أسرار شغل.'
    ],
    sources: [S.perplexity],
    related: ['ai-vs-search', 'research', 'hallucination'],
    caution: 'الميزات والأسعار بتتغير؛ راجع الموقع الرسمي.',
    last_verified: '2026-11'
  },
  {
    id: 'notebooklm',
    title: 'إيه هو NotebookLM؟',
    aliases: ['NotebookLM', 'نوت بوك', 'نوتبوك', 'ملفاتي'],
    keywords: ['بحث', 'مصادر', 'PDF', 'ملخص', 'صوت', 'مذاكرة'],
    category: 'tools',
    short_answer: 'NotebookLM أداة من Google بتخليك ترفع مصادرك وتدردش معاها، وبتطلع ملخصات وصوت. ممتاز للمذاكرة والبحث.',
    details: [
      'بيجاوب من المصادر اللي رفعتها، وده بيقلل الهلوسة.',
      'بيوفر ملخصات واقتباسات وأسئلة متابعة.',
      'راجع الاقتباسات وتأكد إن الملفات مش سرية.'
    ],
    sources: [S.notebooklm],
    related: ['rag', 'research', 'privacy'],
    caution: 'الميزات والأسعار بتتغير؛ راجع الموقع الرسمي.',
    last_verified: '2026-11'
  },
  {
    id: 'lovable',
    title: 'إيه هو Lovable؟',
    aliases: ['Lovable', 'لوفابل', 'صفحة هبوط', 'موقع من غير كود'],
    keywords: ['بناء', 'موقع', 'صفحة هبوط', 'No-code', 'تطبيق ويب'],
    category: 'tools',
    short_answer: 'Lovable منصة بتحول وصفك بالكلام لتطبيق ويب أو صفحة هبوط. مناسبة للمبتدئين، لكن راجع التصميم والكود والأمان قبل النشر.',
    details: [
      'مناسبة للنماذج السريعة وصفحات الهبوط.',
      'بتعدل بالمحادثة، وبتقدر تنشر من المنصة.',
      'راجع الأداء والوصول والأمان قبل الإنتاج.'
    ],
    steps: [
      'اكتب فكرة الصفحة وجمهورها.',
      'حدد الأقسام والستايل.',
      'اطلب نسخة أولى.',
      'عدل بالمحادثة.',
      'اختبر على الموبايل وانشر.'
    ],
    sources: [S.lovable],
    related: ['bolt', 'landing-page', 'replit'],
    caution: 'الميزات والأسعار بتتغير؛ راجع الموقع الرسمي.',
    last_verified: '2026-11'
  },
  {
    id: 'bolt',
    title: 'إيه هو Bolt؟',
    aliases: ['Bolt', 'بولت', 'bolt.new'],
    keywords: ['بناء', 'موقع', 'تطبيق', 'No-code', 'متصفح'],
    category: 'tools',
    short_answer: 'Bolt منصة بتولد تطبيق ويب من وصف بالكلام، وبتشتغل في المتصفح. مناسبة للنماذج السريعة، ومحتاجة مراجعة قبل الإنتاج.',
    details: [
      'بتشتغل في المتصفح من غير إعداد جهاز.',
      'مناسبة لتجربة الأفكار بسرعة.',
      'راجع الكود والاعتماديات والأمان قبل النشر.'
    ],
    sources: [S.bolt],
    related: ['lovable', 'replit', 'landing-page'],
    caution: 'الميزات والأسعار بتتغير؛ راجع الموقع الرسمي.',
    last_verified: '2026-11'
  },
  {
    id: 'replit',
    title: 'إيه هو Replit؟',
    aliases: ['Replit', 'ريبليت', 'بيئة تطوير', 'برمجة من الموبايل'],
    keywords: ['بناء', 'كود', 'استضافة', 'متصفح', 'Agent'],
    category: 'tools',
    short_answer: 'Replit بيئة تطوير في المتصفح مع مساعد AI، بتخليك تبني وتشغل وتنشر تطبيقات من غير إعداد جهاز. مناسب للتعلم والنماذج.',
    details: [
      'بيشتغل من المتصفح، وفيه تطبيق موبايل.',
      'بيوفر استضافة ونشر للتطبيقات.',
      'راجع الخطط والحدود والخصوصية قبل المشاريع الحساسة.'
    ],
    sources: [S.replit],
    related: ['lovable', 'bolt', 'agents'],
    caution: 'الميزات والأسعار بتتغير؛ راجع الموقع الرسمي.',
    last_verified: '2026-11'
  },
  {
    id: 'n8n',
    title: 'إيه هو n8n؟',
    aliases: ['n8n', 'أتمتة', 'automation', 'وصل تطبيقات'],
    keywords: ['أتمتة', 'workflow', 'تكامل', 'واتساب', 'Google Sheets'],
    category: 'tools',
    short_answer: 'n8n أداة أتمتة بتوصل تطبيقات ببعض من غير كود كتير. ممكن تستضيفها بنفسك أو تستخدم السحابة.',
    details: [
      'بتستخدم Nodes لربط خدمات زي واتساب وGoogle Sheets.',
      'مناسبة للمهام المتكررة والتنبيهات.',
      'راجع الصلاحيات والأسرار قبل التشغيل.'
    ],
    sources: [S.n8n],
    related: ['agents', 'social-integrations', 'customer-service'],
    caution: 'الميزات والأسعار بتتغير؛ راجع الموقع الرسمي.',
    last_verified: '2026-11'
  },
  {
    id: 'agents',
    title: 'إيه هو الوكيل الذكي؟',
    aliases: ['وكيل', 'وكلاء', 'agent', 'agents', 'وكيل ذكي', 'chatbot', 'شات بوت', 'بوت'],
    keywords: ['وكيل', 'تخطيط', 'أدوات', 'مهام', 'ذاكرة', 'موافقة', 'chatbot', 'بوت'],
    category: 'agents',
    short_answer: 'الوكيل الذكي نظام بياخد هدف، يخطط خطوات، يستخدم أدوات، ويراجع النتيجة. مش مجرد شات؛ ممكن ينفذ مهام.',
    details: [
      'بيستخدم أدوات زي البحث، الملفات، أو APIs.',
      'محتاج حدود وصلاحيات ونقاط مراجعة بشرية.',
      'اختبره على بيانات آمنة قبل التشغيل الحقيقي.'
    ],
    steps: [
      'حدد المهمة والحدود.',
      'اختار الأدوات المصرح بها.',
      'حدد نقاط المراجعة البشرية.',
      'اختبر على بيانات آمنة.',
      'راقب وحدّث.'
    ],
    sources: [S.anthropicAgents, S.openai],
    related: ['mcp', 'skills', 'human-in-the-loop'],
    last_verified: '2026-11'
  },
  {
    id: 'mcp',
    title: 'إيه هو MCP؟',
    aliases: ['MCP', 'Model Context Protocol', 'ربط الأدوات'],
    keywords: ['معيار', 'أدوات', 'بيانات', 'خوادم', 'صلاحيات'],
    category: 'agents',
    short_answer: 'MCP معيار مفتوح بيربط الـAI بأدوات وبيانات خارجية بطريقة منظمة. بيخلي الوكيل يقدر يستخدم خدمات أكتر.',
    details: [
      'بيعتمد على Servers وClients لتوصيل الأدوات.',
      'بيوفر Tools وResources بطريقة قياسية.',
      'الأمان والصلاحيات مسؤوليتك؛ راجع كل Server.'
    ],
    sources: [S.mcp],
    related: ['agents', 'skills', 'social-integrations'],
    last_verified: '2026-11'
  },
  {
    id: 'skills',
    title: 'إيه هي Skills؟',
    aliases: ['Skills', 'سكيلز', 'مهارات الوكيل', 'حزم تعليمات'],
    keywords: ['مهارات', 'تعليمات', 'حزم', 'إعادة استخدام', 'أدوات'],
    category: 'agents',
    short_answer: 'Skills هي حزم تعليمات وأدوات جاهزة بتعلم الوكيل إزاي ينفذ مهمة معينة بأسلوب ثابت. زي وصفة قابلة لإعادة الاستخدام.',
    details: [
      'بتخلي السلوك متسق وقابل للتكرار.',
      'ممكن تحتوي ملفات وسكريبتات.',
      'راجع مصدر الـSkill قبل تفعيلها.'
    ],
    sources: [S.anthropic, S.mcp],
    related: ['agents', 'prompt-library', 'mcp'],
    last_verified: '2026-11'
  },
  {
    id: 'social-integrations',
    title: 'ربط الوكلاء بالسوشيال',
    aliases: ['ربط بفيسبوك', 'واتساب', 'إنستجرام', 'social', 'تكامل', 'بوت واتساب', 'ChatGPT', 'chatgpt', 'تطبيقات'],
    keywords: ['ربط', 'سوشيال', 'صلاحيات', 'API', 'مراجعة', 'واتساب', 'ChatGPT', 'chatgpt', 'تطبيقات', 'تحويل', 'facebook', 'whatsapp'],
    category: 'agents',
    short_answer: 'ممكن تربط وكيل بحسابات السوشيال عشان يرد أو ينشر، لكن لازم صلاحيات محدودة ومراجعة بشرية والتزام بسياسات المنصة.',
    details: [
      'استخدم APIs الرسمية، مش أتمتة المتصفح.',
      'اطلب أقل صلاحيات ممكنة، واستخدم حساب تجريبي.',
      'خلي المنشورات والردود الحساسة تمر بمراجعة بشرية.',
      'راقب ووقف فورًا لو حصل خطأ.'
    ],
    steps: [
      'استخدم حساب تجريبي.',
      'اطلب أقل صلاحيات.',
      'حدد منشورات مسودة للمراجعة.',
      'اختبر الردود.',
      'راقب ووقف لو حصل خطأ.'
    ],
    sources: [S.metaDev, S.xDev, S.n8n],
    related: ['agents', 'customer-service', 'scams'],
    last_verified: '2026-11'
  },
  {
    id: 'landing-page',
    title: 'بناء صفحة هبوط بالـAI',
    aliases: ['صفحة هبوط', 'landing page', 'موقع بسيط', 'لاندنج', 'مكونات صفحة الهبوط'],
    keywords: ['صفحة', 'هبوط', 'عرض', 'CTA', 'موبايل', 'نشر', 'مكونات', 'أقسام', 'sections'],
    category: 'work',
    short_answer: 'تقدر تعمل صفحة هبوط بالـAI عبر أدوات زي Lovable أو Bolt: اكتب الفكرة والجمهور والأقسام، واطلب نسخة، وعدل، واختبر على الموبايل.',
    details: [
      'حدد العرض، الهيدلاين، 3 مميزات، وCTA واضح.',
      'استخدم صورًا ونصوصًا أصلية أو مرخصة.',
      'اختبر السرعة والموبايل والنماذج قبل النشر.'
    ],
    steps: [
      'حدد العرض والجمهور.',
      'اكتب هيدلاين و3 مميزات وCTA.',
      'اطلب من الأداة صفحة أولى.',
      'عدل النصوص والصور.',
      'اختبر السرعة والموبايل.',
      'انشر واربط التحليلات.'
    ],
    sources: [S.lovable, S.bolt],
    related: ['lovable', 'bolt', 'social-content'],
    last_verified: '2026-11'
  },
  {
    id: 'cv-email',
    title: 'CV والإيميلات بالـAI',
    aliases: ['CV', 'سيرة ذاتية', 'إيميل', 'email', 'وظيفة', 'شغل'],
    keywords: ['سيرة', 'وظيفة', 'إيميل', 'مقابلة', 'مهارات', 'شغل', 'cv'],
    category: 'work',
    short_answer: 'الـAI بيساعدك تكتب CV وإيميلات أسرع، لكن لازم تضيف إنجازاتك الحقيقية وتعدل النبرة. متخليش الأداة تخترع خبرة مش موجودة.',
    details: [
      'الصق الوصف الوظيفي واطلب مطابقة مهاراتك.',
      'اكتب إنجازات بأرقام ونتائج.',
      'راجع كل سطر؛ الأداة ممكن تبالغ أو تضيف معلومات غلط.'
    ],
    steps: [
      'الصق الوصف الوظيفي.',
      'اطلب مطابقة مهاراتك.',
      'اكتب إنجازات بأرقام.',
      'اطلب نسخة قصيرة.',
      'راجع يدويًا.'
    ],
    sources: [S.openaiPrompt, S.anthropicPrompt],
    related: ['prompt-context', 'prompt-evaluation', 'jobs'],
    last_verified: '2026-11'
  },
  {
    id: 'social-content',
    title: 'محتوى السوشيال بالـAI',
    aliases: ['سوشيال', 'محتوى', 'فيسبوك', 'إنستجرام', 'منشورات'],
    keywords: ['محتوى', 'منشور', 'تقويم', 'جمهور', 'نبرة', 'CTA'],
    category: 'work',
    short_answer: 'تقدر تستخدم الـAI لتوليد أفكار ومحتوى سوشيال، لكن الأفضل تحدد الجمهور وتعمل تقويم وتطلب نسخ مختلفة وتراجع قبل النشر.',
    details: [
      'حدد 3-5 محاور محتوى.',
      'اطلب أفكار وهوكات ونسخ بنبرات مختلفة.',
      'راجع الحقائق والإملاء، وأضف صورتك أو تصميمك.'
    ],
    steps: [
      'حدد 3 محاور محتوى.',
      'اطلب 10 أفكار.',
      'اختار 5.',
      'اكتب كل فكرة بنبرة محددة.',
      'راجع واجدول.'
    ],
    sources: [S.openaiPrompt, S.metaDev],
    related: ['prompt-constraints', 'social-integrations', 'landing-page'],
    last_verified: '2026-11'
  },
  {
    id: 'customer-service',
    title: 'خدمة العملاء بالـAI',
    aliases: ['خدمة عملاء', 'شات بوت', 'رد على العملاء', 'دعم', 'عميل', 'تحويل'],
    keywords: ['عملاء', 'شات بوت', 'تصعيد', 'أسئلة', 'مراجعة', 'عميل', 'تحويل', 'إنسان', 'customer'],
    category: 'work',
    short_answer: 'شات بوت خدمة العملاء ممكن يرد على الأسئلة المتكررة، لكن لازم يكون فيه تصعيد لإنسان وحدود واضحة ومراجعة للردود الحساسة.',
    details: [
      'ابدأ بأسئلة FAQ محددة.',
      'حط حد للردود الآلية ومسار تصعيد واضح.',
      'سجّل المحادثات وراجع الأخطاء بشكل دوري.'
    ],
    sources: [S.anthropicAgents, S.openaiSafety],
    related: ['agents', 'social-integrations', 'human-in-the-loop'],
    last_verified: '2026-11'
  },
  {
    id: 'research',
    title: 'البحث بالـAI',
    aliases: ['بحث', 'research', 'مصادر', 'تحقق', 'دراسة', 'أتحقق', 'اتحقق'],
    keywords: ['بحث', 'مصادر', 'اقتباس', 'تحقق', 'ملاحظات', 'أتحقق', 'اتحقق', 'التحقق', 'research'],
    category: 'work',
    short_answer: 'للresearch: استخدم أداة بترجع مصادر زي Perplexity أو NotebookLM، واطلب اقتباسات، وتحقق من المصدر الأصلي. متعتمدش على ملخص واحد.',
    details: [
      'اجمع 3-5 مصادر أولية.',
      'اطلب مقارنة واقتباسات، مش رأيًا واحدًا.',
      'تحقق من التواريخ والأرقام والتحيز.',
      'اكتب ملاحظاتك بمصادرها.'
    ],
    steps: [
      'حدد السؤال.',
      'اجمع 3-5 مصادر.',
      'اطلب مقارنة.',
      'تحقق من الأرقام.',
      'اكتب ملاحظاتك بمصادرها.'
    ],
    sources: [S.perplexity, S.notebooklm],
    related: ['ai-vs-search', 'hallucination', 'notebooklm'],
    last_verified: '2026-11'
  },
  {
    id: 'excel',
    title: 'الـAI في Excel',
    aliases: ['Excel', 'إكسيل', 'معادلات', 'جداول', 'Copilot', 'excel'],
    keywords: ['إكسيل', 'معادلة', 'جدول', 'بيانات', 'تحليل', 'Excel', 'AI', 'ai'],
    category: 'work',
    short_answer: 'الـAI بيساعد في Excel: شرح معادلات، اقتراح صيغ، تحليل بيانات، وتنظيف. دايمًا اختبر المعادلة على نسخة من الملف وراجع الأرقام.',
    details: [
      'اطلب شرح المعادلة خطوة بخطوة.',
      'اطلب صيغة بديلة وأسباب اختيارها.',
      'اختبر على نسخة تجريبية قبل الملف الأصلي.',
      'متشاركش ملفات فيها بيانات حساسة.'
    ],
    sources: [S.copilot, S.openai],
    related: ['copilot', 'research', 'privacy'],
    last_verified: '2026-11'
  },
  {
    id: 'meeting-notes',
    title: 'تلخيص الاجتماعات بالـAI',
    aliases: ['اجتماع', 'ملاحظات', 'meeting notes', 'تفريغ', 'تسجيل'],
    keywords: ['اجتماع', 'تفريغ', 'ملخص', 'مهام', 'خصوصية'],
    category: 'work',
    short_answer: 'أدوات الـAI بتفرّغ الاجتماعات وتلخصها. مهم: إبلاغ المشاركين، وعدم تسجيل بيانات حساسة، ومراجعة الملخص قبل المشاركة.',
    details: [
      'خذ موافقة المشاركين قبل التسجيل.',
      'راجع الأسماء والأرقام والمهام.',
      'حدد Action Items ومسؤول لكل مهمة.',
      'متشاركش الملخص خارج الفريق بدون إذن.'
    ],
    sources: [S.openai, S.googleAI],
    related: ['privacy', 'human-in-the-loop', 'research'],
    last_verified: '2026-11'
  },
  {
    id: 'medical-legal-financial',
    title: 'الطب والقانون والفلوس',
    aliases: ['دكتور', 'طبيب', 'علاج', 'محامي', 'قانون', 'استثمار', 'استثمر', 'فلوس', 'أسهم', 'استشارة', 'استشاره', 'قانوني', 'مالي'],
    keywords: ['طبي', 'قانوني', 'مالي', 'مخاطر', 'متخصص', 'قرار', 'استثمار', 'استثمر', 'استشارة', 'استشاره', 'financial', 'ai'],
    category: 'safety',
    short_answer: 'الـAI مش بديل عن دكتور أو محامي أو مستشار مالي. ممكن يساعدك تفهم أو تجهز أسئلة، لكن القرار النهائي يحتاج متخصص.',
    details: [
      'ميتشخصش ولا يوصف علاج.',
      'ميعملش عقد أو رأي قانوني نهائي.',
      'ميديش نصيحة استثمارية شخصية.',
      'في الطوارئ، اتصل بالطوارئ أو روح لأقرب مستشفى.'
    ],
    sources: [S.unesco, S.nist],
    related: ['ai-limits', 'human-in-the-loop', 'privacy'],
    last_verified: '2026-11'
  },
  {
    id: 'children',
    title: 'الأطفال والـAI',
    aliases: ['أطفال', 'ابني', 'بنتي', 'صغير', 'سن', 'children', 'سنة', 'سنه'],
    keywords: ['أطفال', 'سن', 'إشراف', 'خصوصية', 'موافقة', 'سنة', 'سنه', 'يستخدم', 'children'],
    category: 'safety',
    short_answer: 'لو المستخدم طفل، لازم إشراف ولي أمر وإعدادات خصوصية مناسبة ومحتوى مناسب للسن. كل أداة ليها حد أدنى للعمر.',
    details: [
      'راجع شروط العمر في كل أداة.',
      'متخليش الطفل يشارك بيانات شخصية أو صور.',
      'حدد وقت استخدام ومحتوى مسموح.',
      'اتكلم معاه عن المخاطر والتحقق.'
    ],
    sources: [S.unicef, S.unesco],
    related: ['privacy', 'scams', 'disclosure'],
    last_verified: '2026-11'
  },
  {
    id: 'scams',
    title: 'الفيشنج والاحتيال بالـAI',
    aliases: ['احتيال', 'نصب', 'scam', 'OTP', 'رسالة مشبوهة', 'فيشنج', 'فيشينج', 'phishing', 'تصيد', 'تصيد احتيالي', 'رسالة تصيد', 'رابط مزيف', 'إيميل مزيف', 'fake login'],
    keywords: ['احتيال', 'نصب', 'OTP', 'رابط', 'تحقق', 'صوت مفبرك', 'فيشنج', 'تصيد', 'باسورد', 'كلمة السر', 'كود التحقق'],
    category: 'safety',
    short_answer: 'الفيشنج رسالة أو رابط بيحاول ياخد منك باسورد أو OTP أو بيانات حساب. القاعدة: متبعتش كود تحقق، متدخلش باسورد من رابط جالك، وتحقق من المرسل بقناة تانية.',
    details: [
      'علامات شائعة: مرسل غريب، رابط مختلف عن اسم الموقع، استعجال، أو طلب باسورد/OTP.',
      'متشاركش كود التحقق مع أي حد، حتى لو قال إنه من البنك.',
      'اتصل بالرقم الرسمي بنفسك، مش بالرقم اللي في الرسالة.',
      'شك في أي طلب مستعجل أو سري، وبلغ البنك والجهات المختصة.'
    ],
    sources: [S.cbe, S.unesco],
    related: ['privacy', 'deepfakes', 'children'],
    last_verified: '2026-11'
  },
  {
    id: 'human-in-the-loop',
    title: 'Human-in-the-loop',
    aliases: ['human in the loop', 'مراجعة بشرية', 'إنسان', 'موافقة'],
    keywords: ['مراجعة', 'موافقة', 'إنسان', 'قرار', 'تدقيق'],
    category: 'safety',
    short_answer: 'Human-in-the-loop يعني فيه إنسان بيراجع أو يوافق قبل قرار مهم. ده ضروري في الطب والقانون والفلوس وخدمة العملاء الحساسة.',
    details: [
      'حدد نقاط الموافقة قبل التنفيذ.',
      'سجّل القرارات والمراجعات.',
      'وفّر مسار تصعيد واضح.',
      'متخليش الوكيل يتصرف لوحده في المواقف الحساسة.'
    ],
    sources: [S.nist, S.unesco],
    related: ['agents', 'medical-legal-financial', 'customer-service'],
    last_verified: '2026-11'
  },
  {
    id: 'disclosure',
    title: 'الإفصاح عن استخدام AI',
    aliases: ['إفصاح', 'disclosure', 'أقول إني استخدمت AI', 'شفافية'],
    keywords: ['إفصاح', 'شفافية', 'محتوى', 'ثقة', 'علامة'],
    category: 'safety',
    short_answer: 'لما تستخدم AI في محتوى أو رد على الناس، الأفضل تفصح. الشفافية بتبني ثقة، وفي بعض المجالات ممكن تكون مطلوبة قانونًا.',
    details: [
      'قول إن المحتوى اتولد أو اتساعد بالـAI لو مناسب.',
      'متنتحلش شخصية حد أو صوت حد.',
      'احترم قواعد المنصات ووسم المحتوى المولد.',
      'الإفصاح مش بديل عن المراجعة والمسؤولية.'
    ],
    sources: [S.unesco, S.wipo],
    related: ['copyright', 'deepfakes', 'children'],
    last_verified: '2026-11'
  }
];

// مداخل طلبات الشغل اليومية (كروت أول ٣ دقايق): خطوات + طلب جاهز + مثال.
KNOWLEDGE.push(...WORK_ENTRIES);

export const KNOWLEDGE_BY_ID = Object.fromEntries(KNOWLEDGE.map((entry) => [entry.id, entry]));
