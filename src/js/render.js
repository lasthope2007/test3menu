/** Renders every section of the page from editable content. */

import { esc, asset, faNum, toman, discountedPrice } from './utils.js'
import { isOpenNow } from './status.js'

/* ---------- inline icons (no emoji, no external icon fonts) ---------- */

const icons = {
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1 3-1.5 4.5-1.5 7A3.5 3.5 0 0 0 14 13.5c0-1.2-.5-2-1-2.6 2.3.6 4 2.6 4 5.1a5 5 0 0 1-10 0C7 12.5 10.5 9.5 12 3z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5c0 8.3 6.7 15 15 15l2-3.5-4.5-2-2 2A12.5 12.5 0 0 1 8.5 10l2-2-2-4.5L5 5.5z" transform="rotate(8 12 12)"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16"/><path d="m6 14 6 6 6-6"/></svg>',
  menu: '<svg class="icon-menu" viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg class="icon-x" viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
}

function brandWord(nameEn) {
  const words = String(nameEn || 'BITE').trim().split(/\s+/)
  const w1 = words.slice(0, Math.max(1, words.length - 1)).join(' ')
  const w2 = words.length > 1 ? words[words.length - 1] : ''
  return `<span class="w1">${esc(w1)}</span>${w2 ? ` <span class="w2">${esc(w2)}</span>` : ''}`
}

function shortHours(hours) {
  const o = String(hours?.open || '').split(':')[0]
  const c = String(hours?.close || '').split(':')[0]
  if (!o || !c) return ''
  return `از ${faNum(Number(o))} تا ${faNum(Number(c))}`
}

/* ---------- header ---------- */

export function renderHeader(settings) {
  const header = document.getElementById('site-header')
  const logo = settings.logo
    ? `<img src="${asset(settings.logo)}" alt="${esc(settings.name)}" />`
    : ''
  header.innerHTML = `
    <div class="site-header" id="top">
      <div class="container header-inner">
        <a class="brand" href="#" aria-label="${esc(settings.name)}">
          ${logo}
          ${logo ? '' : `<span class="brand-word">${brandWord(settings.nameEn)}</span>`}
        </a>
        <span class="header-status" data-open-status>
          <span class="dot" aria-hidden="true"></span>
          <span data-status-label>${esc(settings.statusOpen)}</span>
          <span class="hours-label" aria-hidden="true">· ${esc(shortHours(settings.hours))}</span>
        </span>
        <nav class="header-nav" aria-label="ناوبری اصلی">
          <a href="#menu">منو</a>
          <a href="#featured">پیشنهاد ویژه</a>
          <a href="#info">تماس</a>
        </nav>
        <button class="nav-toggle" aria-expanded="false" aria-controls="mobile-nav" aria-label="باز و بسته کردن منوی ناوبری">
          ${icons.menu}${icons.close}
        </button>
      </div>
      <nav class="mobile-nav" id="mobile-nav" aria-label="ناوبری موبایل">
        <div class="container">
          <a href="#menu">منو</a>
          <a href="#featured">پیشنهاد ویژه</a>
          <a href="#info">تماس با ما</a>
          <a href="tel:${esc(settings.phone)}">${esc(settings.phoneDisplay)}</a>
        </div>
      </nav>
    </div>
  `
}

/* ---------- hero ---------- */

