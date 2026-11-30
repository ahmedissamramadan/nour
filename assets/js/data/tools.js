// بطاقات الأدوات: وصف عام + روابط رسمية + آخر مراجعة.
// الأسماء والعلامات التجارية ملك أصحابها. الميزات والأسعار بتتغير.

export const TOOL_CATEGORIES = [
  { id: 'all', label: 'الكل' },
  { id: 'chat', label: 'محادثة' },
  { id: 'search', label: 'بحث ومصادر' },
  { id: 'build', label: 'بناء مواقع' },
  { id: 'automation', label: 'أتمتة' }
];

export const TOOLS = [
  {
    id: 'chatgpt',
    knowledgeId: 'chatgpt',
    name: 'ChatGPT',
    letter: 'C',
    category: 'chat',
    tagline: 'مساعد عام للكتابة والأفكار والصور والصوت.',
    bestFor: 'مسودات، تلخيص، أفكار، برومبتات، صور بسيطة.',
    watchOut: 'راجع الحقائق والأرقام. متشاركش بيانات حساسة.',
    url: 'https://chatgpt.com/',
    steps: ['اكتب مهمة واضحة + سياق.', 'اطلب شكل محدد للناتج.', 'راجع واطلب تعديل أو بدائل.'],
    alternatives: ['claude', 'gemini'],
    lastVerified: 'نوفمبر 2026'
  },
  {
    id: 'claude',
    knowledgeId: 'claude',
    name: 'Claude',
    letter: 'C',
    category: 'chat',
    tagline: 'قوي في الكتابة الطويلة وتحليل الملفات والكود.',
    bestFor: 'مستندات طويلة، تحرير، تحليل، Artifacts.',
    watchOut: 'راجع المصادر. الخطط والميزات بتختلف.',
    url: 'https://claude.ai/',
    steps: ['ارفع الملف أو الصق النص.', 'حدد المهمة والجمهور.', 'اطلب نقد وتعديل.'],
    alternatives: ['chatgpt', 'gemini'],
    lastVerified: 'نوفمبر 2026'
  },
  {
    id: 'gemini',
    knowledgeId: 'gemini',
    name: 'Gemini',
    letter: 'G',
    category: 'chat',
    tagline: 'مساعد Google المتكامل مع Workspace والصور والصوت.',
    bestFor: 'شغل جوه Google، بحث، صور، فيديو، تلخيص.',
    watchOut: 'راجع إعدادات الخصوصية وحدود الاستخدام.',
    url: 'https://gemini.google.com/',
    steps: ['سجّل بحساب Google.', 'اكتب المهمة أو ارفع صورة/ملف.', 'اطلب نسخة ثانية أو تعديل.'],
    alternatives: ['chatgpt', 'copilot'],
    lastVerified: 'نوفمبر 2026'
  },
  {
    id: 'copilot',
    knowledgeId: 'copilot',
    name: 'Copilot',
    letter: 'M',
    category: 'chat',
    tagline: 'مساعد Microsoft داخل Windows وOffice والويب.',
    bestFor: 'Word، Excel، Outlook، تلخيص، كود.',
    watchOut: 'الميزات بتختلف حسب الاشتراك ونوع الحساب.',
    url: 'https://copilot.microsoft.com/',
    steps: ['افتح Copilot أو Office.', 'حدد الملف/المهمة.', 'راجع الناتج قبل الاستخدام.'],
    alternatives: ['chatgpt', 'gemini'],
    lastVerified: 'نوفمبر 2026'
  },
  {
    id: 'perplexity',
    knowledgeId: 'perplexity',
    name: 'Perplexity',
    letter: 'P',
    category: 'search',
    tagline: 'بحث بالAI بيرجع إجابة مع مصادر ولينكات.',
    bestFor: 'معلومات حديثة، مقارنات، تحقق سريع.',
    watchOut: 'افتح المصدر الأصلي. متستخدمهوش لبيانات سرية.',
    url: 'https://www.perplexity.ai/',
    steps: ['اسأل سؤال واضح.', 'افتح المصادر.', 'تحقق من التاريخ والمصدر.'],
    alternatives: ['notebooklm', 'chatgpt'],
    lastVerified: 'نوفمبر 2026'
  },
  {
    id: 'notebooklm',
    knowledgeId: 'notebooklm',
    name: 'NotebookLM',
    letter: 'N',
    category: 'search',
    tagline: 'ارفع مصادرك ودردش معاها، مع ملخصات وصوت.',
    bestFor: 'مذاكرة، بحث، تلخيص PDF، أسئلة من مصادرك.',
    watchOut: 'راجع الاقتباسات. متارفعش ملفات سرية.',
    url: 'https://notebooklm.google.com/',
    steps: ['اعمل Notebook.', 'ارفع PDF/روابط/نصوص.', 'اسأل واطلب اقتباس.'],
    alternatives: ['perplexity', 'chatgpt'],
    lastVerified: 'نوفمبر 2026'
  },
  {
    id: 'lovable',
    knowledgeId: 'lovable',
    name: 'Lovable',
    letter: 'L',
    category: 'build',
    tagline: 'حوّل وصفك بالكلام لتطبيق ويب أو صفحة هبوط.',
    bestFor: 'صفحات هبوط، نماذج أولية، تطبيقات بسيطة.',
    watchOut: 'راجع التصميم والكود والأمان قبل النشر.',
    url: 'https://lovable.dev/',
    steps: ['اكتب الفكرة والجمهور.', 'اطلب نسخة أولى.', 'عدّل بالمحادثة واختبر.'],
    alternatives: ['bolt', 'replit'],
    lastVerified: 'نوفمبر 2026'
  },
  {
    id: 'bolt',
    knowledgeId: 'bolt',
    name: 'Bolt',
    letter: 'B',
    category: 'build',
    tagline: 'توليد تطبيق ويب من وصف بالكلام في المتصفح.',
    bestFor: 'نماذج سريعة، أفكار، تجارب بدون إعداد.',
    watchOut: 'راجع الكود والاعتماديات قبل الإنتاج.',
    url: 'https://bolt.new/',
    steps: ['اوصف التطبيق.', 'جرّب النسخة الأولى.', 'اطلب تحسينات واختبر.'],
    alternatives: ['lovable', 'replit'],
    lastVerified: 'نوفمبر 2026'
  },
  {
    id: 'replit',
    knowledgeId: 'replit',
    name: 'Replit',
    letter: 'R',
    category: 'build',
    tagline: 'بيئة تطوير في المتصفح مع مساعد AI واستضافة.',
    bestFor: 'تعلم البرمجة، بناء ونشر تطبيقات، تعاون.',
    watchOut: 'راجع الخطط والحدود والخصوصية.',
    url: 'https://replit.com/',
    steps: ['اعمل Repl جديد.', 'اكتب أو اطلب من الـAgent.', 'شغّل واختبر وانشر.'],
    alternatives: ['lovable', 'bolt'],
    lastVerified: 'نوفمبر 2026'
  },
  {
    id: 'n8n',
    knowledgeId: 'n8n',
    name: 'n8n',
    letter: 'n',
    category: 'automation',
    tagline: 'أتمتة تربط تطبيقات ببعض من غير كود كتير.',
    bestFor: 'واتساب، Google Sheets، إيميل، تنبيهات، workflows.',
    watchOut: 'راجع الصلاحيات والأسرار قبل التشغيل.',
    url: 'https://n8n.io/',
    steps: ['اختار Trigger.', 'أضف Nodes للتطبيقات.', 'اختبر على بيانات آمنة.'],
    alternatives: ['chatgpt'],
    lastVerified: 'نوفمبر 2026'
  }
];

export const TOOL_BY_ID = Object.fromEntries(TOOLS.map((t) => [t.id, t]));
