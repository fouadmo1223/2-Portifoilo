const L = (en, ar) => ({ en, ar })

// Screens captured from the live sites, by project slug. Files are in /public/work.
export const COVERS = {
  wyngo: 'wyngo', nourscene: 'nourscene', 'al-nujoom': 'alnujoom', 'smart-student': 'smart', 'al-nasr-store': 'alnasr', 'souq-front': 'souq', 'souq-dashboard': 'souqdash',
  hearth: 'hearth', volt: 'volt',
  'iron-gym': 'iron', 'iron-gym-dashboard': 'irondash', marginalia: 'marginalia', 'nibras-website': 'nibras', 'nibras-dashboard': 'nibrasdash',
  'ejjadh-for-digital-solutions': 'ejjadh', refract: 'refract', taskforge: 'taskforge', 'ondine-co': 'ondine', aurum: 'aurum', 'buy-it': 'buyit',
}
export const PHONES = {
  wyngo: 'wyngo-m', nourscene: 'nourscene-m', 'al-nujoom': 'alnujoom-m', 'smart-student': 'smart-m', 'al-nasr-store': 'alnasr-m', 'souq-front': 'souq-m',
  'iron-gym': 'iron-m', marginalia: 'marginalia-m', 'nibras-website': 'nibras-m', 'ejjadh-for-digital-solutions': 'ejjadh-m', refract: 'refract-m', 'ondine-co': 'ondine-m',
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
