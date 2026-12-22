// Brings the profile, jobs and a few project records in line with the current CVs.
// Usage: node --env-file=.env.local scripts/apply-cv.mjs          (dry run, prints the changes)
//        node --env-file=.env.local scripts/apply-cv.mjs --write  (backs up to ./backups, then applies)
import { mkdirSync, writeFileSync } from 'node:fs'
import mongoose from 'mongoose'
import { v2 as cloudinary } from 'cloudinary'

const write = process.argv.includes('--write')
if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set')
await mongoose.connect(process.env.MONGODB_URI)
const db = mongoose.connection.db
const [profiles, jobs, projects] = ['personalinfos', 'experiences', 'projects'].map((n) => db.collection(n))
const L = (en, ar) => ({ en, ar })
const month = (s) => new Date(`${s}-01T00:00:00.000Z`)

const profile = {
  title: L('Full Stack Developer', 'مطوّر ويب متكامل'),
  stack: 'React · Next.js · Node.js · Nest.js · MongoDB',
  introduction: L(
    'Full stack developer with 2+ years of experience delivering web and mobile products with React, React Native, Next.js, TypeScript, Node.js, Express, Nest.js and MongoDB.',
    'مطوّر ويب متكامل بخبرة تزيد على عامين في بناء منتجات ويب وموبايل باستخدام React وReact Native وNext.js وTypeScript وNode.js وExpress وNest.js وMongoDB.',
  ),
  biography: L(
    'I build e-commerce, dashboard and real-time applications end to end, from responsive interfaces and REST APIs to authentication, role-based access and deployment. I also build n8n automations and Shopify, Zid and Webflow sites.',
    'أبني تطبيقات للتجارة الإلكترونية ولوحات تحكم وتطبيقات لحظية من البداية للنهاية، من الواجهات المتجاوبة والواجهات البرمجية حتى تسجيل الدخول والصلاحيات والنشر. كما أبني أتمتة بـ n8n ومواقع على Shopify وزد وWebflow.',
  ),
  phones: ['+20 101 621 8389'],
  location: L('Mansoura, Egypt', 'المنصورة، مصر'),
  education: [
    { title: L("Bachelor's in Computer Engineering", 'بكالوريوس هندسة الحاسبات'), place: L('Mansoura University', 'جامعة المنصورة'), period: L('2018 to 2023, Very Good', '2018 – 2023، جيد جدًا') },
    { title: L('Frontend Development Track (React)', 'مسار تطوير الواجهات (React)'), place: L('ITI, Information Technology Institute', 'معهد تكنولوجيا المعلومات (ITI)'), period: L('2022', '2022') },
  ],
}

const place = L('Mansoura, Egypt', 'المنصورة، مصر')
const front = L('Frontend Developer', 'مطوّر واجهات أمامية')
// Matched on the start of the English company name; company names are left as they are.
const roles = [
  ['Ejjadh', {
    position: front, location: place, startDate: month('2026-02'), endDate: null, current: true,
    description: L('Production web applications for Saudi clients: delivery and e-commerce products with live tracking and role-based access.', 'تطبيقات ويب إنتاجية لعملاء في السعودية: منتجات توصيل وتجارة إلكترونية مع تتبّع مباشر وصلاحيات حسب الدور.'),
    achievements: L([
      'Develop scalable production apps with Next.js, React, Redux, Tailwind CSS and GSAP.',
      'Deliver real-time workflows, live tracking, REST API integration and role-based access control.',
      'Increased loading efficiency by approximately 30% through performance, accessibility and UI work.',
    ], [
      'تطوير تطبيقات إنتاجية قابلة للتوسع بـ Next.js وReact وRedux وTailwind CSS وGSAP.',
      'تنفيذ مسارات عمل لحظية وتتبّع مباشر وربط بواجهات REST وصلاحيات حسب الدور.',
      'رفع كفاءة التحميل بنحو 30٪ عبر تحسين الأداء وسهولة الوصول وجودة الواجهة.',
    ]),
    technologies: ['Next.js', 'React', 'Redux', 'Tailwind CSS', 'GSAP', 'REST APIs'],
  }],
  ['Neoxero', {
    position: front, location: place, startDate: month('2025-06'), endDate: month('2026-02'), current: false,
    description: L('Conversion-focused e-commerce interfaces and custom Zid storefronts.', 'واجهات تجارة إلكترونية تركّز على التحويل ومتاجر زد مخصصة.'),
    achievements: L([
      'Built responsive React e-commerce interfaces with Tailwind CSS, Framer Motion and Zid.',
      'Customized and extended React-based Zid themes for storefronts including Al Nasr, Qadsiah and Nano Care.',
    ], [
      'بناء واجهات متاجر متجاوبة بـ React وTailwind CSS وFramer Motion على زد.',
      'تخصيص وتوسيع قوالب زد المبنية بـ React لمتاجر منها النصر والقادسية ونانو كير.',
    ]),
    technologies: ['React', 'Tailwind CSS', 'Framer Motion', 'Zid'],
  }],
  ['Da3em', {
    position: front, location: place, startDate: month('2025-04'), endDate: month('2025-06'), current: false,
    description: L('Smart Student, an e-learning platform for students and teachers.', 'منصة الطالب الذكي للتعليم الإلكتروني للطلاب والمدرّسين.'),
    achievements: L([
      'Developed a timed quiz engine with score tracking, instant feedback and teacher dashboards.',
      'Integrated the Zoom Meeting SDK for one-click live classes and built scheduling and analytics views.',
    ], [
      'تطوير محرك اختبارات بتوقيت محدد مع تتبّع الدرجات ونتيجة فورية ولوحات للمدرّسين.',
      'دمج Zoom Meeting SDK لبدء الحصص بنقرة واحدة وبناء شاشات للجدولة والتحليلات.',
    ]),
    technologies: ['React', 'Next.js', 'NextAuth', 'Material UI', 'Zoom Meeting SDK'],
  }],
  ['Createvio', {
    position: L('Full Stack Web Developer (part-time)', 'مطوّر ويب متكامل (دوام جزئي)'), location: place, startDate: month('2023-10'), endDate: month('2024-07'), current: false,
    description: L('Full-stack web solutions for clients.', 'حلول ويب متكاملة للعملاء.'),
    achievements: L([
      'Developed full-stack sites with JavaScript, SQL, PHP, Laravel and Bootstrap.',
      'Improved website performance by 30% through targeted code optimization.',
    ], [
      'تطوير مواقع متكاملة بـ JavaScript وSQL وPHP وLaravel وBootstrap.',
      'تحسين أداء المواقع بنسبة 30٪ عبر تحسين الكود.',
    ]),
    technologies: ['JavaScript', 'SQL', 'PHP', 'Laravel', 'Bootstrap'],
  }],
]

