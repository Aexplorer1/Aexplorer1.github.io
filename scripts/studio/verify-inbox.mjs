import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { test } from 'node:test'
import sharp from 'sharp'
import { sections } from '../../src/utils/life.mjs'
import { maxUpload } from './photos.mjs'
import { studio } from './server.mjs'
import { createStore } from './store.mjs'

async function temporary(t) {
  const base = await mkdtemp(join(tmpdir(), 'life-check-'))
  t.after(() => rm(base, { recursive: true, force: true }))
  return {
    home: join(base, 'inbox'),
    site: join(base, 'site'),
  }
}

const values = {
  section: 'cat',
  kind: '日常',
  title: '窗边',
  images: [],
  body: '第一稿',
}

test('private drafts, transfer to a second computer and withdrawal keep the original', async (t) => {
  const { site, home } = await temporary(t)
  const build = async () => {}
  const db = await createStore({ site, home, build })
  const raw = await readFile(new URL('../../src/assets/life/kitchen.png', import.meta.url))
  const photo = await db.upload(raw)
  const data = {
    ...values,
    title: '',
    body: '',
    images: [photo],
  }
  const draft = await db.save({ values: data })
  const recordDir = join(site, 'src/data/moments')
  assert.deepEqual(await readdir(recordDir), [])
  assert.equal(draft.selected, false)
  await assert.rejects(db.apply(draft, true))
  const ready = await db.save({
    ...draft,
    values: { ...data, title: '一盘菜' },
  })
  const chosen = await db.apply(ready, true)
  assert.equal(chosen.selected, true)
  const web = join(recordDir, draft.id, `${photo.id}.webp`)
  const info = await sharp(web).metadata()
  assert.equal(info.format, 'webp')
  assert.ok(!info.exif && !info.xmp && !info.iptc)
  await assert.rejects(db.save({ ...draft, values }))
  const other = await createStore({ site, home: `${home}-2`, build })
  const copied = await other.get(ready.id)
  assert.equal(copied.values.title, '一盘菜')
  assert.deepEqual(await readFile(await other.imageFile(photo.id)), await readFile(web))
  const state = await other.apply(copied, false)
  assert.equal(state.selected, false)
  assert.equal(state.values.images[0].id, photo.id)
  assert.deepEqual(await readdir(recordDir), [])
  assert.deepEqual(await readFile(join(home, 'originals', `${photo.id}.png`)), raw)
})

test('a failed preview or unexpected hand-edited files cannot replace a working record', async (t) => {
  const paths = await temporary(t)
  let fail = false
  const db = await createStore({
    ...paths,
    build: async () => {
      if (fail)
        throw new Error('test build failed')
    },
  })
  const first = await db.apply(await db.save({ values }), true)
  const next = await db.save({
    ...first,
    values: { ...values, body: '第二稿' },
  })
  const path = join(paths.site, 'src/data/moments', next.id)
  fail = true
  await assert.rejects(db.apply(next, true), /test build failed/)
  assert.equal((await readFile(join(path, 'note.md'), 'utf8')).trim(), values.body)
  assert.equal((await db.get(first.id)).values.body, '第二稿')
  await writeFile(join(path, 'handwritten.txt'), 'keep')
  await assert.rejects(db.apply(next, false))
  assert.equal(await readFile(join(path, 'handwritten.txt'), 'utf8'), 'keep')
  await assert.rejects(db.get('../outside'))
  await assert.rejects(db.imageFile('../../outside'))
  await assert.rejects(db.upload(Buffer.from('<svg/>')))
  assert.equal(maxUpload, 32 * 1024 * 1024)
})

test('the local editor exposes no inbox contents to an unauthenticated or cross-origin request', async (t) => {
  const paths = await temporary(t)
  const server = await studio({
    ...paths,
    port: 0,
    build: async () => {},
  })
  t.after(() => server.close())
  const base = `http://127.0.0.1:${server.address().port}`
  const page = await fetch(base)
  const token = (await page.text()).match(/name="life-session" content="([a-f0-9]+)"/)?.[1]
  assert.ok(token)
  assert.equal((await fetch(`${base}/api/records`)).status, 403)
  const headers = { 'X-Life-Studio': token, 'Content-Type': 'application/json' }
  const res = await fetch(`${base}/api/save`, {
    headers: { ...headers, Origin: 'https://example.org' },
    method: 'POST',
    body: JSON.stringify({ values }),
  })
  assert.equal(res.status, 403)
  const list = await fetch(`${base}/api/records`, { headers })
  assert.equal(list.status, 200)
  assert.deepEqual((await list.json()).records, [])
})

test('all six editor covers load before any personal records have been added', async (t) => {
  const paths = await temporary(t)
  const db = await createStore({
    ...paths,
    build: async () => {},
  })
  assert.equal(sections.length, 6)
  assert.ok(sections.some(section => section.key === 'people'))
  for (const section of sections) {
    const { path } = await db.cover(section.key)
    const asset = new URL(`../../${relative(paths.site, path).replaceAll('\\', '/')}`, import.meta.url)
    const info = await sharp(await readFile(asset)).metadata()
    assert.ok(info.width && info.height, section.title)
  }
})
