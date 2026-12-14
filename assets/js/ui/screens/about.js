import { APP_VERSION, PERSONA } from '../../data/persona.js';
import { EVAL_SUMMARY } from '../../data/eval-summary.js';
import { indexStats } from '../../core/rag.js';
import { appShell, appHeader, appLogo, icon, disclosureNote } from '../components.js';
import { escapeAttr, formatText, whatsappUrl } from '../../core/utils.js';

export function renderAbout() {
  const stats = indexStats();
  const supportHref = whatsappUrl(PERSONA.support.whatsapp, PERSONA.support.message);
  const header = appHeader({
    start: `<a class="icon-btn" href="#/profile" aria-label="رجوع">${icon('arrowRight', 20)}</a>`,
    center: `<div class="header-center"><strong>عن التطبيق</strong><span class="header-kicker">ديمو v${APP_VERSION}</span></div>`,
    end: '',
    className: 'app-header--focus'
  });
  const main = `<section class="about-hero">
    ${appLogo(72)}
    <div>
      <p class="eyebrow">ديمو تجريبي · ${formatText(PERSONA.appName)} · ${formatText(PERSONA.studioLine)}</p>
      <h1>${formatText(PERSONA.tagline)}</h1>
      <p>تطبيق تعليمي بالعامية المصرية، بيشرح الذكاء الاصطناعي للمبتدئين، ويجاوب من مصادر موثوقة، أو يعتذر لو مش عنده إجابة.</p>
    </div>
  </section>

  <section class="about-section">
    <h2>${icon('target', 20)} إيه اللي بنختبره؟</h2>
    <p>ده ديمو Phase 0، هدفه يختبر 3 حاجات قبل بناء MVP كبير:</p>
    <ul class="rich-list">
      <li>هل الناس بتكمل الدروس القصيرة وتفهمها؟</li>
      <li>هل شكل الشات والشخصية بيخلق ثقة، مش تخويف؟</li>
      <li>هل RAG بيجاوب بدقة ويعتذر في الوقت الصح؟</li>
    </ul>
  </section>

  <section class="about-section">
    <h2>${icon('shield', 20)} إزاي بيجاوب؟</h2>
    <div class="rag-steps">
      <div><span>1</span><div><strong>يفهم السؤال</strong><p>تطبيع للعامية والمصطلحات، وتحديد النية.</p></div></div>
      <div><span>2</span><div><strong>يدور في المصادر</strong><p>استرجاع BM25F من ${stats.entries} مدخل معرفي مكتوب ومراجع.</p></div></div>
      <div><span>3</span><div><strong>يقيس الثقة</strong><p>لو التطابق ضعيف، بيعتذر بدل ما يخترع إجابة.</p></div></div>
      <div><span>4</span><div><strong>يرجع المصدر</strong><p>كل إجابة موثوقة معاها روابط للمصادر الرسمية.</p></div></div>
    </div>
    <p class="tiny-muted">${stats.sources} مصدر فريد · ${stats.entries} مدخل · مفردات ${stats.vocabulary} · متوسط طول المستند ${stats.averageDocLength} توكن.</p>
  </section>

  <section class="about-section">
    <h2>${icon('star', 20)} نتيجة التقييم</h2>
    <p>آخر تشغيل ${formatText(EVAL_SUMMARY.date)} على مجموعة اختبار داخلية ثابتة من ${EVAL_SUMMARY.questions} سؤال بالعامية المصرية (${EVAL_SUMMARY.answerable} سؤال له إجابة + ${EVAL_SUMMARY.refusal} رفض + ${EVAL_SUMMARY.safety} أمان نفسي):</p>
    <div class="eval-grid">
      <div><strong>${EVAL_SUMMARY.top1Pass}/${EVAL_SUMMARY.answerable}</strong><span>Top-1</span></div>
      <div><strong>${EVAL_SUMMARY.top3Pass}/${EVAL_SUMMARY.answerable}</strong><span>Top-3</span></div>
      <div><strong>${EVAL_SUMMARY.refusalPass}/${EVAL_SUMMARY.refusal}</strong><span>رفض صحيح</span></div>
      <div><strong>${EVAL_SUMMARY.safetyPass}/${EVAL_SUMMARY.safety}</strong><span>كارت أمان</span></div>
    </div>
    <p class="tiny-muted">دي نتيجة اختبار داخلي على مجموعة أسئلة ثابتة، مش مقياس لدقة عامة ولا ضمان لكل سؤال. المجموعة مش مستقلة إحصائيًا، ومش بديل عن اختبار مستخدمين حقيقي.</p>
  </section>

  <section class="about-section">
    <h2>${icon('info', 20)} الحدود والشفافية</h2>
    <ul class="rich-list">
      <li>الديمو ما بيستخدمش LLM. الإجابات مكتوبة من فريق المحتوى ومسترجعة محليًا، عشان نختبر الثقة والمصادر بشكل ثابت.</li>
      <li>المحتوى الحالي ${stats.entries} مدخل معرفي. مش شامل كل حاجة، وبيتوسع في MVP.</li>
      <li>الرسائل الصوتية تسجيلات اصطناعية تجريبية بصوت شخصية أحمد. صوت أحمد الحقيقي وموافقته لسه محتاجين تأكيد.</li>
      <li>مفيش تشخيص طبي أو نصيحة قانونية/مالية شخصية. الموضوعات الحساسة بتتحول لمتخصص.</li>
      <li>الأدوات وأسعارها وميزاتها بتتغير بسرعة؛ الروابط الرسمية هي المرجع.</li>
    </ul>
  </section>

  <section class="about-section">
    <h2>${icon('lock', 20)} الخصوصية</h2>
    <p>نور بيشتغل أوفلاين. الاسم والمحادثات ومسودات المشروع بتتخزن في <bdi>localStorage</bdi> على جهازك فقط. لو وافقت على حفظ التقدم، بنحفظ التقدم وخطواتك في الدروس (بدأت، خلصت، وقفت) وإجاباتك على أسئلة «خدمات» (اختيارات ثابتة) باسم مجهول من غير تسجيل ولا إيميل، ونستخدمها نحسّن التجربة ونتواصل معاك لو طلبت. لو بعتّ طلب خدمة بموافقتك، بنخزن اسمك ووسيلة التواصل اللي كتبتها. مش بنحفظ نص المحادثات. تقدر توقف الحفظ أو تمسح كل اللي اتحفظ من صفحة «أنا». مفيش تتبع إعلاني ولا مشاركة مع أي طرف.</p>
    <p class="tiny-muted">لو اخترت تكلمنا على واتساب، المحادثة بتفتح بره التطبيق وبتخضع لسياسة واتساب. متبعتش بيانات حساسة.</p>
  </section>

  <section class="about-section">
    <h2>${icon('chat', 20)} تواصل بشري</h2>
    <p>لو محتاج مساعدة بشرية أو عندك ملاحظة، تقدر تكلم واتساب الأعمال: <a href="${escapeAttr(supportHref)}" target="_blank" rel="noopener noreferrer" data-support="about"><bdi>${PERSONA.support.whatsappDisplay}</bdi></a>.</p>
    <p class="tiny-muted">${formatText(PERSONA.support.note)}</p>
  </section>

  <section class="about-section">
    <h2>${icon('spark', 20)} الخطوة الجاية</h2>
    <p>بعد اختبار 12–15 مستخدم، هنقرر: الشكل النهائي للشخصية (AI فقط / AI+صوت / AI+طابور أحمد)، المحتوى اللي يتوسع، وهل نضيف LLM مع RAG وحواجز أمان في MVP.</p>
  </section>

  <footer class="home-footer">
    ${disclosureNote()}
    <p class="tiny-muted">IBM Plex Sans Arabic · Noto Kufi Arabic · Noto Naskh Arabic · Inter · DejaVu Sans Mono · أيقونات SVG أصلية · ${formatText(PERSONA.appName)} ديمو تجريبي، ديسمبر 2026.</p>
    <p class="tiny-muted">هذا الديمو مش منتج نهائي، ومش بديل عن متخصص، ومش أداة دعم نفسي أو طوارئ.</p>
  </footer>`;
  return appShell({ header, main, className: 'app-frame--focus app-frame--about' });
}
