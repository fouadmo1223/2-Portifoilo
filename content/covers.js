const L = (en, ar) => ({ en, ar })

// Screens captured from the live sites, by project slug. Files are in /public/work.
export const COVERS = {
  wyngo: 'wyngo', nourscene: 'nourscene', 'al-nojoom': 'alnujoom', 'smart-student': 'smart', 'al-nasr-store': 'alnasr', 'souq-front': 'souq', 'souq-dashboard': 'souqdash',
  hearth: 'hearth', volt: 'volt', forecast: 'forecast',
  'iron-gym': 'iron', 'iron-gym-dashboard': 'irondash', marginalia: 'marginalia', 'nibras-website': 'nibras', 'nibras-dashboard': 'nibrasdash',
  'ejjadh-for-digital-solutions': 'ejjadh', refract: 'refract', taskforge: 'taskforge', 'ondine-co': 'ondine', aurum: 'aurum', 'buy-it': 'buyit',
}
export const PHONES = {
  wyngo: 'wyngo-m', nourscene: 'nourscene-m', 'al-nojoom': 'alnujoom-m', 'smart-student': 'smart-m', 'al-nasr-store': 'alnasr-m', 'souq-front': 'souq-m',
  'iron-gym': 'iron-m', marginalia: 'marginalia-m', 'nibras-website': 'nibras-m', 'ejjadh-for-digital-solutions': 'ejjadh-m', refract: 'refract-m', 'ondine-co': 'ondine-m',
}

// The cover each of these had in the dashboard when the capture was made. Once a different one is uploaded, that one is shown.
export const REPLACED = {
  'al-nasr-store': '/alnasr.png',
  aurum: 'https://res.cloudinary.com/dlvhfrkgt/image/upload/v1796929629/portfolio/ujfjxl2lzij9irdmeer8.png',
  'buy-it': 'https://res.cloudinary.com/dlvhfrkgt/image/upload/v1796929275/portfolio/llvtyekfh5lrdjkhmupi.png',
  'ejjadh-for-digital-solutions': 'https://res.cloudinary.com/dlvhfrkgt/image/upload/v1791279575/Screenshot_2026-10-06_123918_dm1y8h.png',
  hearth: '/work/hearth.webp',
  'iron-gym': 'https://res.cloudinary.com/dlvhfrkgt/image/upload/v1790525166/Screenshot_2026-09-27_190355_j6bdpl.png',
  'iron-gym-dashboard': 'https://res.cloudinary.com/dlvhfrkgt/image/upload/v1790525166/Screenshot_2026-09-27_190444_oh51ys.png',
  marginalia: 'https://res.cloudinary.com/dlvhfrkgt/image/upload/v1787303024/Screenshot_2026-08-21_115643_foxiwq.png',
  'nibras-dashboard': 'https://res.cloudinary.com/dlvhfrkgt/image/upload/v1794591645/portfolio3d/rzj9pruxsmmr1vuayb3o.png',
  'nibras-website': 'https://res.cloudinary.com/dlvhfrkgt/image/upload/v1794591643/portfolio3d/awncbyczkpjqshq0phs4.png',
  nourscene: 'https://res.cloudinary.com/dlvhfrkgt/image/upload/v1787303992/Screenshot_2026-08-21_121921_k7lifj.png',
  'ondine-co': 'https://res.cloudinary.com/dlvhfrkgt/image/upload/v1787303064/Screenshot_2026-08-21_115728_v0ckmw.png',
  refract: 'https://res.cloudinary.com/dlvhfrkgt/image/upload/v1790524760/Screenshot_2026-09-27_185725_qvzx4m.png',
  'smart-student': '/smart.png',
  'souq-dashboard': 'https://res.cloudinary.com/dlvhfrkgt/image/upload/v1788783396/Screenshot_2026-09-07_151521_yi7eif.png',
  'souq-front': 'https://res.cloudinary.com/dlvhfrkgt/image/upload/v1788783397/Screenshot_2026-09-07_151446_ebxxwf.png',
  taskforge: 'https://res.cloudinary.com/dlvhfrkgt/image/upload/v1789759630/Screenshot_2026-09-18_212943_uofk91.png',
  volt: '/work/volt.webp',
  wyngo: 'https://res.cloudinary.com/dlvhfrkgt/image/upload/v1787304218/Screenshot_2026-08-21_122255_z25m2e.png',
}

// Display names where the stored one has a typo or is longer than it needs to be.
export const TITLES = {
  'nibras-website': L('Nibras', 'نبراس'),
  'nibras-dashboard': L('Nibras Dashboard', 'لوحة تحكم نبراس'),
  'nibras-api': L('Nibras API', 'واجهة نبراس البرمجية'),
  'iron-gyem-backend': L('Iron Gym API', 'واجهة آيرون جيم البرمجية'),
  'iron-gym-dashboard': L('Iron Gym Dashboard', 'لوحة تحكم آيرون جيم'),
  'clincs-mangment': L('Clinics Management', 'إدارة العيادات'),
  'souq-front': L('Souq', 'سوق'),
  'ejjadh-for-digital-solutions': L('Ejjadh', 'إيجاد'),
  'nourscen-landing': L('Nourscene Landing', 'صفحة هبوط نورسين'),
  'taskforge-backend': L('Taskforge API', 'واجهة Taskforge البرمجية'),
  'ondine-co': L('Ondine & Co', 'Ondine & Co'),
  aurum: L('Aurum Voyages', 'Aurum Voyages'),
  'node-e-coomerce': L('Node E-commerce', 'متجر Node'),
}
