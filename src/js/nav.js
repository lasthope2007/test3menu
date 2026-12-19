/** Category chips, scroll spy, mobile nav, header state. */

const motionOk = () =>
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function initNav() {
  const siteHeader = document.querySelector('.site-header')
  const catNav = document.querySelector('.cat-nav')
  const chips = [...document.querySelectorAll('.chip')]
  const toggle = document.querySelector('.nav-toggle')
  const mobileNav = document.querySelector('.mobile-nav')

  /* header + sticky chips shadow */
  const onScroll = () => {
    const y = window.scrollY
    siteHeader?.classList.toggle('is-scrolled', y > 8)
    if (catNav) {
      const headerH = siteHeader ? siteHeader.offsetHeight : 0
      catNav.classList.toggle('scrolled', catNav.getBoundingClientRect().top <= headerH + 1)
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  /* mobile nav */
  toggle?.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true'
    toggle.setAttribute('aria-expanded', String(!open))
    mobileNav?.classList.toggle('open', !open)
  })
  mobileNav?.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      toggle?.setAttribute('aria-expanded', 'false')
      mobileNav?.classList.remove('open')
    }),
  )

  /* chip clicks -> smooth scroll */
  const setActive = (id) => {
    chips.forEach((c) => {
      const on = c.dataset.cat === id
      c.classList.toggle('active', on)
      if (on) {
        c.setAttribute('aria-current', 'true')
        c.scrollIntoView({ behavior: motionOk() ? 'smooth' : 'auto', block: 'nearest', inline: 'center' })
      } else {
        c.removeAttribute('aria-current')
      }
    })
  }

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const block = document.getElementById(`cat-${chip.dataset.cat}`)
      if (!block) return
      setActive(chip.dataset.cat)
      block.scrollIntoView({ behavior: motionOk() ? 'smooth' : 'auto', block: 'start' })
      history.replaceState(null, '', `#cat-${chip.dataset.cat}`)
    })
  })

  /* scroll spy: category closest to mid viewport wins */
  const blocks = [...document.querySelectorAll('[data-cat-block]')]
  if ('IntersectionObserver' in window && blocks.length) {
    const visible = new Map()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.dataset.catBlock, e.isIntersecting ? e.intersectionRatio : 0))
        let best = null
        let bestRatio = 0
        visible.forEach((r, id) => {
          if (r > bestRatio) {
            bestRatio = r
            best = id
          }
        })
        if (best) setActive(best)
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: [0, 0.15, 0.3, 0.6, 1] },
    )
    blocks.forEach((b) => io.observe(b))
  }

  /* deep link on load (#cat-...) */
  const hash = decodeURIComponent(window.location.hash || '')
  const match = /^#cat-(.+)$/.exec(hash)
  if (match) {
    requestAnimationFrame(() => {
      const block = document.getElementById(`cat-${match[1]}`)
      if (block) {
        block.scrollIntoView({ block: 'start' })
        setActive(match[1])
      }
    })
  }
}
