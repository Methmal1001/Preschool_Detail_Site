/**
 * Converts source photos into responsive WebP files used by <AppImage>.
 * Usage: node scripts/optimize-images.mjs <folder-with-jpg-or-png-files>
 * Output: public/images/<name>-480.webp, -960.webp, -1600.webp
 */
import sharp from 'sharp'
import { readdir, mkdir } from 'node:fs/promises'
import path from 'node:path'

const source = process.argv[2]
if (!source) { console.error('Pass the folder that holds the original photos.'); process.exit(1) }
const target = path.resolve('public/images')
await mkdir(target, { recursive: true })
const files = (await readdir(source)).filter(f => /\.(jpe?g|png)$/i.test(f))
for (const file of files) {
  const name = path.parse(file).name
  await Promise.all([480, 960, 1600].map(width =>
    sharp(path.join(source, file)).rotate().resize({ width, withoutEnlargement: true })
      .webp({ quality: width > 1000 ? 68 : 74 }).toFile(path.join(target, `${name}-${width}.webp`))))
}
console.log(`Optimised ${files.length} photos into ${target}`)