export function renderHero(settings, products) {
  const available = products.filter((p) => p.available)
  const minPrice = available.length ? Math.min(...available.map((p) => p.price)) : null
  const app = document.getElementById('app')
  app.insertAdjacentHTML(
    'beforeend',
    `
    <section class="hero" aria-labelledby="hero-title">
      <div class="container hero-inner">
        <div class="hero-copy">
          <span class="kicker kicker--orange">${esc(settings.heroBadge)}</span>
          <h1 class="hero-title" id="hero-title">${esc(settings.heroHeadline).replace(
            '!',
            '<span class="accent">!</span>',
          )}</h1>
          <p class="hero-tagline">${esc(settings.tagline)}</p>
          <p class="hero-desc">${esc(settings.description)}</p>
          <div class="hero-actions">
            <a class="btn btn--primary" href="#menu">${esc(settings.heroCta)} ${icons.down}</a>
            <a class="btn btn--ghost" href="#featured">${esc(settings.heroSecondaryCta)}</a>
          </div>
        </div>
        <figure class="hero-visual">
          <span class="sticker sticker--hot" aria-hidden="true">${esc(settings.heroBadge)}</span>
          <div class="hero-frame">
            <img
              src="${asset('/images/hero-burger.webp')}"
              onerror="this.onerror=null;this.src='${asset('/images/image-unavailable.svg')}'"
              alt="برگر پریمیوم بایت دیستریکت با پنیر و سبزیجات تازه"
              width="1600"
              height="1200"
              fetchpriority="high"
              decoding="async"
            />
          </div>
          ${
            minPrice
              ? `<span class="sticker sticker--price" aria-hidden="true">از ${faNum(minPrice)} تومان</span>`
              : ''
          }
        </figure>
      </div>
      <div class="hero-watermark" aria-hidden="true">${esc(String(settings.nameEn || '').split(/\s+/)[0])}</div>
    </section>
  `,
  )
}

/* ---------- marquee ---------- */

export function renderMarquee(categories) {
  const items = categories.map((c) => `<span>${esc(c.title)}</span>`).join('')
  const app = document.getElementById('app')
  app.insertAdjacentHTML(
    'beforeend',
    `
    <div class="marquee" aria-hidden="true">
      <div class="marquee-track">${items}${items}</div>
    </div>
  `,
  )
}

/* ---------- featured ---------- */

function priceRow(p) {
  const disc = discountedPrice(p)
  if (disc) {
    return `
      <div class="price-row">
        <span class="price-now">${faNum(disc)} <small>تومان</small></span>
        <span class="price-old">${faNum(p.price)}</span>
        <span class="off-sticker">${faNum(p.discount)}٪ تخفیف</span>
      </div>`
  }
  return `
    <div class="price-row">
      <span class="price-now">${faNum(p.price)} <small>تومان</small></span>
    </div>`
}

function mediaBlock(p) {
  return `
    <div class="imgwrap">
      <img
        src="${asset(p.image)}"
        onerror="this.onerror=null;this.src='${asset('/images/image-unavailable.svg')}'"
        alt="${esc(p.name)} - ${esc(String(p.description || '').slice(0, 60))}"
        width="800"
        height="600"
        loading="lazy"
        decoding="async"
      />
      ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}
      ${p.available ? '' : `<div class="soldout"><span>ناموجود</span></div>`}
    </div>`
}

export function renderFeatured(products) {
  const picks = products.filter((p) => p.featured).slice(0, 5)
  if (!picks.length) return
  const app = document.getElementById('app')
  const cards = picks
    .map(
      (p, i) => `
      <article class="featured-card ${i === 0 ? 'featured-card--xl' : ''} reveal" style="--d:${i * 70}ms">
        ${mediaBlock(p)}
        <div class="body">
          <h3>${esc(p.name)}</h3>
          <p class="desc">${esc(p.description)}</p>
          <div class="cta-line">
            ${priceRow(p)}
            <a class="link" href="#cat-${esc(p.category)}">در منو ${icons.arrow}</a>
          </div>
        </div>
      </article>`,
    )
    .join('')

  app.insertAdjacentHTML(
    'beforeend',
    `
    <section class="featured section" id="featured" aria-labelledby="featured-title">
      <div class="container">
        <div class="section-head reveal">
          <div>
            <span class="kicker">پیشنهاد ویژه</span>
            <h2 class="section-title" id="featured-title">این‌ها رو از دست نده!</h2>
            <p class="section-sub">امضای بایت دیستریکت؛ پرتکرارترین سفارش‌های میزهای ما.</p>
          </div>
        </div>
        <div class="featured-grid">${cards}</div>
      </div>
    </section>
  `,
  )
}

/* ---------- sticky category nav ---------- */

