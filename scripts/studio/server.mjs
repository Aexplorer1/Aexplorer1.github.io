import { Buffer } from 'node:buffer'
import { randomBytes } from 'node:crypto'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { lifeText } from '../../src/utils/life-text.mjs'
import { maxPhotos, sections } from '../../src/utils/life.mjs'
import { buildPreview } from './build.mjs'
import { maxUpload } from './photos.mjs'
import { createStore } from './store.mjs'

const folder = fileURLToPath(new URL('.', import.meta.url))
const root = resolve(folder, '../..')
const address = '127.0.0.1'
const defaultLocation = join(homedir(), '.aexplorer', 'materials')
const previewURL = 'http://127.0.0.1:4321'

async function readBody(req, limit) {
  if (Number(req.headers['content-length']) > limit)
    throw new Error('文件过大，请缩小后重试。')
  let size = 0
  const chunks = []
  for await (const chunk of req) {
    size += chunk.length
    if (size > limit)
      throw new Error('上传的内容超过大小限制。')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

export async function studio({ site = root, home = defaultLocation, build = () => buildPreview(site), port = 4322, preview = previewURL } = {}) {
  const data = await createStore({ site, home, build })
  const token = randomBytes(32).toString('hex')
  const cache = new Map()
  let changing = false
  const server = createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('Content-Security-Policy', 'default-src \'self\'; script-src \'self\'; style-src \'self\'; connect-src \'self\'; img-src \'self\' blob:; form-action \'none\'; frame-ancestors \'none\'; base-uri \'none\'; object-src \'none\'')
    const send = (status, data, type = 'application/json; charset=utf-8') => {
      res.writeHead(status, { 'Content-Type': type })
      res.end(type.startsWith('application/json')
        ? JSON.stringify(data)
        : data)
    }
    const ok = data => send(200, data)
    const forbidden = () => send(403, { error: '只允许来自本机整理页的请求。请刷新页面。' })
    const { method, headers, url: path } = req
    const host = `${address}:${server.address().port}`
    if (headers.host !== host || (headers.origin && headers.origin !== `http://${host}`))
      return forbidden()
    try {
      if (method === 'GET' && path === '/brand.svg')
        return send(200, await readFile(join(site, 'public/icons/favicon.svg')), 'image/svg+xml')
      if (method === 'GET' && path === '/') {
        const html = await readFile(join(folder, 'index.html'), 'utf8')
        return send(200, html.replace('STUDIO_SECRET', token), 'text/html; charset=utf-8')
      }
      if (method === 'GET' && (path === '/client.js' || path === '/studio.css')) {
        const bytes = await readFile(join(folder, path.slice(1)))
        return send(200, bytes, path === '/client.js'
          ? 'text/javascript; charset=utf-8'
          : 'text/css; charset=utf-8')
      }
      if (headers['x-life-studio'] !== token)
        return forbidden()
      if (method === 'GET') {
        if (path === '/api/records') {
          return ok({
            sections,
            maxPhotos,
            preview,
            records: await data.list(),
          })
        }
        if (path.startsWith('/api/record/'))
          return ok(await data.get(path.slice('/api/record/'.length)))
        if (path.startsWith('/api/photo/')) {
          const file = await data.imageFile(path.slice('/api/photo/'.length))
          return send(200, await readFile(file), 'image/webp')
        }
        if (path.startsWith('/api/cover/')) {
          const key = path.slice('/api/cover/'.length)
          if (!sections.some(item => item.key === key))
            return send(404, { error: '找不到此栏目。' })
          if (!cache.has(key)) {
            const cover = await data.cover(key)
            cache.set(key, await sharp(cover.path).rotate(cover.sideways ? 270 : 0).resize(780, 780).webp().toBuffer())
          }
          return send(200, cache.get(key), 'image/webp')
        }
      }
      if (method !== 'POST' || headers.origin !== `http://${host}`)
        return forbidden()
      if (path === '/api/photo' && headers['content-type'] === 'application/octet-stream')
        return ok(await data.upload(await readBody(req, maxUpload)))
      if (headers['content-type'] !== 'application/json')
        return forbidden()
      const input = JSON.parse((await readBody(req, 700000)).toString('utf8'))
      if (path === '/api/render') {
        return ok({
          html: lifeText(typeof input.body === 'string'
            ? input.body.slice(0, 100000)
            : ''),
        })
      }
      if (!['/api/save', '/api/include', '/api/withdraw'].includes(path))
        return send(404, { error: '请求不存在。' })
      if (changing)
        return send(409, { error: '还在保存上一条，稍后再试。' })
      changing = true
      try {
        return ok(path === '/api/save'
          ? await data.save(input)
          : await data.apply(input, path === '/api/include'))
      }
      finally {
        cache.clear()
        changing = false
      }
    }
    catch (error) {
      return send(400, {
        error: /[\u4E00-\u9FFF]/.test(error.message) && !error.code
          ? error.message
          : '读取素材失败，请刷新页面后再试。',
      })
    }
  })
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, address, resolve)
  })
  return server
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.umask(0o077)
  process.env.ASTRO_TELEMETRY_DISABLED = '1'
  if (!existsSync(join(root, 'dist/life/kitchen/index.html')))
    await buildPreview(root)
  const available = await fetch(`${previewURL}/life/kitchen/`, {
    redirect: 'error',
    signal: AbortSignal.timeout(2000),
  })
    .then(async response => response.ok && (await response.text()).includes('data-collection="kitchen"'))
    .catch(() => false)
  if (!available) {
    const { preview } = await import('astro')
    const app = await preview({
      root,
      server: { host: address, port: 4321 },
    })
    if (app.port !== 4321) {
      await app.stop()
      throw new Error('4321 端口已用于其他站点，请先关闭对应的本地预览。')
    }
  }
  const server = await studio()
  console.log(`整理素材  http://${address}:${server.address().port}/`)
  console.log(`原图与草稿  ${defaultLocation}`)
}
