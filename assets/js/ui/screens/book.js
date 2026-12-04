import { PERSONA } from '../../data/persona.js';
import { bookReward } from '../../data/reward.js';
import { appShell, appHeader, bookRewardCard, appLogo, brandLockup, icon } from '../components.js';
import { formatText } from '../../core/utils.js';

const STATUS = [
  { label: 'المخطوطة', value: 'قيد الكتابة', icon: 'edit' },
  { label: 'الغلاف', value: 'لسه بيتجهز', icon: 'layout' },
  { label: 'السعر', value: 'لسه متحددش', icon: 'package' },
  { label: 'طريقة الشراء', value: 'لسه متحددش', icon: 'shield' }
];

const PRINCIPLES = [
  {
    icon: 'book',
    title: 'نفس المنهج',
    text: 'الكتاب مبني على نفس الرحلة: فهم AI، كتابة طلب واضح، وتطوير الرد بدل الاكتفاء بأول إجابة.'
  },
  {
    icon: 'chat',
    title: 'لغة مصرية مباشرة',
    text: 'شرح من غير تعقيد، بأمثلة من الشغل والحياة اليومية، وبنفس نبرة التجربة التعليمية.'
  },
  {
    icon: 'target',
    title: 'تطبيق قبل الكلام',
    text: 'كل جزء بيقف عند خطوة عملية تقدر تجربها بنفسك، مش مجرد قراءة.'
  }
];

export function renderBook(state) {
  const header = appHeader({
    start: brandLockup({ size: 32, label: PERSONA.appName }),
    center: '',
    end: `<a class="icon-btn" href="#/home" aria-label="رجوع للتجربة">${icon('close', 20)}</a>`,
    className: 'app-header--book'
  });

  const main = `
    <section class="book-hero">
      <div class="book-hero__meta">
        <span>ARTELLIGENCE · DIGITAL BOOK</span>
        <span class="book-hero__status">${formatText(PERSONA.book.status)}</span>
      </div>
      <div class="book-hero__mark">${appLogo(104)}</div>
      <p class="book-hero__kicker" dir="ltr">ART • INTELLIGENCE • IMPACT</p>
      <h1>${formatText(PERSONA.book.title)}</h1>
      <p class="book-hero__lede">${formatText(PERSONA.book.lede)}</p>
      <p class="book-hero__note">${formatText(PERSONA.book.note)}</p>
      <a class="btn btn--light" href="${state.profile.onboarded ? '#/home' : '#/onboarding'}">
        ${state.profile.onboarded ? 'ارجع للتجربة' : 'ابدأ التجربة المجانية'} ${icon('chevronLeft', 16)}
      </a>
      <p class="book-hero__micro">${formatText(PERSONA.book.placeholder)}</p>
    </section>

    ${state.profile.onboarded ? bookRewardCard(bookReward(state)) : ''}

    <section class="book-section">
      <p class="eyebrow">الاتجاه العام</p>
      <h2>الكتاب هيكمّل نفس الطريق</h2>
      <p>دي مش تفاصيل نهائية، لكنها المبادئ اللي المخطوطة بتتبني عليها. أي تفاصيل جديدة هتتعلن هنا أول ما تكون جاهزة.</p>
      <div class="book-principles">
        ${PRINCIPLES.map((item) => `<div class="book-principle">
          <span class="book-principle__icon">${icon(item.icon, 17)}</span>
          <div>
            <h3>${formatText(item.title)}</h3>
            <p>${formatText(item.text)}</p>
          </div>
        </div>`).join('')}
      </div>
    </section>

    <section class="book-section">
      <p class="eyebrow">حالة الإصدار</p>
      <h2>إيه اللي لسه بيتجهز؟</h2>
      <div class="book-status">
        ${STATUS.map((item) => `<div class="book-status__row">
          <span class="book-status__label">${icon(item.icon, 15)} ${formatText(item.label)}</span>
          <span class="book-status__value">${formatText(item.value)}</span>
        </div>`).join('')}
      </div>
      <p class="tiny-muted">مفيش تاريخ إطلاق أو سعر معلن لحد ما المخطوطة والغلاف يخلصوا. مش بناخد حجز أو دفع في المرحلة دي.</p>
    </section>

    <section class="book-section book-section--split">
      <div>
        <p class="eyebrow">التجربة الحالية</p>
        <h2>جرّب المنهج قبل الكتاب</h2>
        <p>الديمو الحالي فيه 3 دروس قصيرة، مشروع عملي، ومساعد بيجاوب من مصادر أو يعتذر لو مش متأكد. تقدر تبدأ من غير تسجيل.</p>
      </div>
      <a class="btn btn--outline" href="${state.profile.onboarded ? '#/home' : '#/onboarding'}">${state.profile.onboarded ? 'كمّل الرحلة' : 'ابدأ الآن'} ${icon('chevronLeft', 15)}</a>
    </section>

    <footer class="book-footer">
      <span class="brand-wordmark">ARTELLIGENCE</span>
      <span dir="ltr">${formatText(PERSONA.brandLine)}</span>
    </footer>
  `;

  return appShell({ header, main, className: 'app-frame--book app-frame--focus' });
}