export function renderCatNav(categories, products) {
  const app = document.getElementById('app')
  const chips = categories
    .map((c) => {
      const count = products.filter((p) => p.category === c.id).length
      return `
      <button class="chip" type="button" data-cat="${esc(c.id)}" aria-label="رفتن به دسته ${esc(c.title)}">
        ${esc(c.title)} <span class="count">${faNum(count)}</span>
      </button>`
    })
    .join('')
  app.insertAdjacentHTML(
    'beforeend',
    `
    <div class="cat-nav" role="navigation" aria-label="دسته‌بندی‌های منو">
      <div class="container cat-nav-inner">${chips}</div>
    </div>
  `,
  )
}

/* ---------- catalog ---------- */

function productCard(p) {
  const tags = (p.tags || [])
    .map((t) => `<span class="tag">${icons.flame} ${esc(t)}</span>`)
    .join('')
  const ingredients = (p.ingredients || [])
    .map((i) => `<span>${esc(i)}</span>`)
    .join('')
  return `
    <article class="product-card ${p.available ? '' : 'unavailable'} reveal">
      ${mediaBlock(p)}
      <div class="body">
        <h3>${esc(p.name)}</h3>
        <p class="desc">${esc(p.description)}</p>
        ${ingredients ? `<div class="ingredients">${ingredients}</div>` : ''}
        <div class="meta">
          ${
            p.prepTime
              ? `<span>${icons.clock} ${faNum(p.prepTime)} دقیقه آماده‌سازی</span>`
              : ''
          }
          ${tags}
        </div>
        ${priceRow(p)}
      </div>
    </article>`
}

export function renderCatalog(categories, products) {
  const app = document.getElementById('app')
  const blocks = categories
    .map((c) => {
      const items = products
        .filter((p) => p.category === c.id)
        .sort((a, b) => (a.order || 0) - (b.order || 0))
      if (!items.length) return ''
      return `
      <div class="cat-block" id="cat-${esc(c.id)}" data-cat-block="${esc(c.id)}" aria-labelledby="cat-h-${esc(c.id)}">
        <div class="cat-head">
          <h2 id="cat-h-${esc(c.id)}">${esc(c.title)}</h2>
          <span class="cat-latin" aria-hidden="true">${esc(c.id)}</span>
        </div>
        <div class="product-grid">${items.map(productCard).join('')}</div>
      </div>`
    })
    .join('')

  app.insertAdjacentHTML(
    'beforeend',
    `
    <section class="menu-section section" id="menu" aria-labelledby="menu-title">
      <div class="container">
        <div class="section-head reveal">
          <div>
            <span class="kicker">منوی کامل</span>
            <h2 class="section-title" id="menu-title">از برگر تا سس، همه‌چی همین‌جاست</h2>
            <p class="section-sub">قیمت‌ها به تومان است؛ برای سفارش تلفنی، اسم غذا رو بگید.</p>
          </div>
        </div>
      </div>
      <div class="container catalog">${blocks}</div>
    </section>
  `,
  )
}

/* ---------- promo banner ---------- */

export function renderPromo(settings) {
  const promo = settings.promo
  if (!promo?.enabled) return
  const app = document.getElementById('app')
  app.insertAdjacentHTML(
    'beforeend',
    `
    <section class="promo" id="promo" aria-labelledby="promo-title">
      <div class="container promo-inner">
        <span class="kicker">${esc(promo.kicker)}</span>
        <h2 class="section-title" id="promo-title">${esc(promo.text)}</h2>
        <p class="subtext">${esc(promo.subtext)}</p>
        <a class="btn btn--dark" href="tel:${esc(settings.phone)}">${icons.phone} ${esc(promo.cta)}: ${esc(settings.phoneDisplay)}</a>
      </div>
    </section>
  `,
  )
}

/* ---------- restaurant info ---------- */

