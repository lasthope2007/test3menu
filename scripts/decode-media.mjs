// Decodes base64-encoded seed media into public/images.
//
// Why: seed photography can be stored in the repository as base64 text files
// (src/media-seed/*.b64) so the whole project is committed with plain-text
// friendly tooling. This script reconstructs the binary .webp files.
//
// Seed files are OPTIONAL: when a .b64 file listed in the manifest is absent
// the item is simply skipped, and scripts/fetch-media.mjs downloads that
// image from its recorded source URL instead.
//
// Existing files are NEVER overwritten, so images committed by Pages CMS
// (real binaries under public/images) always take priority.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Seed manifest paths are relative to public/images (same space the CMS writes to).
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const seedDir = path.join(root, 'src', 'media-seed')
const publicDir = path.join(root, 'public', 'images')

const manifestPath = path.join(seedDir, 'manifest.json')
if (!fs.existsSync(manifestPath)) {
  console.log('[media] no seed manifest found; skipping optional seed decoding')
  process.exit(0)
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))

let written = 0
let kept = 0
let skipped = 0
for (const item of manifest) {
  const dest = path.join(publicDir, item.path)
  const seedFile = path.join(seedDir, item.b64)
  if (fs.existsSync(dest)) {
    kept++
    continue
  }
  if (!fs.existsSync(seedFile)) {
    skipped++
    continue
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  const b64 = fs.readFileSync(seedFile, 'utf8')
  fs.writeFileSync(dest, Buffer.from(b64, 'base64'))
  written++
}
console.log(`[media] decoded ${written} file(s), kept ${kept} existing file(s), skipped ${skipped} seed-less file(s)`)
