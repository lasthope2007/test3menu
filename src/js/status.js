/** Restaurant open/closed status, computed in the restaurant's timezone (Tehran). */

import { parseHM } from './utils.js'

const TZ = 'Asia/Tehran'

function tehranMinutesNow() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date())
  const get = (t) => Number(parts.find((p) => p.type === t)?.value ?? 0)
  const h = get('hour') % 24
  return h * 60 + get('minute')
}

/** Is the restaurant open right now? Handles overnight ranges (close < open). */
export function isOpenNow(hours) {
  const open = parseHM(hours?.open)
  const close = parseHM(hours?.close)
  if (open == null || close == null) return null
  const now = tehranMinutesNow()
  if (close === open) return null
  return close > open ? now >= open && now < close : now >= open || now < close
}

/** Update every element carrying [data-open-status] with live state. */
export function initStatus(settings) {
  const update = () => {
    const open = isOpenNow(settings.hours)
    if (open === null) return
    document.querySelectorAll('[data-open-status]').forEach((node) => {
      node.classList.toggle('is-closed', !open)
      const label = node.querySelector('[data-status-label]')
      if (label) label.textContent = open ? settings.statusOpen : settings.statusClosed
    })
  }
  update()
  setInterval(update, 60_000)
}