export function renderInfo(settings) {
  const open = isOpenNow(settings.hours)
  const igUrl = settings.instagram
    ? `https://instagram.com/${String(settings.instagram).replace(/^@/, '')}`
    : ''
  const app = document.getElementById('app')
  app.insertAdjacentHTML(
    'beforeend',
    `
    <section class="info section" id="info" aria-labelledby="info-title">
      <div class="container">
        <span class="kicker">آدرس و ساعت کاری</span>
        <h2 class="section-title" id="info-title">پیدامون کن!</h2>
        <div class="info-grid">
          <div class="info-card reveal">
            <span class="ico" aria-hidden="true">${icons.pin}</span>
            <h3>آدرس</h3>
            <p>${esc(settings.address)}</p>
            ${settings.mapUrl ? `<a href="${esc(settings.mapUrl)}" target="_blank" rel="noopener">مسیریابی روی نقشه ${icons.arrow}</a>` : ''}
          </div>
          <div class="info-card reveal" style="--d:60ms">
            <span class="ico" aria-hidden="true">${icons.phone}</span>
            <h3>تلفن سفارش</h3>
            <p>سفارش آماده می‌شه تا وقت رسیدن.</p>
            <a href="tel:${esc(settings.phone)}">${esc(settings.phoneDisplay)}</a>
          </div>
          <div class="info-card reveal" style="--d:120ms">
            <span class="ico" aria-hidden="true">${icons.clock}</span>
            <h3>ساعت کاری</h3>
            <p>${esc(settings.hours?.display || '')}</p>
            <span class="status-line" data-open-status>
              <span class="dot" aria-hidden="true"></span>
              <span data-status-label>${esc(open === false ? settings.statusClosed : settings.statusOpen)}</span>
            </span>
          </div>
          <div class="info-card reveal" style="--d:180ms">
            <span class="ico" aria-hidden="true">${icons.instagram}</span>
            <h3>اینستاگرام</h3>
            <p>عکس‌های جدید، مسابقه‌ها و تخفیف‌ها اونجاست.</p>
            ${igUrl ? `<a href="${esc(igUrl)}" target="_blank" rel="noopener">@${esc(String(settings.instagram).replace(/^@/, ''))}</a>` : ''}
          </div>
        </div>
      </div>
    </section>
  `,
  )
}

/* ---------- footer ---------- */

export function renderFooter(settings) {
  const year = new Intl.DateTimeFormat('fa-IR', { year: 'numeric' }).format(new Date())
  const footer = document.getElementById('site-footer')
  footer.className = 'site-footer'
  footer.innerHTML = `
    <div class="footer-watermark" aria-hidden="true">${esc(settings.nameEn)}</div>
    <div class="container footer-grid">
      <div class="footer-brand">
        <span class="brand-word">${brandWord(settings.nameEn)}</span>
        <p>${esc(settings.tagline)}</p>
      </div>
      <div class="footer-col">
        <h3>دسترسی سریع</h3>
        <ul>
          <li><a href="#menu">منوی کامل</a></li>
          <li><a href="#featured">پیشنهادهای ویژه</a></li>
          <li><a href="#promo">تخفیف هفته</a></li>
          <li><a href="#info">آدرس و تماس</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h3>ارتباط با ما</h3>
        <ul>
          <li><a href="tel:${esc(settings.phone)}">${esc(settings.phoneDisplay)}</a></li>
          ${settings.instagram ? `<li><a href="https://instagram.com/${esc(String(settings.instagram).replace(/^@/, ''))}" target="_blank" rel="noopener">@${esc(String(settings.instagram).replace(/^@/, ''))}</a></li>` : ''}
          <li>${esc(settings.address)}</li>
        </ul>
      </div>
    </div>
    <div class="container footer-bottom">
      <span>© ${year} ${esc(settings.name)} — همه‌ی حقوق محفوظ است.</span>
      <span>منوی دیجیتال <span class="heart">BITE</span> DISTRICT</span>
    </div>
  `
}

/* ---------- structured data (editable content -> JSON-LD) ---------- */

export function renderJsonLd(settings) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: settings.name,
    description: settings.description,
    servesCuisine: 'Street Food',
    telephone: settings.phone,
    address: { '@type': 'PostalAddress', streetAddress: settings.address, addressCountry: 'IR' },
    openingHours: `Mo-Su ${settings.hours?.open || ''}-${settings.hours?.close || ''}`,
  }
  if (settings.instagram) data.sameAs = [`https://instagram.com/${String(settings.instagram).replace(/^@/, '')}`]
  const s = document.createElement('script')
  s.type = 'application/ld+json'
  s.textContent = JSON.stringify(data)
  document.head.appendChild(s)
}
