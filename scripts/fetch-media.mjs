// Downloads any media file that is still missing from its recorded source URL.
//
// Why: seed photography may ship as base64 text under src/media-seed/*.b64
// (reconstructed by decode-media.mjs), but the repository does not have to
// carry every binary. For any media file that is still missing after
// decoding, this script fetches it from the URL recorded in
// src/media-seed/sources.json and stores it as an optimized .webp under
// public/images/:
//
// - Unsplash images: requested straight from the CDN as WebP, center-cropped
//   to the layout aspect ratio (products 800x600, hero 1600x1200).
// - Wikimedia Commons images: downloaded as a JPEG thumbnail (Wikimedia only
//   serves a fixed set of thumbnail widths, 960px is used here) and converted
//   to WebP with ffmpeg (preinstalled on GitHub Actions runners).
//
// Rules:
// - Existing files are NEVER overwritten (Pages CMS uploads win).
// - Every file is validated (magic bytes + minimum size) before it is kept.
// - If any file cannot be prepared, the script exits 1 so CI fails loudly.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const seedDir = path.join(root, 'src', 'media-seed')
const publicDir = path.join(root, 'public', 'images')

const UA = 'BiteDistrictMenu/1.0 (static menu build; contact: repo owner)'
const ATTEMPTS = 3
const TIMEOUT_MS = 45_000
const GAP_MS = 400
const MIN_BYTES = 8192

/* ---------- helpers ---------- */

function isWebp(buf) {
  return buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP'
}

function isJpeg(buf) {
  return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff
}

async function download(url) {
  let lastErr
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      const ctrl = new AbortController()
      const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
      const res = await fetch(url, {
        headers: { 'User-Agent': UA, Accept: 'image/*,*/*;q=0.8' },
        redirect: 'follow',
        signal: ctrl.signal,
      })
      clearTimeout(timer)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const type = res.headers.get('content-type') || ''
      if (type.includes('text/html')) throw new Error('received an HTML error page instead of an image')
      const buf = Buffer.from(await res.arrayBuffer())
      if (buf.length < MIN_BYTES) throw new Error(`file too small (${buf.length} bytes)`)
      return buf
    } catch (err) {
      lastErr = err
      if (attempt < ATTEMPTS) await new Promise((r) => setTimeout(r, 2000 * attempt))
    }
  }
  throw lastErr
}

/** Convert a JPEG buffer to WebP via ffmpeg (available on CI runners). */
function jpegToWebp(buf, tmpDir) {
  const jpgPath = path.join(tmpDir, 'in.jpg')
  const webpPath = path.join(tmpDir, 'out.webp')
  fs.writeFileSync(jpgPath, buf)
  const res = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', jpgPath, '-c:v', 'libwebp', '-quality', '80', webpPath], {
    stdio: ['ignore', 'ignore', 'pipe'],
  })
  if (res.status !== 0) throw new Error(`ffmpeg failed: ${res.stderr?.toString().slice(0, 300)}`)
  const out = fs.readFileSync(webpPath)
  if (!isWebp(out)) throw new Error('ffmpeg produced an invalid webp file')
  return out
}

/* ---------- URL builders ---------- */

function unsplashUrl(src, width, height) {
  const id = /photo-([A-Za-z0-9_-]+)/.exec(src.url)?.[1] || src.id
  if (!id) throw new Error('cannot determine Unsplash photo id')
  return `https://images.unsplash.com/photo-${id}?fm=webp&fit=crop&w=${width}&h=${height}&q=80`
}

function wikimediaUrl(url, width) {
  const clean = url.split('?')[0]
  if (!/\/thumb\//.test(clean)) throw new Error('unexpected Wikimedia URL shape (no /thumb/ segment)')
  return clean.replace(/\/\d+px-/, `/${width}px-`)
}

/* ---------- main ---------- */

const manifestPath = path.join(seedDir, 'manifest.json')
const sourcesPath = path.join(seedDir, 'sources.json')
if (!fs.existsSync(manifestPath)) {
  console.log('[media] no seed manifest found; skipping optional remote media downloads')
  process.exit(0)
}
if (!fs.existsSync(sourcesPath)) {
  console.error('[media] manifest exists but sources.json is missing')
  process.exit(1)
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
const sources = JSON.parse(fs.readFileSync(sourcesPath, 'utf8'))

let kept = 0
let fetched = 0
const failures = []
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bd-media-'))

for (const item of manifest) {
  const dest = path.join(publicDir, item.path)
  const label = `images/${item.path}`

  if (fs.existsSync(dest)) {
    kept++
    continue
  }

  const src = sources[item.key]
  if (!src) {
    failures.push(`${label}: no recorded source URL`)
    continue
  }

  const isProduct = item.path.startsWith('products/')
  try {
    let buf
    if (src.url.includes('images.unsplash.com')) {
      const [w, h] = isProduct ? [800, 600] : [1600, 1200]
      buf = await download(unsplashUrl(src, w, h))
      if (!isWebp(buf)) throw new Error('Unsplash did not return a valid webp')
    } else if (/wikimedia\.org|wikipedia\.org/.test(src.url)) {
      buf = await download(wikimediaUrl(src.url, isProduct ? 960 : 1920))
      if (!isJpeg(buf)) throw new Error('Wikimedia did not return a valid jpeg thumbnail')
      buf = jpegToWebp(buf, tmpDir)
    } else {
      throw new Error(`unknown source kind for ${item.key}`)
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(dest, buf)
    fetched++
    console.log(`[media] fetched ${label} (${Math.round(buf.length / 1024)} KB)`)
  } catch (err) {
    failures.push(`${label}: ${err.message}`)
  }

  await new Promise((r) => setTimeout(r, GAP_MS))
}

fs.rmSync(tmpDir, { recursive: true, force: true })

console.log(`[media] fetched ${fetched} file(s), kept ${kept} existing file(s)`)
if (failures.length) {
  console.error('[media] FAILED to prepare:')
  for (const f of failures) console.error(`  - ${f}`)
  process.exit(1)
}
