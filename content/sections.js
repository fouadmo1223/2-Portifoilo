// Small shared constants, safe to import from client components, and the order of the home page.
export const CLASSIC_URL = 'https://potifolio-eta-six.vercel.app/'
export const N8N_REPO = 'https://github.com/fouadmo1223/N8N'
export const NPM_URL = 'https://www.npmjs.com/package/renderwise'

export const CV_FILES = {
  frontend: '/CV_Fouad_Mohamed.pdf',
  fullstack: '/cv/Fouad_Mohamed_Full_Stack_Developer.pdf',
}

export const TOOLS = [
  'React', 'Next.js', 'TypeScript', 'JavaScript', 'React Native', 'Astro', 'Redux Toolkit', 'Tailwind CSS', 'shadcn/ui', 'GSAP', 'Motion', 'Lenis',
  'Node.js', 'Nest.js', 'Express', 'Laravel', 'PHP', 'MongoDB', 'PostgreSQL', 'Redis', 'Socket.io', 'JWT', 'OAuth', 'Jest',
  'n8n', 'Docker', 'GitHub Actions', 'Vercel', 'Google Cloud', 'Postman', 'Shopify', 'Zid', 'Webflow', 'Material UI', 'Bootstrap', 'Git',
]

export function getIndex(c, locale) {
  return [
    { id: 'top', label: locale === 'ar' ? 'البداية' : 'Start' },
    { id: 'statement', label: c.statement.label },
    { id: 'about', label: c.about.label },
    { id: 'expertise', label: c.expertise.label },
    { id: 'work', label: c.selected.label },
    { id: 'nibras', label: `${c.spotlight.label}: ${locale === 'ar' ? 'نبراس' : 'Nibras'}` },
    { id: 'archive', label: c.archive.label },
    { id: 'experience', label: c.experience.label },
    { id: 'process', label: c.process.label },
    { id: 'services', label: c.capabilities.label },
    { id: 'automation', label: c.automation.label },
    { id: 'tools', label: c.tools.label },
    { id: 'highlights', label: c.highlights.label },
    { id: 'open-source', label: c.openSource.label },
    { id: 'availability', label: c.availability.label },
    { id: 'contact', label: c.contact.label },
  ]
}
