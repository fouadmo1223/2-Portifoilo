// Shared by server and client. UI strings live here; page copy is in content/site.js and
// records (projects, jobs, profile) are in MongoDB as { en, ar }.
export const LOCALES = ['en', 'ar']
export const DEFAULT_LOCALE = 'en'
export const LOCALE_COOKIE = 'p3d_lang'

export const isLocale = (v) => LOCALES.includes(v)
export const dirOf = (locale) => (locale === 'ar' ? 'rtl' : 'ltr')

// Pick the right language from a { en, ar } field, falling back to English.
export function pick(field, locale) {
  if (field == null) return ''
  if (typeof field === 'string') return field
  return (locale === 'ar' ? field.ar : field.en) || field.en || field.ar || ''
}
export function pickList(field, locale) {
  if (!field) return []
  const list = locale === 'ar' ? field.ar : field.en
  return list?.length ? list : field.en || []
}

export const dictionaries = {
  en: {
    nav: { classic: 'Classic portfolio', cv: 'Full stack CV' },
    project: { back: 'All work', year: 'Year', live: 'Visit live', code: 'Source', overview: 'Overview', features: 'Highlights', gallery: 'Gallery', next: 'Next project', role: 'Category', tech: 'Technologies', password: 'Store password', copy: 'Copy password', copied: 'Copied', resize: 'Pull the edge', desktop: 'Desktop', phone: 'Phone' },
    contact: {
      copy: 'Copy email', mail: 'Email',
      copied: 'Copied',
      failed: 'The message could not be sent. Please try again, or write to me by email.',
      letter: {
        dear: 'Hi Fouad,',
        name: 'my name is',
        namePh: 'your name',
        about: "and I'd like to talk about",
        aboutPh: 'a project, a role, an idea…',
        reach: 'You can reach me at',
        emailPh: 'you@email.com',
        detailsPh: 'A few details: goals, timeline, links…',
        send: 'Send message',
        sending: 'Sending…',
        sent: 'Thank you, your message is on its way. I usually reply within a day.',
        another: 'Send another',
      },
    },
    chat: { drag: 'Drag to move · Shift + arrows also work',
      open: 'Ask my AI',
      title: 'Ask about my work',
      intro: "Hi! I'm Fouad's AI representative. Ask me about projects, skills or experience.",
      placeholder: 'Type a question…',
      send: 'Send',
      error: 'The assistant is unavailable right now. Please try again shortly.',
      suggestions: ['What have you built with Next.js?', 'Show me your e-commerce work', 'What is your experience?'],
    },
    footer: { take: 'Take my card', save: 'Save my contact', flip: 'Flip it', phone: 'Phone', top: 'Back to top', pages: 'On this site', elsewhere: 'Elsewhere', write: 'Write to me', papers: 'CV', now: 'Right now', open: 'Open to work', busy: 'Fully booked', at: 'at', name: 'Move over my name' },
    a11y: { skip: 'Skip to content', main: 'Main', menu: 'Menu', close: 'Close', language: 'العربية' },
    cursor: { open: 'Open', drag: 'Drag', press: 'Press' },
    notFound: { title: '404: no route matches.', back: 'Back to the home page' },
  },
  ar: {
    nav: { classic: 'النسخة الكلاسيكية', cv: 'السيرة الذاتية' },
    project: { back: 'كل الأعمال', year: 'السنة', live: 'زيارة الموقع', code: 'الكود', overview: 'نظرة عامة', features: 'أبرز المزايا', gallery: 'معرض الصور', next: 'المشروع التالي', role: 'التصنيف', tech: 'التقنيات', password: 'كلمة مرور المتجر', copy: 'نسخ كلمة المرور', copied: 'تم النسخ', resize: 'اسحب الحافة', desktop: 'سطح المكتب', phone: 'الهاتف' },
    contact: {
      copy: 'نسخ البريد', mail: 'البريد',
      copied: 'تم النسخ',
      failed: 'تعذّر إرسال الرسالة. حاول مرة أخرى أو راسلني عبر البريد.',
      letter: {
        dear: 'أهلًا فؤاد،',
        name: 'اسمي',
        namePh: 'اسمك',
        about: 'وأود التحدث معك بخصوص',
        aboutPh: 'مشروع، وظيفة، فكرة…',
        reach: 'يمكنك التواصل معي على',
        emailPh: 'you@email.com',
        detailsPh: 'بعض التفاصيل: الأهداف، الجدول الزمني، الروابط…',
        send: 'إرسال الرسالة',
        sending: 'جارٍ الإرسال…',
        sent: 'شكرًا لك، وصلت رسالتك، وعادةً أرد خلال يوم.',
        another: 'إرسال رسالة أخرى',
      },
    },
    chat: { drag: 'اسحب للتحريك',
      open: 'اسأل مساعدي',
      title: 'اسأل عن أعمالي',
      intro: 'أهلًا! أنا المساعد الذكي لفؤاد. اسألني عن المشاريع أو المهارات أو الخبرة.',
      placeholder: 'اكتب سؤالك…',
      send: 'إرسال',
      error: 'المساعد غير متاح حاليًا. حاول مرة أخرى بعد قليل.',
      suggestions: ['ما الذي بنيته باستخدام Next.js؟', 'أرني مشاريع المتاجر الإلكترونية', 'ما هي خبراتك؟'],
    },
    footer: { take: 'خذ بطاقتي', save: 'احفظ جهة الاتصال', flip: 'اقلبها', phone: 'الهاتف', top: 'إلى الأعلى', pages: 'في الموقع', elsewhere: 'روابط', write: 'راسلني', papers: 'السيرة الذاتية', now: 'الآن', open: 'متاح للعمل', busy: 'مشغول حاليًا', at: 'في', name: 'مرّر فوق اسمي' },
    a11y: { skip: 'انتقل إلى المحتوى', main: 'الرئيسية', menu: 'القائمة', close: 'إغلاق', language: 'English' },
    cursor: { open: 'افتح', drag: 'اسحب', press: 'اضغط' },
    notFound: { title: 'لا يوجد مسار بهذا العنوان.', back: 'العودة إلى الرئيسية' },
  },
}

export const getDictionary = (locale) => dictionaries[isLocale(locale) ? locale : DEFAULT_LOCALE]
