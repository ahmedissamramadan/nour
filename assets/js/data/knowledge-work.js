// مداخل معرفة لطلبات الشغل اليومية: كل كارت من كروت أول ٣ دقايق له مدخل
// فيه خطوات وطلب جاهز ومثال. المداخل دي هي اللي بتخلي الشات يرد بقالب
// بدل ما يرفض طلب هو نفسه بيدعو ليه.

export const WORK_ENTRIES = [
  {
    id: 'task-reply',
    title: 'اكتب رد على رسالة (عميل، مدير، صاحب شقة)',
    aliases: ['اكتبلي رد', 'رد على رسالة', 'رد على عميل', 'رسالة اعتذار', 'اعتذر لعميل'],
    keywords: ['رد', 'اعتذار', 'عميل', 'مدير', 'رسالة', 'نبرة', 'تهدية'],
    category: 'work',
    short_answer: 'الرد الحلو بيبدأ بجملة هادية، وبعدها اللي عايز تقوله في سطرين، وبعدها خطوة واحدة واضحة. الطلب اللي بتديه للأداة هو اللي بيفرق، مش الأداة.',
    details: [
      'حدد مين المرسل وهدفك من الرد قبل ما تكتب.',
      'اطلب رد قصير بالمصري، ٥ سطور كتير.',
      'امنع الأداة من اختراع مواعيد أو وعود مش موجودة.',
      'راجع الرد وبدّل كلمة واحدة لو النبرة عالية أو جافة.'
    ],
    steps: [
      'اكتب الرسالة اللي وصلتك في سطرين.',
      'حدد مين المرسل وإيه هدفك من الرد.',
      'اطلب رد قصير + خطوة واحدة للجاية.',
      'بدّل كلمة واحدة لو النبرة مش مناسبة.',
      'راجع الأرقام والمواعيد قبل ما تبعت.'
    ],
    template: { cardId: 'reply', choices: { who: 'عميل', want: 'اعتذار وتهدئة' } },
    sources: [
      { title: 'Prompt engineering guide', url: 'https://platform.openai.com/docs/guides/prompt-engineering', publisher: 'OpenAI', last_verified: '2026-11' },
      { title: 'Prompt engineering overview', url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview', publisher: 'Anthropic', last_verified: '2026-11' }
    ],
    related: ['prompt-context', 'customer-service', 'task-sell'],
    last_verified: '2026-12'
  },
  {
    id: 'task-cv',
    title: 'تجهيز سي في لهدف محدد',
    aliases: ['اكتبلي سي في', 'جهز سي في', 'اعمل سي في', 'سي في جديد'],
    keywords: ['سي في', 'سيرة', 'وظيفة', 'هدف', 'خبرة', 'مهارات'],
    category: 'work',
    short_answer: 'السي في الحلو بيتبني على هدف واحد: الوظيفة اللي بتقدم عليها. ابدأ بالملخص والمهارات، وحط إنجاز واحد برقم في كل شغلة، وسيب الأقواس اللي لازم تكتبها بنفسك.',
    details: [
      'حدد الوظيفة أو نوع الشغل اللي بتقدم عليه.',
      'اكتب ملخص في ٣ سطور يربط خبرتك بالهدف.',
      'إنجاز واحد برقم أفضل من ٥ جمل عامة.',
      'راجع كل سطر: مفيش خبرة أو شهادة مش موجودة.'
    ],
    steps: [
      'حدد الوظيفة المستهدفة.',
      'اكتب ملخص في ٣ سطور.',
      'حط إنجاز واحد برقم لكل شغلة.',
      'رتّب المهارات حسب الوظيفة.',
      'راجع يدويًا قبل الإرسال.'
    ],
    template: { cardId: 'cv', choices: { stage: 'عندي واحد قديم', target: 'وظيفة في شركة' } },
    sources: [
      { title: 'Prompt engineering guide', url: 'https://platform.openai.com/docs/guides/prompt-engineering', publisher: 'OpenAI', last_verified: '2026-11' },
      { title: 'Prompt engineering overview', url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview', publisher: 'Anthropic', last_verified: '2026-11' }
    ],
    related: ['cv-email', 'prompt-context', 'task-reply'],
    last_verified: '2026-12'
  },
  {
    id: 'task-doc',
    title: 'فهم ورقة طويلة (عقد أو شروط)',
    aliases: ['افهم العقد', 'ورقة طويلة', 'شروط الخدمة', 'اشرحلي العقد'],
    keywords: ['عقد', 'شروط', 'بند', 'التزام', 'مدفوعات', 'إيجار'],
    category: 'work',
    short_answer: 'الورقة الطويلة بتتفهم بترتيب: مين ملتزم بإيه، الفلوس، اللي بيحصل لو وقفت، الشروط اللي بتتغير لوحدها، والبند اللي بيلغي بند تاني. والاقتباس بالنص أهم من أي تلخيص.',
    details: [
      'اطلب ٥ نقط بالمصري البسيط، مش تلخيص طويل.',
      'اطلب اقتباس الجملة اللي بتقول كده بالنص.',
      'حدد البنود اللي بتتغير من غير موافقتك.',
      'ده شرح مش استشارة قانونية، والمراجعة النهائية لمحامي.'
    ],
    steps: [
      'حدد نوع الورقة واللي بتدوّر عليه.',
      'اطلب ٥ نقط + اقتباس لكل نقطة.',
      'اسأل: إيه اللي بيحصل لو وقفت؟',
      'اسأل: إيه اللي بيتغير لوحده؟',
      'راجع مع محامي لو المبلغ أو الالتزام كبير.'
    ],
    template: { cardId: 'doc', choices: { what: 'عقد إيجار', care: 'فلوس ومدفوعات' } },
    sources: [
      { title: 'Prompt engineering guide', url: 'https://platform.openai.com/docs/guides/prompt-engineering', publisher: 'OpenAI', last_verified: '2026-11' },
      { title: 'NIST AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework', publisher: 'NIST', last_verified: '2026-11' }
    ],
    related: ['medical-legal-financial', 'prompt-context', 'hallucination'],
    last_verified: '2026-12'
  },
  {
    id: 'task-idea',
    title: 'شرح فكرة لمستثمر أو عميل',
    aliases: ['اشرح فكرتي', 'اعرض فكرتي', 'بيتش فكرة', 'pitch'],
    keywords: ['فكرة', 'شرح', 'عرض', 'مستثمر', 'عميل', 'مشروع'],
    category: 'work',
    short_answer: 'شرح الفكرة بيتظبط لما تحدد لمين بتتكلم وإيه الشكل. جملة واحدة: بساعد [مين] إنه [يوصل لإيه] من غير [العقبة]. بعدها ٣ نقط بس.',
    details: [
      'حدد الجمهور: عميل، مستثمر، أو جمهور سوشيال.',
      'ابدأ بالمشكلة قبل الحل.',
      'جملة واحدة توضح الفايدة، وبعدها ٣ نقط.',
      'متوعدش بأرقام أو نتايج مش عندك.'
    ],
    steps: [
      'اكتب الفكرة في سطر.',
      'حدد الجمهور والشكل.',
      'اكتب جملة الفايدة في سطر واحد.',
      'حط ٣ نقط تحتها.',
      'اختبر الشرح على حد مش عارف الفكرة.'
    ],
    template: { cardId: 'idea', choices: { to: 'عميل محتمل', shape: '٣ سطور بس' } },
    sources: [
      { title: 'Prompt engineering guide', url: 'https://platform.openai.com/docs/guides/prompt-engineering', publisher: 'OpenAI', last_verified: '2026-11' },
      { title: 'Prompt engineering overview', url: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview', publisher: 'Anthropic', last_verified: '2026-11' }
    ],
    related: ['landing-page', 'prompt-constraints', 'task-sell'],
    last_verified: '2026-12'
  },
  {
    id: 'task-sell',
    title: 'بوست أو إعلان لحاجة بتبيعها',
    aliases: ['اكتبلي بوست', 'بوست فيسبوك', 'اعلان لحاجة', 'كابشن للبيع'],
    keywords: ['بوست', 'إعلان', 'منشور', 'كابشن', 'بيع', 'خدمة', 'منتج', 'فيسبوك', 'واتساب'],
    category: 'work',
    short_answer: 'البوست اللي بيبيع بيبدأ بهوك في سطر واحد، وبعده التفاصيل، وبعده طلب واضح. ٣ نسخ بنبرات مختلفة أفضل من نسخة واحدة، والسعر الحقيقي أحسن من الاختراع.',
    details: [
      'أول سطر هوك، مش مقدمات.',
      'اكتب اللي هياخده العميل بالظبط.',
      'حط سعر لو موجود، ومتخترعش عروض.',
      'اختار نسخة وعدّل كلمة واحدة قبل النشر.'
    ],
    steps: [
      'اكتب اسم الحاجة وسعرها لو في سعر.',
      'اطلب ٣ نسخ بنبرات مختلفة.',
      'اختار نسخة وعدّل كلمة واحدة.',
      'راجع السعر والوعود.',
      'انشر وتابع الردود.'
    ],
    template: { cardId: 'sell', choices: { thing: 'خدمة', where: 'فيسبوك' } },
    sources: [
      { title: 'Prompt engineering guide', url: 'https://platform.openai.com/docs/guides/prompt-engineering', publisher: 'OpenAI', last_verified: '2026-11' },
      { title: 'Meta for Developers', url: 'https://developers.facebook.com/', publisher: 'Meta', last_verified: '2026-11' }
    ],
    related: ['social-content', 'prompt-constraints', 'task-idea'],
    last_verified: '2026-12'
  },
  {
    id: 'freelance-work',
    title: 'الشغل الحر (فريلانس) بالـAI',
    aliases: ['فريلانس', 'فري لانس', 'خمسات', 'فايفر', 'شغل حر', 'مستقل', 'freelance'],
    keywords: ['فريلانس', 'خمسات', 'فايفر', 'خدمة', 'عرض', 'تسعير', 'عميل'],
    category: 'work',
    short_answer: 'في الشغل الحر، أول حاجة بتبيعها هي وصف الخدمة: إيه اللي هتعمله، وإيه اللي هتسلّمه، وفي كام يوم. الـAI بيساعدك تكتب الوصف ده وتظبطه، لكن التسعير والالتزامات قرارك.',
    details: [
      'اختار خدمة واحدة تبدأ بيها، مش ٥.',
      'اكتب وصف قصير: المشكلة، اللي هتعمله، اللي هتسلّمه، المدة.',
      'حدد سعرك انت؛ متسيبش الأداة تخترع سعر.',
      'أول ٣ طلبات خليهم بسعر أقل وخد تقييمات، بعدها ارفع.'
    ],
    steps: [
      'اختار خدمة واحدة تنفع مهارتك.',
      'اكتب وصف الخدمة في ٤ سطور.',
      'حدد السعر والمدة بنفسك.',
      'جهّز نموذج تسليم واحد.',
      'اطلب تقييم بعد كل طلب.'
    ],
    template: {
      prompt: 'أنت بتساعدني أكتب وصف خدمة على منصة شغل حر (زي خمسات).\nمهارتي: [اكتب مهارتك].\nهقدّم: [اكتب الخدمة].\nالمطلوب: عنوان في ٥ كلمات، وصف في ٤ سطور (المشكلة، اللي هعمله، اللي هسلّمه، المدة)، و٣ أسئلة اسألها للعميل قبل ما أبدأ.\nقواعد: متكتبش سعر، ومتوعدش بنتايج مضمونة، وبالمصري البسيط.',
      example: 'عنوان الخدمة: [اسم الخدمة في ٥ كلمات]\n\nالوصف:\n- المشكلة: [العميل بيعاني من إيه].\n- اللي هعمله: [الخطوات في سطرين].\n- اللي هتسلّمه: [ملف أو تصميم أو نص].\n- المدة: [عدد الأيام].\n\nالسعر: [اكتبه بنفسك، متسيبه لأي أداة].\n\n٣ أسئلة قبل ما أبدأ:\n١. إيه اللي محتاجه يطلع في الآخر بالظبط؟\n٢. فيه مثال عاجبك أقرب من اللي عايزه؟\n٣. الميعاد النهائي إمتى؟'
    },
    sources: [
      { title: 'Prompt engineering guide', url: 'https://platform.openai.com/docs/guides/prompt-engineering', publisher: 'OpenAI', last_verified: '2026-11' },
      { title: 'وزارة الاتصالات وتكنولوجيا المعلومات · مصر', url: 'https://mcit.gov.eg/', publisher: 'MCIT Egypt', last_verified: '2026-11' }
    ],
    related: ['cv-email', 'task-sell', 'prompt-context'],
    last_verified: '2026-12'
  },
  {
    id: 'learn-any-age',
    title: 'ينفع أتعلم AI وأنا كبير؟',
    aliases: ['ينفع اتعلم', 'اتعلم في سني', 'عمري كبير على التعلم', 'ابدا متأخر'],
    keywords: ['سن', 'عمر', 'تعلم', 'بداية', 'كبير', 'مبتدئ'],
    category: 'basics',
    short_answer: 'ينفع تتعلم AI في أي سن. اللي بيفرق مش العمر، هو إنك تبدأ بمهمة واحدة من شغلك وتكررها لحد ما تبقى عادة. أسبوع واحد كفاية تشوف فرق.',
    details: [
      'ابدأ بمهمة واحدة بتعملها كل أسبوع، مش ١٠ أدوات.',
      'اكتب طلب واضح مرة، واحفظه، وكرره.',
      'راجع الناتج قبل ما تستخدمه في شغل حقيقي.',
      'قيس الفرق بالوقت اللي وفرته، مش بعدد الأدوات.'
    ],
    steps: [
      'اختار مهمة واحدة بتاخد منك وقت كل أسبوع.',
      'جرّب تعملها بـAI مرة واحدة.',
      'احفظ الطلب اللي نفع.',
      'كررها ٣ مرات في أسبوع.',
      'قارن الوقت قبل وبعد.'
    ],
    template: {
      prompt: 'أنا مبتدئ وعمري [اكتب سنك] وعايز أتعلم الذكاء الاصطناعي من غير ما أضيع وقت.\nشغلي: [اكتب شغلك].\nالمهمة اللي بتاخد وقتي كل أسبوع: [اكتبها].\nاعمل لي خطة أسبوع واحد، ٥ دقايق في اليوم، كل يوم خطوة واحدة أقدر أعملها بنفسي.',
      example: 'خطة أسبوع واحد:\nاليوم ١: اختار مهمة واحدة بتعملها كل أسبوع.\nاليوم ٢: اكتب الطلب (السياق + المطلوب + الشكل).\nاليوم ٣: جرّبه على مهمة حقيقية.\nاليوم ٤: عدّل كلمة واحدة في الطلب وشوف الفرق.\nاليوم ٥: احفظ الطلب اللي نفع.\nاليوم ٦: جرّبه على مهمة تانية.\nاليوم ٧: احسب الوقت اللي وفرته.'
    },
    sources: [
      { title: 'UNESCO · Recommendation on the Ethics of AI', url: 'https://www.unesco.org/en/artificial-intelligence/recommendation-ethics', publisher: 'UNESCO', last_verified: '2026-11' },
      { title: 'WEF · Future of Jobs Report 2025', url: 'https://www.weforum.org/publications/the-future-of-jobs-report-2025/', publisher: 'World Economic Forum', last_verified: '2026-11' }
    ],
    related: ['what-is-ai', 'prompt-basics', 'start-learning'],
    last_verified: '2026-12'
  },
  {
    id: 'start-learning',
    title: 'أبدأ إزاي في الذكاء الاصطناعي؟',
    aliases: ['ابدا منين', 'ازاي ابدا', 'من الصفر', 'اول خطوة', 'اتعلم ازاي'],
    keywords: ['بداية', 'خطوة', 'تعلم', 'مبتدئ', 'خطة', 'أسبوع'],
    category: 'basics',
    short_answer: 'البداية الصح مش كورس طويل. خد مهمة واحدة من يومك، جرّب تعملها بأداة مجانية، وبعدها افهم ليه نجحت. كررها ٣ مرات وبقيت تعرف تستخدمها.',
    details: [
      'ابدأ بأداة مجانية من المتصفح، مش اشتراك.',
      'مهمة واحدة حقيقية أفضل من ١٠ فيديوهات.',
      'اكتب طلب فيه السياق والمطلوب والشكل.',
      'راجع الناتج، وخصوصًا الأرقام والأسماء.'
    ],
    steps: [
      'اختار مهمة واحدة من شغلك.',
      'جرّبها في ChatGPT أو Gemini المجاني.',
      'اكتب طلب واضح: سياق + مطلوب + شكل.',
      'راجع الناتج وعدّل كلمة واحدة.',
      'كررها ٣ مرات في أسبوع.'
    ],
    template: {
      prompt: 'أنا مبتدئ في الذكاء الاصطناعي. شغلي [اكتب شغلك]، وبتعب في [اكتب المهمة].\nاعمل لي خطة ٧ أيام، ٥ دقايق كل يوم، كل يوم خطوة واحدة أقدر أعملها بنفسي من غير اشتراك مدفوع.',
      example: '٧ أيام، ٥ دقايق كل يوم:\n١. اختار مهمة واحدة بتتعب فيها.\n٢. افتح ChatGPT من المتصفح (مجاني).\n٣. اكتب طلب: أنا في مصر، شغلي كذا، عايز كذا، وبالشكل ده.\n٤. راجع الناتج وعدّل كلمة واحدة.\n٥. احفظ الطلب اللي نفع.\n٦. جرّبه على مهمة تانية.\n٧. احسب الوقت اللي وفرته وقارنه.'
    },
    sources: [
      { title: 'OpenAI · الموقع الرسمي', url: 'https://openai.com/', publisher: 'OpenAI', last_verified: '2026-11' },
      { title: 'Gemini · الموقع الرسمي', url: 'https://gemini.google.com/', publisher: 'Google', last_verified: '2026-11' }
    ],
    related: ['learn-any-age', 'prompt-basics', 'what-is-ai'],
    last_verified: '2026-12'
  }
];
