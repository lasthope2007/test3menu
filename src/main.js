/** BITE DISTRICT entry point: fonts, styles, content, render, interactions. */

import '@fontsource/vazirmatn/400.css'
import '@fontsource/vazirmatn/500.css'
import '@fontsource/vazirmatn/700.css'
import '@fontsource/vazirmatn/800.css'
import '@fontsource/lalezar/index.css'
import '@fontsource/archivo-black/index.css'

import './styles/base.css'
import './styles/layout.css'
import './styles/sections.css'
import './styles/menu.css'

import settingsData from '../content/settings.json'
import categoriesData from '../content/categories.json'
import productsData from '../content/products.json'

import { renderHeader, renderHero, renderMarquee, renderFeatured, renderCatNav, renderCatalog, renderPromo, renderInfo, renderFooter, renderJsonLd } from './js/render.js'
import { initStatus } from './js/status.js'
import { initNav } from './js/nav.js'
import { initReveal } from './js/reveal.js'

const settings = settingsData
const categories = categoriesData.categories || []
const products = productsData.products || []

renderHeader(settings)
renderHero(settings, products)
renderMarquee(categories)
renderFeatured(products)
renderCatNav(categories, products)
renderCatalog(categories, products)
renderPromo(settings)
renderInfo(settings)
renderFooter(settings)
renderJsonLd(settings)

initStatus(settings)
initNav()
initReveal()

document.documentElement.classList.add('js-ready')
