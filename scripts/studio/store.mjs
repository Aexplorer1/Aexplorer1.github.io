import { createHash, randomUUID } from 'node:crypto'
import { access, copyFile, lstat, mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { photoId, recordId, validateMoment } from '../../src/utils/life.mjs'
import { importPhoto } from './photos.mjs'

const jsonText = data => `${JSON.stringify(data, null, 2)}\n`
const fingerprint = value => createHash('sha256').update(JSON.stringify(value)).digest('hex')
const exists = async path => access(path).then(() => true, () => false)
const ensure = path => mkdir(path, { recursive: true, mode: 0o700 })

function idOf(id) {
  if (typeof id !== 'string' || !recordId.test(id))
    throw new Error('没有找到这条记录。')
  return id
}

async function file(path) {
  if (!(await lstat(path)).isFile())
    throw new Error('素材需要是普通文件。')
  return path
}

async function readJson(path) {
  return JSON.parse(await readFile(await file(path), 'utf8'))
}

export async function createStore({ site, home, build }) {
  const drafts = join(home, 'drafts')
  const photos = join(home, 'photos')
  const records = join(site, 'src/data/moments')
  const staging = join(site, '.astro/life-staging')
  for (const dir of [home, drafts, photos, records, staging]) {
    await ensure(dir)
    if (!(await lstat(dir)).isDirectory())
      throw new Error('素材目录不应是链接。')
  }

  const draftPath = id => join(drafts, `${idOf(id)}.json`)
  const selectedPath = id => join(records, idOf(id))
  async function selected(id) {
    const path = selectedPath(id)
    if (!await exists(path))
      return null
    if (!(await lstat(path)).isDirectory())
      throw new Error('记录目录无效。')
    const meta = await readJson(join(path, 'entry.json'))
    const body = await readFile(await file(join(path, 'note.md')), 'utf8')
    return validateMoment({ ...meta, body })
  }

  async function get(id) {
    const shown = await selected(id)
    const draft = await exists(draftPath(id))
      ? await readJson(draftPath(id))
      : null
    if (!draft && !shown)
      throw new Error('找不到这条记录，请刷新列表。')
    const values = draft
      ? validateMoment(draft.values, true)
      : shown
    const changed = Boolean(shown && fingerprint(values) !== fingerprint(shown))
    return {
      id,
      values,
      selected: Boolean(shown),
      shownIn: shown?.section,
      changed,
      version: fingerprint([draft, shown]),
      updated: draft?.updated || shown?.date || '',
    }
  }

  async function cover(key) {
    const matches = []
    for (const id of await readdir(records)) {
      if (!recordId.test(id))
        continue
      const item = await selected(id)
      if (item.section !== key || !item.images.length)
        continue
      const data = await readJson(join(selectedPath(id), 'entry.json'))
      matches.push({ date: item.date, order: Number(data.order) || 0, photo: item.images[0] })
    }
    const first = matches.sort((a, b) => b.date.localeCompare(a.date) || b.order - a.order)[0]
    if (first)
      return { path: await imageFile(first.photo.id), sideways: first.photo.sideways }
    if (key === 'people') {
      return {
        path: join(site, 'src/assets/people/mao.png'),
      }
    }
    if (key === 'cat') {
      return {
        path: join(site, 'src/assets/field/work.jpg'),
      }
    }
    return {
      path: join(site, 'src/assets/life', `${key}.png`),
    }
  }

  async function list() {
    const names = new Set((await readdir(drafts)).filter(name => name.endsWith('.json')).map(name => name.slice(0, -5)))
    for (const name of await readdir(records))
      names.add(name)
    const summaries = []
    for (const id of names) {
      if (!recordId.test(id))
        continue
      const { values, ...meta } = await get(id)
      summaries.push({
        ...meta,
        section: values.section,
        title: values.title,
        kind: values.kind,
      })
    }
    return summaries.sort((a, b) => b.updated.localeCompare(a.updated))
  }

  async function current(id, version) {
    const state = await get(id)
    if (state.version !== version)
      throw new Error('这条记录已在别处修改。请先保留手上的文字，再重新打开记录。')
    return state
  }

  async function imageFile(key) {
    if (typeof key !== 'string' || !photoId.test(key))
      throw new Error('照片编号有误。')
    const path = join(photos, `${key}.webp`)
    if (!await exists(path)) {
      // A project copied to another computer can re-open selected records
      // using only their portable, metadata-free web images.
      for (const id of await readdir(records)) {
        if (!recordId.test(id))
          continue
        const source = join(selectedPath(id), `${key}.webp`)
        if (await exists(source) && (await selected(id))?.images.some(image => image.id === key)) {
          await copyFile(await file(source), path)
          break
        }
      }
    }
    return file(path)
  }

  async function save({ id, version, values }) {
    if (id)
      await current(id, version)
    const key = id || randomUUID()
    const data = validateMoment(values, true)
    for (const photo of data.images)
      await imageFile(photo.id)
    const tmp = join(drafts, `.${randomUUID()}.tmp`)
    await writeFile(tmp, jsonText({
      values: data,
      updated: new Date().toISOString(),
    }), { mode: 0o600 })
    await rename(tmp, draftPath(key))
    return get(key)
  }

  async function apply({ id, version }, include) {
    const state = await current(id, version)
    if (!include && !state.selected)
      throw new Error('这条记录已经是草稿。')
    const data = include
      ? validateMoment(state.values)
      : null
    const previous = await selected(id)
    if (previous) {
      for (const image of previous.images)
        await imageFile(image.id)
      if (!await exists(draftPath(id)))
        await save({ id, version, values: previous })
    }
    const path = selectedPath(id)
    const folder = await mkdtemp(join(staging, 'change-'))
    const before = join(folder, 'previous')
    const after = join(folder, 'next')
    if (data) {
      const { body, ...info } = data
      const previousInfo = previous
        ? await readJson(join(path, 'entry.json'))
        : null
      const order = Number(previousInfo?.order) || Date.now()
      await ensure(after)
      await writeFile(join(after, 'entry.json'), jsonText({ ...info, order }), { mode: 0o600 })
      await writeFile(join(after, 'note.md'), `${body}\n`, { mode: 0o600 })
      for (const image of info.images)
        await copyFile(await imageFile(image.id), join(after, `${image.id}.webp`))
    }
    if (previous) {
      const known = new Set([
        'note.md',
        'entry.json',
        ...previous.images.map(p => `${p.id}.webp`),
      ])
      if ((await readdir(path)).some(name => !known.has(name)))
        throw new Error('记录目录里有手动添加的文件，已保留原样。')
      await rename(path, before)
    }
    let placed = false
    try {
      if (data) {
        await rename(after, path)
        placed = true
      }
      await build()
    }
    catch (error) {
      if (placed)
        await rename(path, after)
      if (previous)
        await rename(before, path)
      throw error
    }
    // A previous revision stays outside the source tree for recovery.
    if (previous) {
      const revisions = join(home, 'versions', id)
      await ensure(revisions)
      await rename(before, join(revisions, randomUUID())).catch(() => {})
    }
    if (!await exists(before))
      await rm(folder, { force: true, recursive: true })
    return get(id)
  }

  return {
    get,
    list,
    save,
    apply,
    imageFile,
    cover,
    upload: bytes => importPhoto(bytes, home),
  }
}
