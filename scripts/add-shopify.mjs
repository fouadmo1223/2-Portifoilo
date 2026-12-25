// Adds the Shopify themes from the CV and the "Shopify" and "Webflow" filters. Existing records are left alone.
// Usage: node --env-file=.env.local scripts/add-shopify.mjs          (dry run)
//        node --env-file=.env.local scripts/add-shopify.mjs --write
import mongoose from 'mongoose'
import { ADDED } from '../content/added.js'

const write = process.argv.includes('--write')
await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 15000 })
const db = mongoose.connection.db
const L = (en, ar) => ({ en, ar })
const now = new Date()

const projects = [
  {
    slug: 'hearth', title: L('Hearth', 'Hearth'), thumbnail: '/work/hearth.webp',
    shortDescription: L('A Shopify theme for a furniture store, in Arabic and English.', 'قالب Shopify لمتجر أثاث بالعربية والإنجليزية.'),
    description: L('A custom furniture theme written in Liquid, with animated page transitions, scroll effects and product filters.', 'قالب أثاث مخصص مكتوب بـ Liquid، مع انتقالات متحركة بين الصفحات وتأثيرات عند التمرير وفلاتر للمنتجات.'),
    features: L(['Arabic and English', 'Animated page transitions', 'Scroll effects', 'Product filters'], ['العربية والإنجليزية', 'انتقالات متحركة بين الصفحات', 'تأثيرات عند التمرير', 'فلاتر للمنتجات']),
    technologies: ['Shopify', 'Liquid', 'Tailwind CSS', 'Motion', 'Lenis'],
    liveUrl: 'https://theme2-lgiyfw3r.myshopify.com', githubUrl: 'https://github.com/fouadmo1223/shopfiy-hearth-theme', storePassword: 'rteoth',
  },
  {
    slug: 'volt', title: L('Volt', 'Volt'), thumbnail: '/work/volt.webp',
    shortDescription: L('A Shopify theme for a clothing store.', 'قالب Shopify لمتجر ملابس.'),
    description: L('A custom clothing storefront theme written in Liquid, with collection filters.', 'قالب مخصص لمتجر ملابس مكتوب بـ Liquid، مع فلاتر للمجموعات.'),
    features: L(['Collection filters'], ['فلاتر للمجموعات']),
    technologies: ['Shopify', 'Liquid'],
    liveUrl: 'https://test-a3bxhrau.myshopify.com', githubUrl: 'https://github.com/fouadmo1223/shopfiy-volt-theme', storePassword: 'dahglo',
  },
  ...ADDED.map(({ _id, ...p }) => p),
]

const last = async (name) => (await db.collection(name).find().sort({ order: -1 }).limit(1).next())?.order ?? -1
let order = await last('projects')
for (const p of projects) {
  if (await db.collection('projects').findOne({ slug: p.slug })) { console.log('exists:', p.slug); continue }
  console.log(write ? 'added:' : 'would add:', p.slug)
  if (write) await db.collection('projects').insertOne({ ...p, gallery: [], category: 'commerce', filters: ['shopify'], year: 2026, featured: false, published: true, order: ++order, createdAt: now, updatedAt: now })
}
for (const [key, label] of [['shopify', 'Shopify'], ['webflow', 'Webflow']]) {
  if (await db.collection('stackfilters').findOne({ key })) { console.log('exists: filter', key); continue }
  console.log(write ? 'added: filter' : 'would add: filter', key)
  if (write) await db.collection('stackfilters').insertOne({ key, label, published: true, order: (await last('stackfilters')) + 1, createdAt: now, updatedAt: now })
}
await mongoose.disconnect()
