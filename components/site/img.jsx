'use client'

import Image from 'next/image'
import { cloudinaryLoader, isCloudinary } from '@/lib/image'
import BLUR from '@/content/blur.json'

// Our own pictures come in two ready-made sizes (scripts/pictures.mjs), so the server never has to resize them.
const localLoader = ({ src, width }) => (width <= 640 ? src.replace(/\/([^/]+)$/, '/640/$1') : `${src}?full`)

// next/image that hands Cloudinary sources to Cloudinary's own transformer,
// and shows a tiny blurred preview of local pictures until they load.
export function Img({ src, ...props }) {
  const ready = BLUR[src] ? { loader: localLoader, placeholder: 'blur', blurDataURL: BLUR[src] } : {}
  return <Image src={src} loader={isCloudinary(src) ? cloudinaryLoader : undefined} {...ready} {...props} />
}
