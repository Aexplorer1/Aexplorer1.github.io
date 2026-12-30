import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import process from 'node:process'
import { promisify } from 'node:util'
import sharp from 'sharp'

const exec = promisify(execFile)
export const maxUpload = 32 * 1024 * 1024
const decode = { limitInputPixels: 68000000, failOn: 'error' }
const heicTypes = new Set([
  'heic',
  'heix',
  'hevc',
  'mif1',
  'hevx',
  'msf1',
])

async function createCopy(bytes, folder) {
  const heic = bytes.toString('ascii', 4, 8) === 'ftyp' && heicTypes.has(bytes.toString('ascii', 8, 12))
  let input = bytes
  if (heic && process.platform === 'darwin') {
    const dir = await mkdtemp(join(folder, '.heic-'))
    try {
      const source = join(dir, 'image.heic')
      const result = join(dir, 'image.png')
      await writeFile(source, bytes, { mode: 0o600 })
      await exec('/usr/bin/sips', [
        '-s',
        'format',
        'png',
        '-Z',
        '2560',
        source,
        '--out',
        result,
      ], { timeout: 25000 })
      input = await readFile(result)
    }
    finally {
      await rm(dir, { recursive: true, force: true })
    }
  }
  const meta = await sharp(input, decode).metadata()
  if (!['jpeg', 'png', 'webp', 'heif'].includes(meta.format) || (meta.pages ?? 1) > 1)
    throw new Error('Unsupported photo')
  const photo = await sharp(input, decode)
    .autoOrient()
    .resize({
      width: 2200,
      height: 2200,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality: 87 })
    .toBuffer()
  return {
    photo,
    extension: heic
      ? 'heic'
      : meta.format === 'heif'
        ? 'avif'
        : meta.format,
  }
}

export async function importPhoto(bytes, home) {
  if (!bytes.length || bytes.length > maxUpload)
    throw new Error('单张照片需要在 32 MB 以内。')
  const id = createHash('sha256').update(bytes).digest('hex').slice(0, 32)
  const { photo, extension } = await createCopy(bytes, home).catch(() => {
    throw new Error('无法打开这张照片，请尝试 JPG、PNG、WebP、AVIF 或 Mac 上的 HEIC。')
  })
  const originals = join(home, 'originals')
  const photos = join(home, 'photos')
  for (const dir of [originals, photos])
    await mkdir(dir, { recursive: true, mode: 0o700 })
  // Generated identifiers keep device and camera filenames out of the site.
  await writeFile(join(originals, `${id}.${extension}`), bytes, { mode: 0o600 })
  await writeFile(join(photos, `${id}.webp`), photo, { mode: 0o600 })
  return { id, alt: '' }
}
