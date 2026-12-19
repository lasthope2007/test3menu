/** Shared helpers: base-path aware assets + Persian formatting. */

export const BASE = import.meta.env.BASE_URL

/** Resolve a public asset path against the deploy base (handles "/images/..."). */
export function asset(p) {
  if (!p) return ''
  return BASE + String(p).replace(/^\/+/, '')
}

const nf = new Intl.NumberFormat('fa-IR')

/** 245000 -> "۲۴۵٬۰۰۰" */
export function faNum(n) {
  return nf.format(Number(n) || 0)
}

/** Price with toman unit. */
export function toman(n) {
  return `${faNum(n)} تومان`
}

/** Discounted price rounded down to the nearest 1000 toman. */
export function discountedPrice(p) {
  if (!p || !p.discount || p.discount <= 0) return null
  return Math.floor((p.price * (1 - p.discount / 100)) / 1000) * 1000
}

/** Minimal HTML escaping for content-provided strings. */
export function esc(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

/** "11:00" -> 660 */
export function parseHM(str) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(str || '').trim())
  if (!m) return null
  const h = Number(m[1])
  const min = Number(m[2])
  if (h > 23 || min > 59) return null
  return h * 60 + min
}

export function el(html) {
  const t = document.createElement('template')
  t.innerHTML = html.trim()
  return t.content.firstElementChild
}
