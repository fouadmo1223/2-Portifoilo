const L = (en, ar) => ({ en, ar })

// Projects that show even before they are saved in the database. Once a project with the same slug is saved there, that one is used instead.
// scripts/add-shopify.mjs saves them.
export const ADDED = [
  {
    _id: 'forecast', slug: 'forecast', title: L('Forecast', 'Forecast'), thumbnail: '/work/forecast.webp',
    shortDescription: L('A Shopify theme for a general store in Egypt that reads like a weather station.', 'قالب Shopify لمتجر عام في مصر، بتصميم مستوحى من محطات الأرصاد الجوية.'),
    description: L('A custom storefront theme written in Liquid. English comes first, with a full Arabic right-to-left version. The sections borrow from weather maps: isobars, a radar and storm warnings.', 'قالب متجر مخصص مكتوب بـ Liquid. الإنجليزية هي اللغة الأساسية مع نسخة عربية كاملة من اليمين لليسار. الأقسام مستوحاة من خرائط الطقس: خطوط الضغط الجوي والرادار وتحذيرات العواصف.'),
    features: L(['Arabic and English', 'Sections the owner can edit', 'Product sliders', 'Motion that respects reduced-motion settings'], ['العربية والإنجليزية', 'أقسام يستطيع صاحب المتجر تعديلها', 'عارض منتجات متحرك', 'حركة تراعي إعداد تقليل الحركة']),
    technologies: ['Shopify', 'Liquid', 'JavaScript', 'CSS'],
    liveUrl: 'https://forecast-isrtsv7u.myshopify.com', githubUrl: 'https://github.com/fouadmo1223/forecast-shopfiy-them', storePassword: 'beoclo',
    gallery: [], category: 'commerce', filters: ['shopify'], year: 2026, featured: false, published: true, order: 999,
  },
]
