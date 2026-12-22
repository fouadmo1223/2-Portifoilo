// Titles range from "Souq" to "Movie App Landing Page", so the size follows the length.
export const sizeFor = (title) => `clamp(2.6rem, min(${Math.max(5, Math.min(17, 128 / Math.max(title.length, 5)))}vw, 27svh), 19rem)`
