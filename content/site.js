// Editorial content for the home page, in English and Arabic.
// Facts come from the two CVs in /public, the project notes in the database and the public repositories.
// Things that change often (profile, jobs, the project archive) live in MongoDB and are edited in /admin.

const L = (en, ar) => ({ en, ar })

export const content = {
  hero: {
    role: L('Full stack developer', 'مطوّر ويب متكامل'),
    headline: L('From the first query to the last pixel.', 'من أول استعلام حتى آخر بكسل.'),
    intro: L(
      'I build web and mobile products end to end: React and Next.js on the screen, Node and Nest behind it, and automations that keep the boring parts running on their own.',
      'أبني منتجات ويب وموبايل من البداية للنهاية: React وNext.js على الشاشة، وNode وNest خلفها، وأتمتة تتولى الأعمال المتكررة وحدها.',
    ),
    work: L('See the work', 'شاهد الأعمال'),
    cv: L('Download CV', 'حمّل السيرة الذاتية'),
    hint: L('Scroll to take me apart.', 'حرّك المؤشر لتضيئني، ومرّر لتفكّكني.'),
    portraitAlt: L('Portrait of Fouad Mohamed at night', 'صورة فؤاد محمد ليلاً'),
    panel: {
      now: L('Working at', 'أعمل في'),
      base: L('Based in', 'المقر'),
      time: L('Local time', 'التوقيت'),
      status: L('Status', 'الحالة'),
      open: L('Open to work', 'متاح للعمل'),
      busy: L('Booked', 'مشغول'),
      front: L('Frontend', 'الواجهة'),
      back: L('Backend', 'الخلفية'),
      auto: L('Automation', 'الأتمتة'),
    },
    stats: {
      years: L('years building', 'سنوات خبرة'),
      projects: L('projects in the archive', 'مشروعًا في الأرشيف'),
      workflows: L('n8n workflows', 'مسار أتمتة على n8n'),
      packages: L('npm packages', 'حزمتان على npm'),
    },
  },

  statement: {
    label: L('Hello', 'أهلًا'),
    short: [
      L('Anyone can make a screen.', 'أي شخص يستطيع رسم شاشة.'),
      L('I build what happens after the tap: the request it sends, the rule that checks it, the row it writes, and the answer someone sees half a second later.', 'أنا أبني ما يحدث بعد الضغطة: الطلب الذي تُرسله، والقاعدة التي تتحقق منه، والصف الذي يُكتب، والنتيجة التي يراها شخص بعد نصف ثانية.'),
    ],
    dive: [
      [L('The tap', 'الضغطة'), L('I build what happens after it.', 'أنا أبني ما يحدث بعدها.')],
      [L('The request', 'الطلب'), L('What the button asks for, and in which language.', 'ما الذي يطلبه الزر، وبأي لغة.')],
      [L('The rule', 'القاعدة'), L('Only sellers who passed the check get through.', 'لا يمر إلا البائع الذي اجتاز التحقق.')],
      [L('The row', 'الصف'), L('One line in a database, found among all the others.', 'سطر واحد في قاعدة البيانات، بين كل السطور.')],
      [L('The answer', 'النتيجة'), L('And someone sees it, half a second later.', 'ويراها شخص ما، بعد نصف ثانية.')],
    ],
    // One sentence, told one stage at a time while the page falls through a button.
    lines: [
      L('Anyone can make a screen.', 'أي شخص يستطيع رسم شاشة.'),
      L('I care about what happens after the tap: the request it sends,', 'ما يهمني هو ما يحدث بعد الضغطة: الطلب الذي تُرسله،'),
      L('the rule that checks it,', 'والقاعدة التي تتحقق منه،'),
      L('the row it writes,', 'والصف الذي يُكتب،'),
      L('and the person who sees the answer half a second later.', 'والشخص الذي يرى النتيجة بعد نصف ثانية.'),
    ],
    button: L('Place order', 'أكمل الطلب'),
    press: L('Press it. The next half second is slowed down to your scroll.', 'اضغط الزر. نصف الثانية التالية تتباطأ مع تمريرك.'),
    answer: L('Order 1041 confirmed', 'تم تأكيد الطلب 1041'),
    answerText: L('Two burgers, on the way.', 'قطعتا برجر في الطريق إليك.'),
    closing: L('I build that whole path, in Arabic and in English, and I own it when it breaks.', 'أبني هذا المسار كله بالعربية والإنجليزية، وأتحمل مسؤوليته حين يتعطل.'),
  },

  about: {
    label: L('About', 'نبذة'),
    title: L('Engineer by degree, builder by habit', 'مهندس بالدراسة وصانع بالعادة'),
    hint: L('Pick anything up. Press it to hear about it.', 'التقط أي شيء، واضغط عليه لتعرف قصته.'),
    text: [
      L(
        'I studied computer engineering at Mansoura University and took the frontend track at ITI. Since October 2023 I have shipped full-stack sites, an e-learning platform, Zid storefronts and production apps for Saudi clients.',
        'درست هندسة الحاسبات في جامعة المنصورة ومسار الواجهات في معهد ITI. منذ أكتوبر 2023 أطلقت مواقع متكاملة ومنصة تعليمية ومتاجر على زد وتطبيقات إنتاجية لعملاء في السعودية.',
      ),
      L(
        'I am happiest on projects where I can follow a feature all the way down: design the table, write the endpoint, build the screen, then watch someone use it.',
        'أفضل المشاريع عندي هي التي أتابع فيها الميزة حتى النهاية: أصمم الجدول وأكتب الـ endpoint وأبني الشاشة، ثم أرى شخصًا يستخدمها.',
      ),
    ],
    studied: L('Studied at', 'درست في'),
    globe: L('A globe of light with lines from Mansoura, Egypt to other cities', 'كرة أرضية من الضوء تخرج منها خطوط من المنصورة إلى مدن أخرى'),
    rows: { now: L('Currently at', 'أعمل حاليًا في') },
    dir: L('ltr', 'rtl'),
    desk: L('My desk, seen from above', 'مكتبي من الأعلى'),
    mess: L('Make a mess', 'بعثر المكتب'),
    tidy: L('Tidy up', 'رتّب المكتب'),
    book: L('Computer Engineering', 'هندسة الحاسبات'),
    badge: L('Frontend, React', 'واجهات React'),
    note: L('n8n workflows', 'مسار أتمتة على n8n'),
    things: {
      book: { name: L('The degree', 'الشهادة'), text: L('Five years of how computers work, before anyone let me make one look nice.', 'خمس سنوات في فهم كيف تعمل الحواسيب، قبل أن أجعل واجهاتها جميلة.') },
      laptop: { name: L('The day job', 'العمل اليومي'), text: L('Dashboards, stores and delivery apps. Press again to see the next one on the screen.', 'لوحات تحكم ومتاجر وتطبيقات توصيل. اضغط مرة أخرى لترى التالي على الشاشة.') },
      phone: { name: L('The app in your hand', 'التطبيق في يدك'), text: L('Wyngo, a delivery platform where customers, stores, drivers and admins watch the same order move.', 'وينجو، منصة توصيل يتابع فيها العميل والمتجر والمندوب والإدارة حركة الطلب نفسه.') },
      badge: { name: L('The frontend track', 'مسار الواجهات'), text: L('Where the engineering met the interface, and React became the daily tool.', 'هنا التقت الهندسة بالواجهة، وأصبح React أداتي اليومية.') },
      notebook: { name: L('How I start', 'كيف أبدأ'), text: L('Table, endpoint, screen. I sketch all three before I write any of them, then follow the feature all the way down.', 'جدول ثم endpoint ثم شاشة. أرسم الثلاثة قبل أن أكتب أيًا منها، ثم أتابع الميزة حتى النهاية.') },
      clock: { name: L('My clock', 'ساعتي'), text: L('It shows the real time where I work. I take remote work, and I am open to relocating.', 'تعرض الوقت الحقيقي حيث أعمل. أعمل عن بُعد، ومستعد للانتقال.') },
      box: { name: L('Shipped to npm', 'منشور على npm'), text: L('Renderwise shows why React components re-render. Animated UI Kit, the second package, is published too.', 'توضّح Renderwise لماذا يُعاد رسم مكوّنات React. والحزمة الثانية هي Animated UI Kit.') },
      note: { name: L('The boring parts', 'الأجزاء المملة'), text: L('Fifteen workflows that answer, sort and send things, so a person does not have to. They are free to copy.', 'خمسة عشر مسارًا ترد وتصنّف وترسل بدلًا من شخص. يمكنك نسخها مجانًا.') },
    },
  },

  expertise: {
    label: L('Expertise', 'الخبرات'),
    title: L('Every layer, one developer', 'كل الطبقات ومطوّر واحد'),
    hint: L('Pick a layer', 'اختر طبقة'),
    used: L('Used on', 'استُخدمت في'),
    layers: [
      {
        key: 'ui', name: L('Interface', 'الواجهة'),
        text: L('Component systems that survive real content, small screens and right-to-left layouts.', 'أنظمة مكوّنات تصمد أمام المحتوى الحقيقي والشاشات الصغيرة والاتجاه من اليمين لليسار.'),
        items: ['React', 'Next.js', 'React Native', 'Astro', 'TypeScript', 'JavaScript', 'Redux Toolkit', 'Tailwind CSS', 'shadcn/ui', 'Material UI', 'Bootstrap'], used: ['Wyngo', 'Souq', 'Nibras'],
      },
      {
        key: 'motion', name: L('Motion', 'الحركة'),
        text: L('Movement that explains where things came from, and holds frame rate while it does.', 'حركة توضّح من أين جاءت الأشياء دون أن تُبطئ الصفحة.'),
        items: ['GSAP', 'Framer Motion', 'Motion', 'Lenis', 'Chart.js'], used: ['Nourscene', 'Ejjadh', 'animated-ui-kit'],
      },
      {
        key: 'api', name: L('API and auth', 'الـ API والصلاحيات'),
        text: L('Endpoints with one response shape, roles that are checked on the server, and live updates over sockets.', 'خدمات بشكل رد موحّد، وصلاحيات تُفحص على الخادم، وتحديثات لحظية عبر sockets.'),
        items: ['Node.js', 'Express.js', 'Nest.js', 'PHP', 'Laravel', 'REST APIs', 'JWT', 'OAuth', 'NextAuth', 'Socket.io', 'WebSockets'], used: ['Souq API', 'Iron API', 'Nibras API'],
      },
      {
        key: 'data', name: L('Data', 'البيانات'),
        text: L('Schemas planned around the questions the product will ask, not around the first form.', 'قواعد بيانات مبنية على أسئلة المنتج لا على أول نموذج إدخال.'),
        items: ['MongoDB', 'Mongoose', 'PostgreSQL', 'SQL', 'Redis'], used: ['Nibras', 'Al-Nujoom', 'Marginalia'],
      },
      {
        key: 'auto', name: L('Automation', 'الأتمتة'),
        text: L('n8n workflows with AI agents, document search, chat bots and approval steps a person controls.', 'مسارات n8n مع وكلاء ذكاء اصطناعي وبحث في المستندات وروبوتات محادثة وخطوات موافقة بيد الإنسان.'),
        items: ['n8n', 'RAG', 'Telegram', 'WhatsApp', 'Google Workspace', 'Supabase', 'Pinecone'], used: ['Nourscene', 'Al-Nujoom'],
      },
      {
        key: 'ops', name: L('Delivery', 'النشر'),
        text: L('Containers, pipelines and measurements, so releases are boring and speed is a number.', 'حاويات وخطوط نشر وقياسات، ليكون الإطلاق هادئًا والسرعة رقمًا واضحًا.'),
        items: ['Docker', 'GitHub Actions', 'CI/CD', 'Vercel', 'Google Cloud', 'Jest', 'SEO', 'Core Web Vitals'], used: ['Taskforge', 'Renderwise'],
      },
    ],
  },

  selected: {
    label: L('Work', 'الأعمال'),
    title: L('Selected work', 'أعمال مختارة'),
    hint: L('Scroll to turn the board, or pick a project.', 'مرّر لتدور اللوحة، أو اختر مشروعًا.'),
    next: L('Next', 'التالي'),
    live: L('Visit live', 'زيارة الموقع'),
    code: L('Source', 'الكود'),
    read: L('Read the case', 'تفاصيل المشروع'),
    items: [
      {
        slug: 'wyngo', name: 'Wyngo', image: 'wyngo', phone: 'wyngo-m',
        line: L('Four apps watching the same moving dot', 'أربعة تطبيقات تتابع النقطة نفسها'),
        text: L('A real-time delivery platform with customer, admin, store and delivery apps. Orders update instantly, drivers move on a live map, and each role sees only its own controls.', 'منصة توصيل لحظية تضم تطبيقات للعميل والإدارة والمتجر والمندوب. الطلبات تتحدّث فورًا، والمندوب يتحرك على خريطة حية، وكل دور يرى أدواته فقط.'),
        stack: ['Next.js', 'React', 'Google Maps', 'Socket.io', 'Redux Saga', 'GSAP'], live: 'https://wyngo.sa',
      },
      {
        slug: 'nourscene', name: 'Nourscene', image: 'nourscene', phone: 'nourscene-m',
        line: L('A studio site its own team can edit', 'موقع وكالة يحرّره فريقها بنفسه'),
        text: L('Built full stack: an animated Arabic and English site, an admin dashboard, and a Nest.js API that manages every piece of content.', 'مشروع متكامل: موقع متحرك بالعربية والإنجليزية، ولوحة تحكم، وواجهة برمجية بـ Nest.js تدير كل المحتوى.'),
        stack: ['Next.js', 'next-intl', 'Nest.js', 'MongoDB', 'Tailwind CSS'], live: 'https://nsn.sa',
      },
      {
        slug: 'souq-front', name: 'Souq', image: 'souq', phone: 'souq-m', second: 'souqdash',
        line: L('One marketplace, a door for everyone', 'سوق واحد وباب لكل شخص'),
        text: L('A multi-vendor marketplace: storefront, admin and vendor dashboard, React Native app and the REST API that keeps them in step.', 'سوق متعدد البائعين: واجهة متجر، ولوحة للإدارة والبائعين، وتطبيق React Native، وواجهة برمجية تربط بينها جميعًا.'),
        stack: ['Next.js', 'React Native', 'Redux Toolkit', 'Nest.js', 'MongoDB'], live: 'https://souq-front-five.vercel.app', code: 'https://github.com/fouadmo1223/SOUQ-Front',
      },
      {
        slug: 'al-nasr-store', name: 'Al Nasr Store', image: 'alnasr', phone: 'alnasr-m',
        line: L('A football club store in production on Zid', 'متجر نادٍ رياضي يعمل على زد'),
        text: L('A production storefront on the Zid platform. I customised and extended its React theme with Tailwind CSS and shadcn/ui while at Neoxero.', 'متجر إلكتروني فعلي على منصة زد. خصّصت قالبه المبني بـ React ووسّعته باستخدام Tailwind CSS وshadcn/ui أثناء عملي في نيوزيرو.'),
        stack: ['React', 'Tailwind CSS', 'shadcn/ui', 'Zid'], live: 'https://store.alnassr.sa',
      },
      {
        slug: 'marginalia', name: 'Marginalia', image: 'marginalia', phone: 'marginalia-m',
        line: L('A quiet place to publish', 'مكان هادئ للنشر'),
        text: L('A social blogging platform with publishing, comments, follows, real-time notifications and a moderation dashboard, on Astro with React where it earns it.', 'منصة تدوين اجتماعية: نشر وتعليقات ومتابعات وإشعارات لحظية ولوحة إشراف، مبنية بـ Astro مع React حيث يلزم فقط.'),
        stack: ['Astro', 'React', 'TypeScript', 'MongoDB', 'GSAP'], live: 'https://marginalia-ten-sandy.vercel.app', code: 'https://github.com/fouadmo1223/Marginalia',
      },
      {
        slug: 'nibras-website', name: 'Nibras', image: 'nibras', phone: 'nibras-m',
        line: L('Several front doors, one API', 'أبواب كثيرة وواجهة برمجية واحدة'),
        text: L('A learning platform: a student site with Stripe checkout and certificates, a staff dashboard and a mobile app, all speaking to one Nest.js API.', 'منصة تعليمية: موقع للطلاب بدفع عبر Stripe وشهادات، ولوحة للإدارة، وتطبيق موبايل، وكلها تتحدث مع واجهة برمجية واحدة بـ Nest.js.'),
        stack: ['Next.js', 'Nest.js', 'PostgreSQL', 'Prisma', 'Stripe'], live: 'https://nibras-front-end.vercel.app', code: 'https://github.com/fouadmo1223/Nibras-BackEnd',
      },
    ],
  },

  spotlight: {
    label: L('Case study', 'دراسة حالة'),
    name: 'Nibras',
    guard: L('permission checked on every route', 'فحص الصلاحية في كل مسار'),
    clients: [L('Student site', 'موقع الطلاب'), L('Dashboard', 'لوحة التحكم'), L('Mobile app', 'تطبيق الموبايل')],
    title: L('Several front doors, one API', 'أبواب كثيرة وواجهة برمجية واحدة'),
    intro: L('Nibras is a learning platform: a student site, a staff dashboard and a mobile app, all speaking to one backend.', 'نبراس منصة تعليمية: موقع للطلاب، ولوحة للإدارة والمدرّسين، وتطبيق موبايل، وكلها تتحدث مع خلفية واحدة.'),
    links: [
      { label: L('Student site', 'موقع الطلاب'), url: 'https://nibras-front-end.vercel.app' },
      { label: L('Dashboard', 'لوحة التحكم'), url: 'https://nibras-dashboard-phi.vercel.app' },
      { label: L('API source', 'كود الـ API'), url: 'https://github.com/fouadmo1223/Nibras-BackEnd' },
    ],
    steps: [
      { image: 'nibras', title: L('The problem', 'المشكلة'), text: L('Students, instructors and admins look at the same course and need different truths about it. Copy the rules into every app and they drift apart.', 'الطالب والمدرّس والإداري ينظرون إلى الكورس نفسه ويحتاج كل منهم إلى صورة مختلفة عنه. وإذا نُسخت القواعد في كل تطبيق فسرعان ما تتباعد.'), points: [] },
      { image: 'nibrascourses', title: L('The student side', 'جانب الطالب'), text: L('Next.js 16 with a course catalogue, Stripe checkout, a lesson player, progress and certificates. Fully bilingual, built on logical CSS properties.', 'Next.js 16 مع كتالوج كورسات ودفع عبر Stripe ومشغّل دروس ومتابعة للتقدّم وشهادات. ثنائي اللغة بالكامل ومبني على خصائص CSS المنطقية.'), points: [L('Orders confirmed by a Stripe webhook', 'تأكيد الطلبات عبر webhook من Stripe'), L('An assistant limited to the signed-in student’s own data', 'مساعد ذكي محصور في بيانات الطالب نفسه')] },
      { image: 'nibrasdash', title: L('The staff side', 'جانب الإدارة'), text: L('React 19 and Vite. The interface shows or hides controls by permission, but never decides access. That is the API’s job.', 'React 19 مع Vite. الواجهة تُظهر الأدوات أو تخفيها حسب الصلاحية، لكنها لا تقرّر الوصول. هذا عمل الـ API.'), points: [L('Video uploads go straight to storage, with real progress', 'رفع الفيديو مباشرة إلى التخزين مع شريط تقدّم حقيقي'), L('Instructors submit, admins approve', 'المدرّس يقدّم والإداري يوافق')] },
      { image: null, title: L('The backend', 'الخلفية'), text: L('A Nest.js API on Prisma and PostgreSQL. Every route needs a permission unless it is marked public, and every response has the same shape in both languages.', 'واجهة برمجية بـ Nest.js على Prisma وPostgreSQL. كل مسار يحتاج إلى صلاحية ما لم يُحدَّد أنه عام، وكل رد له الشكل نفسه باللغتين.'), points: [L('Rotating refresh tokens for web and mobile', 'تدوير refresh tokens للويب والموبايل'), L('The same payment is never applied twice', 'لا تُطبَّق الدفعة نفسها مرتين'), L('Integration tests against a real database', 'اختبارات تكامل على قاعدة بيانات حقيقية')] },
    ],
  },

  archive: {
    label: L('Archive', 'الأرشيف'),
    title: L('Everything I have shipped', 'كل ما أطلقته'),
    filter: L('Filter by stack', 'تصفية حسب التقنية'),
    open: L('Open project', 'افتح المشروع'),
    prev: L('Previous project', 'المشروع السابق'),
    next: L('Next project', 'المشروع التالي'),
    store: { password: L('Store password', 'كلمة مرور المتجر'), copy: L('Copy password', 'نسخ كلمة المرور'), copied: L('Copied', 'تم النسخ') },
  },

  experience: {
    label: L('Experience', 'الخبرة العملية'),
    title: L('Where the time went', 'أين ذهب الوقت'),
    hint: L('Scroll to turn back time, or drag the dial.', 'مرّر لتعود بالزمن، أو اسحب القرص.'),
    present: L('Present', 'حتى الآن'),
    months: L('months', 'شهرًا'),
  },

  process: {
    label: L('Process', 'طريقة العمل'),
    title: L('How a feature ships', 'كيف تخرج الميزة للنور'),
    steps: [
      { key: 'ask', name: L('Ask', 'السؤال'), text: L('Who needs it, what already exists, and what would make us say it worked.', 'من يحتاجها، وما الموجود بالفعل، وكيف نعرف أنها نجحت.'), out: L('Scope and constraints', 'النطاق والقيود') },
      { key: 'model', name: L('Model', 'النمذجة'), text: L('Tables, routes and roles first. Cheap to change on paper, expensive in production.', 'الجداول والمسارات والأدوار أولًا. تغييرها على الورق سهل وفي الإنتاج مكلف.'), out: L('Schema and API contract', 'قاعدة البيانات وعقد الـ API') },
      { key: 'build', name: L('Build', 'البناء'), text: L('Endpoint and screen together, with real content, both directions and every empty state.', 'الـ endpoint والشاشة معًا، بمحتوى حقيقي وبالاتجاهين ومع كل حالة فارغة.'), out: L('A working slice', 'جزء يعمل بالكامل') },
      { key: 'test', name: L('Prove', 'الإثبات'), text: L('Slow phone, keyboard only, wrong password, double click. Then measure and trim.', 'هاتف بطيء، ولوحة مفاتيح فقط، وكلمة مرور خاطئة، ونقرتان متتاليتان. ثم القياس والتخفيف.'), out: L('Tests and numbers', 'اختبارات وأرقام') },
      { key: 'ship', name: L('Ship', 'الإطلاق'), text: L('Through a pipeline, watched after release, with an automation for whatever would wake someone up.', 'عبر خط نشر، مع متابعة بعد الإطلاق، وأتمتة لكل ما قد يوقظ أحدًا ليلًا.'), out: L('Live and looked after', 'منشور وتحت المتابعة') },
    ],
  },

  capabilities: {
    label: L('Services', 'الخدمات'),
    title: L('What I can build for you', 'ما أستطيع بناءه لك'),
    pieces: [
      { key: 'web', name: L('Web applications', 'تطبيقات الويب'), text: L('Production apps in Next.js and React with roles, live data and dashboards.', 'تطبيقات إنتاجية بـ Next.js وReact مع أدوار وبيانات حية ولوحات تحكم.') },
      { key: 'api', name: L('APIs and backends', 'الخدمات الخلفية'), text: L('Node, Express and Nest services with auth, permissions and payments.', 'خدمات Node وExpress وNest مع تسجيل دخول وصلاحيات ومدفوعات.') },
      { key: 'auto', name: L('AI and automation', 'الذكاء الاصطناعي والأتمتة'), text: L('n8n workflows, RAG assistants, WhatsApp and Telegram bots.', 'مسارات n8n ومساعدون يجيبون من مستنداتك وروبوتات واتساب وتيليجرام.') },
      { key: 'mobile', name: L('Mobile apps', 'تطبيقات الموبايل'), text: L('React Native apps that share logic with the web product.', 'تطبيقات React Native تشارك المنطق مع نسخة الويب.') },
      { key: 'shops', name: L('Storefronts', 'المتاجر'), text: L('Shopify Liquid themes, Zid storefronts and Webflow sites.', 'قوالب Shopify ومتاجر زد ومواقع Webflow.') },
      { key: 'care', name: L('Speed and repair', 'السرعة والإصلاح'), text: L('Performance, accessibility and SEO work on sites that already exist.', 'تحسين الأداء وسهولة الوصول والظهور في البحث لمواقع قائمة.') },
    ],
  },

  automation: {
    label: L('Automation', 'الأتمتة'),
    title: L('Work that runs while you sleep', 'عمل يستمر وأنت نائم'),
    text: L('These are my real n8n workflows, drawn from the files in the repository. Pick one, drag the nodes, and press run to follow the data.', 'هذه مسارات n8n حقيقية من عملي، مرسومة من ملفات المستودع. اختر واحدًا، وحرّك العُقد، واضغط تشغيل لتتبع البيانات.'),
    run: L('Run workflow', 'شغّل المسار'),
    running: L('Running', 'يعمل الآن'),
    repo: L('n8n workflows on GitHub', 'مسارات n8n على GitHub'),
    total: L('15 workflows, plus a Docker setup for self-hosting', '15 مسارًا، مع إعداد Docker للاستضافة الذاتية'),
    kinds: { trigger: L('Trigger', 'بداية'), ai: L('AI', 'ذكاء اصطناعي'), logic: L('Logic', 'منطق'), data: L('Data', 'بيانات'), service: L('Service', 'خدمة') },
    flows: [
      { key: 'whatsapp', name: L('WhatsApp ordering agent', 'وكيل طلبات واتساب'), text: L('Takes orders on WhatsApp, prices them from the menu and notifies the kitchen.', 'يستقبل الطلبات على واتساب ويسعّرها من القائمة ويُبلغ المطبخ.') },
      { key: 'triage', name: L('Support ticket triage', 'فرز تذاكر الدعم'), text: L('Classifies tickets with AI. Urgent replies wait for a person to approve.', 'يصنّف التذاكر بالذكاء الاصطناعي، والردود العاجلة تنتظر موافقة إنسان.') },
      { key: 'invoice', name: L('Invoice processing', 'معالجة الفواتير'), text: L('Reads PDF invoices, skips duplicates and asks approval for large ones.', 'يقرأ فواتير PDF ويتجاهل المكرر ويطلب الموافقة على الكبيرة.') },
      { key: 'rag', name: L('CV assistant (RAG)', 'مساعد السيرة الذاتية (RAG)'), text: L('Answers visitors in first person from CVs stored in Google Drive.', 'يجيب الزوار بصيغة المتكلم من السير الذاتية المحفوظة في Google Drive.') },
      { key: 'uptime', name: L('Uptime monitor', 'مراقب المواقع'), text: L('Checks sites every five minutes, reports outages and recovery.', 'يفحص المواقع كل خمس دقائق ويبلّغ عن التوقف والعودة.') },
    ],
  },

  tools: {
    label: L('Tools', 'الأدوات'),
    title: L('Press a key', 'اضغط أي حرف'),
    used: L('Used in {n} projects here:', 'مستخدمة في {n} من المشاريع هنا:'),
    usedOne: L('Used in one project here:', 'مستخدمة في مشروع واحد هنا:'),
    daily: L('Part of how I work.', 'جزء من طريقة عملي.'),
    text: L('Type a letter on your keyboard, or tap a key, to light up the tools I use.', 'اكتب حرفًا على لوحة المفاتيح أو المس أي زر لتضيء الأدوات التي أستخدمها.'),
  },

  highlights: {
    label: L('Highlights', 'محطات'),
    title: L('Numbers I can explain', 'أرقام أستطيع شرحها'),
    before: L('Before', 'قبل'),
    after: L('After', 'بعد'),
    rows: [
      { figure: '30%', name: L('better loading efficiency, approximately', 'تحسّن تقريبي في كفاءة التحميل'), text: L('Across Ejjadh’s production sites, through client-side performance work.', 'عبر مواقع إيجاد الإنتاجية من خلال تحسين أداء الواجهة.'), links: [[L('Ejjadh', 'إيجاد'), '/work/ejjadh-for-digital-solutions']] },
      { figure: '15', name: L('n8n workflows published', 'مسار n8n منشور'), text: L('AI agents, RAG assistants, chat bots and everyday automations.', 'وكلاء ذكاء اصطناعي ومساعدو RAG وروبوتات محادثة وأتمتة يومية.'), links: [[L('Run one here', 'شغّل واحدًا هنا'), '#automation'], ['GitHub', 'https://github.com/fouadmo1223/N8N']] },
      { figure: '5', name: L('live .sa sites', 'مواقع ‎.sa منشورة'), text: L('Wyngo, Ejjadh, Nourscene, Al-Nujoom and Al Nasr Store.', 'وينجو وإيجاد ونورسين والنجوم ومتجر النصر.'), links: [[L('Wyngo', 'وينجو'), '/work/wyngo'], [L('Ejjadh', 'إيجاد'), '/work/ejjadh-for-digital-solutions'], [L('Nourscene', 'نورسين'), '/work/nourscene'], [L('Al-Nujoom', 'النجوم'), '/work/al-nojoom'], [L('Al Nasr Store', 'متجر النصر'), '/work/al-nasr-store']] },
      { figure: '2', name: L('npm packages', 'حزمتان على npm'), text: L('animated-ui-kit and renderwise, both published and documented.', 'الحزمتان animated-ui-kit و renderwise منشورتان وموثقتان.'), links: [['animated-ui-kit', 'https://www.npmjs.com/package/animated-ui-kit'], ['renderwise', 'https://www.npmjs.com/package/renderwise']] },
    ],
  },

  openSource: {
    label: L('Open source', 'مفتوح المصدر'),
    title: L('Free to install', 'متاح للتثبيت'),
    demo: {
      title: L('Why did that render?', 'لماذا أُعيد الرسم؟'),
      text: L('Press the button. The parent updates and every child flashes. Turn on memo and only the one that changed does. Renderwise finds this in your app.', 'اضغط الزر. يتحدّث المكوّن الأب فتومض كل المكوّنات. فعّل memo ليومض ما تغيّر فقط. هذا ما تكشفه Renderwise في تطبيقك.'),
      update: L('Update parent', 'حدّث الأب'), memo: L('memo', 'memo'), renders: L('child renders', 'مرات رسم الأبناء'),
    },
    copy: L('Copy', 'نسخ'),
    copied: L('Copied', 'تم النسخ'),
    packages: [
      { name: 'renderwise', install: 'npm i -D renderwise', text: L('Shows why React components re-render, where, and how to fix it.', 'توضّح لماذا يُعاد رسم مكوّنات React وأين وكيف تُصلحها.'), links: [['npm', 'https://www.npmjs.com/package/renderwise'], ['Demo', 'https://renderwise-demo-react.vercel.app']] },
      { name: 'animated-ui-kit', install: 'npm i animated-ui-kit', text: L('Animated React components you can preview live and add one at a time.', 'مكوّنات React متحركة تعاينها مباشرة وتضيف منها ما تحتاج.'), links: [['npm', 'https://www.npmjs.com/package/animated-ui-kit'], ['Docs', 'https://animated-ui-three.vercel.app']] },
      { name: 'N8N', install: 'git clone https://github.com/fouadmo1223/N8N', text: L('Fifteen n8n workflows and a Docker setup to host them yourself.', 'خمسة عشر مسار n8n وإعداد Docker لاستضافتها بنفسك.'), links: [['GitHub', 'https://github.com/fouadmo1223/N8N']] },
      { name: 'Hearth, Volt, Forecast', text: L('Three Shopify themes in Liquid: a furniture shop, a clothing shop, and a general store that reads like a weather station.', 'ثلاثة قوالب لـ Shopify بـ Liquid: متجر أثاث، ومتجر ملابس، ومتجر عام مستوحى من الأرصاد الجوية.'), links: [['Hearth', 'https://github.com/fouadmo1223/shopfiy-hearth-theme'], ['Volt', 'https://github.com/fouadmo1223/shopfiy-volt-theme'], ['Forecast', 'https://github.com/fouadmo1223/forecast-shopfiy-them']] },
    ],
  },

  availability: {
    label: L('Availability', 'التوفّر'),
    open: L('Open to work', 'متاح للعمل'),
    closed: L('Fully booked for now', 'مشغول حاليًا'),
    lead: L('Come in. I am open to', 'تفضّل. أنا متاح لـ'),
    roles: [
      { name: L('Full-time roles', 'وظيفة كاملة'), topic: 1, text: L('Remote from Mansoura, and open to relocating.', 'عن بُعد من المنصورة، ومستعد للانتقال.') },
      { name: L('Contracts', 'عقود'), topic: 2, text: L('Front end, back end or both, working alongside your team.', 'الواجهات أو الخلفية أو كلاهما، إلى جانب فريقك.') },
      { name: L('Freelance builds', 'مشاريع حرة'), topic: 0, text: L('One developer from the first query to the last pixel.', 'مطوّر واحد من أول استعلام إلى آخر بكسل.') },
    ],
    ask: L('Write to me about it', 'راسلني بخصوصها'),
    pull: L('Pull up', 'ارفع'),
    down: L('Pull down', 'أنزل'),
    me: L('Fouad Mohamed in a navy denim jacket', 'فؤاد محمد بسترة جينز كحلية'),
    clock: L('It is {time} for me.', 'الساعة عندي {time}.'),
    same: L('We are on the same clock.', 'نحن على التوقيت نفسه.'),
    ahead: L('I am {n} ahead of you.', 'أسبقك بـ {n}.'),
    behind: L('I am {n} behind you.', 'أنت تسبقني بـ {n}.'),
    hour: L('h', ' س'),
    cvFull: L('Full stack CV', 'السيرة: تطوير متكامل'),
    cvFront: L('Frontend CV', 'السيرة: واجهات أمامية'),
  },

  contact: {
    label: L('Contact', 'تواصل'),
    title: L('Write to me', 'راسلني'),
    from: L('From', 'من'),
    to: L('To', 'إلى'),
    you: L('Your name', 'اسمك'),
    me: L('Fouad Mohamed', 'فؤاد محمد'),
    fields: { name: L('Your name', 'اسمك'), email: L('Your email', 'بريدك'), subject: L('Subject', 'الموضوع'), message: L('Message', 'الرسالة') },
    topics: [L('A project', 'مشروع'), L('A full-time role', 'وظيفة بدوام كامل'), L('A contract', 'تعاقد'), L('An automation', 'أتمتة')],
    closing: L('Built in Mansoura with Next.js', 'بُني في المنصورة باستخدام Next.js'),
  },
}

// Resolves every { en, ar } pair to one language, so components receive plain strings.
export function getContent(locale) {
  const walk = (v) => {
    if (Array.isArray(v)) return v.map(walk)
    if (v && typeof v === 'object') {
      if (typeof v.en === 'string' && typeof v.ar === 'string') return locale === 'ar' ? v.ar : v.en
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]))
    }
    return v
  }
  return walk(content)
}