const projectFixes = [
  // The API record pointed at the wrong repository and at the member website.
  ['iron-gyem-backend', { githubUrl: 'https://github.com/fouadmo1223/IronBack', liveUrl: 'https://iron-back.vercel.app' }],
  ['ejjadh-for-digital-solutions', {
    shortDescription: L('Full-stack agency platform: an animated Next.js site, an admin dashboard and a Nest.js API for services, projects and contacts.', 'منصة وكالة متكاملة: موقع Next.js متحرك ولوحة تحكم وواجهة برمجية بـ Nest.js للخدمات والمشاريع والرسائل.'),
  }],
]
const alNujoom = {
  slug: 'al-nujoom', title: L('Al-Nujoom', 'النجوم'),
  shortDescription: L('Full-stack bilingual recruitment platform for worker CVs, requests and content.', 'منصة استقدام ثنائية اللغة لإدارة السير الذاتية للعمالة والطلبات والمحتوى.'),
  description: L('A recruitment office platform built full-stack: a bilingual Next.js site, an admin dashboard, and a Nest.js API that manages worker CVs, requests and site content.', 'منصة لمكتب استقدام مبنية بالكامل: موقع Next.js ثنائي اللغة ولوحة تحكم وواجهة برمجية بـ Nest.js تدير السير الذاتية والطلبات ومحتوى الموقع.'),
  features: L([], []), thumbnail: '', gallery: [], technologies: ['Next.js', 'React', 'Nest.js', 'MongoDB', 'Tailwind CSS'],
  category: 'web', filters: ['next', 'react', 'nest'], year: 2026, liveUrl: 'https://alnjoom.sa', githubUrl: '', featured: true, published: true, order: 2,
}

const before = { personalinfos: await profiles.find().toArray(), experiences: await jobs.find().toArray(), projects: await projects.find().toArray() }
if (write) {
  mkdirSync('backups', { recursive: true })
  const file = `backups/content-${new Date().toISOString().replace(/[:.]/g, '-')}.json`
  writeFileSync(file, JSON.stringify(before, null, 1))
  console.log('backup:', file)
}
const now = new Date()
const apply = async (col, filter, set, label) => {
  const doc = await col.findOne(filter)
  if (!doc) return console.log('not found:', label)
  const changed = Object.keys(set).filter((k) => JSON.stringify(doc[k]) !== JSON.stringify(set[k]))
  console.log(`${label}: ${changed.length ? changed.join(', ') : 'no change'}`)
  if (write && changed.length) await col.updateOne({ _id: doc._id }, { $set: { ...set, updatedAt: now } })
}
await apply(profiles, {}, profile, 'profile')
for (const [name, set] of roles) await apply(jobs, { 'company.en': { $regex: `^${name}`, $options: 'i' } }, set, name)
for (const [slug, set] of projectFixes) await apply(projects, { slug }, set, slug)
if (await projects.findOne({ slug: alNujoom.slug })) console.log('al-nujoom: already there')
else {
  console.log('al-nujoom: new project')
  if (write) {
    cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET })
    alNujoom.thumbnail = (await cloudinary.uploader.upload('public/work/alnujoom.webp', { folder: 'portfolio3d' })).secure_url
  }
  if (write) await projects.insertOne({ ...alNujoom, createdAt: now, updatedAt: now })
}
console.log(write ? 'applied' : 'dry run only, add --write to apply')
await mongoose.disconnect()
