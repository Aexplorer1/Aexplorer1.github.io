const $ = id => document.getElementById(id)
const key = document.querySelector('meta[name="life-session"]').content
const copies = new Map()
const prompts = {
  kitchen: ['菜名或这一餐的名字', '今天做了什么？', '这次怎么做的？下次想保留或调整哪一步？'],
  people: ['名字或标题', '想记下谁？', '第一次遇见这个名字，是在哪里？'],
  reading: ['书名或文章标题', '一个书名也可以', '哪句话让你停了一下？也可以只放原文链接。'],
  code: ['项目名或标题', '最近写了什么？', '一个具体的问题，一段代码，或一个做取舍的瞬间。'],
  cat: ['标题', '今天又躲到哪儿了？', '留下一个瞬间，或者只放照片。'],
  essays: ['标题', '可以最后再想', '从一句话开始。'],
}
let records = []
let sections = []
let preview = ''
let maxPhotos = 0
let active
let images = []
let pending = false
let dirty = false
let renderTimer
let revision = 0

function element(tag, text, attrs = {}) {
  const node = document.createElement(tag)
  if (text)
    node.textContent = text
  Object.assign(node, attrs)
  return node
}

async function request(path, body, binary = false) {
  const headers = { 'x-life-studio': key }
  const options = { headers }
  if (body !== undefined) {
    options.method = 'POST'
    headers['Content-Type'] = binary ? 'application/octet-stream' : 'application/json'
    options.body = binary
      ? body
      : JSON.stringify(body)
  }
  const reply = await fetch(`/api/${path}`, options)
  if (!reply.ok)
    throw new Error((await reply.json()).error || '操作失败。')
  return reply.headers.get('Content-Type').startsWith('image/')
    ? URL.createObjectURL(await reply.blob())
    : reply.json()
}

function setStatus(text, error = false) {
  $('status').textContent = text
  $('status').toggleAttribute('data-error', error)
}

function current() {
  return sections.find(s => s.key === document.querySelector('[name="section"]:checked')?.value)
}

function today() {
  const date = new Date()
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function values() {
  return {
    section: current().key,
    kind: $('kind').value,
    date: $('date').value,
    title: $('title').value,
    body: $('body').value,
    url: $('url').value,
    images,
  }
}

function actions() {
  $('withdraw').hidden = !active?.selected
  $('include').textContent = active?.selected ? '更新本地图谱' : '加入本地图谱'
  $('headline').textContent = active ? '编辑记录' : '记一件小事'
  $('result').hidden = !active?.selected
  if (active?.selected)
    $('result').href = `${preview}/life/${active.shownIn}/#${active.id}`
  $('fields').disabled = pending
  for (const id of [
    'save',
    'include',
    'withdraw',
    'fresh',
    'browse',
  ])
    $(id).disabled = pending
}

async function work(task) {
  if (pending)
    return
  pending = true
  actions()
  try {
    await task()
  }
  catch (error) {
    setStatus(error.message, true)
  }
  finally {
    pending = false
    actions()
  }
}

function ask(title, note, action) {
  const dialog = $('confirm')
  $('confirm-title').textContent = title
  $('confirm-note').textContent = note
  $('accept').textContent = action
  dialog.returnValue = ''
  dialog.showModal()
  $('cancel').focus()
  return new Promise(resolve => dialog.addEventListener('close', () => resolve(dialog.returnValue === 'yes'), { once: true }))
}

function refresh() {
  const section = current()
  if (!section)
    return
  const { title, date, kind, body, url } = values()
  const first = images[0]
  $('print').src = copies.get(first ? first.id : section.key)
  $('print').alt = first?.alt || section.title
  $('print').toggleAttribute('data-photo', !!first)
  $('print').toggleAttribute('data-sideways', !!first?.sideways)
  $('caption').textContent = first
    ? `封面 · 1 / ${images.length}`
    : '栏目封面'
  $('preview-meta').textContent = [
    section.title,
    kind,
    date.replaceAll('-', '.'),
  ].filter(Boolean).join('　/　')
  $('preview-title').textContent = title.trim() || prompts[section.key][1]
  $('preview-link').hidden = !url.trim()
  $('preview-link').textContent = url.trim()
  clearTimeout(renderTimer)
  const seq = ++revision
  if (!body.trim()) {
    $('preview-body').textContent = ''
    return
  }
  renderTimer = setTimeout(async () => {
    try {
      const { html } = await request('render', { body })
      if (seq === revision)
        $('preview-body').innerHTML = html
    }
    catch {
      if (seq === revision)
        $('preview-body').textContent = body
    }
  }, 150)
}

function changed() {
  dirty = true
  setStatus('尚未保存')
  refresh()
}

function selectSection(section, kind) {
  document.querySelector(`[name="section"][value="${section.key}"]`).checked = true
  $('kind').replaceChildren(...section.kinds.map(item => element('option', item, { value: item })))
  $('kind').value = kind || section.kinds[0]
  const [name, title, body] = prompts[section.key]
  if (section.key === 'reading')
    $('drop').before($('source-label'))
  else
    $('copy-label').after($('source-label'))
  $('title-label').textContent = name
  $('title').placeholder = title
  $('body').placeholder = body
}

function showPhotos() {
  $('photos').replaceChildren()
  images.forEach((item, i) => {
    const row = element('div', '', { className: 'photo' })
    const input = element('input', '', { value: item.alt, maxLength: 180, placeholder: '照片说明（可选）' })
    input.setAttribute('aria-label', `照片 ${i + 1} 的说明`)
    input.addEventListener('input', () => {
      item.alt = input.value
    })
    row.toggleAttribute('data-sideways', !!item.sideways)
    row.append(element('img', '', {
      src: copies.get(item.id),
      alt: item.alt || `照片 ${i + 1}`,
    }), input)
    if (i === 0) {
      row.append(element('small', '封面'))
    }
    else {
      const promote = element('button', '设为封面', { type: 'button' })
      promote.addEventListener('click', () => {
        images.splice(i, 1)
        images.unshift(item)
        showPhotos()
        changed()
      })
      row.append(promote)
    }
    const remove = element('button', '移出', { type: 'button' })
    remove.setAttribute('aria-label', `移出照片 ${i + 1}`)
    remove.addEventListener('click', () => {
      images.splice(i, 1)
      showPhotos()
      changed()
    })
    row.append(remove)
    $('photos').append(row)
  })
}

async function copyPhoto(id) {
  if (!copies.has(id))
    copies.set(id, await request(`photo/${id}`))
}

async function edit(row) {
  const data = row?.values
  const next = data?.images || []
  await Promise.all(next.map(image => copyPhoto(image.id)))
  active = row
  images = next
  for (const [id, src] of copies) {
    if (id.length === 32 && !images.some(image => image.id === id)) {
      URL.revokeObjectURL(src)
      copies.delete(id)
    }
  }
  const section = sections.find(s => s.key === (data?.section || 'kitchen'))
  selectSection(section, data?.kind)
  for (const id of ['title', 'body', 'url'])
    $(id).value = data?.[id] || ''
  $('date').value = data?.date ?? today()
  dirty = false
  actions()
  showPhotos()
  refresh()
  setStatus(row
    ? stateName(row)
    : '先存草稿，想展示时再加入图谱。')
  window.scrollTo({ top: 0, behavior: 'instant' })
}

async function openRecord(id) {
  if (dirty && !await ask('离开未保存的记录？', '继续后会放弃本页尚未保存的修改。', '放弃修改'))
    return
  const row = id
    ? await request(`record/${id}`)
    : undefined
  await edit(row)
  $('drawer').close()
}

async function save() {
  const row = await request('save', {
    id: active?.id,
    version: active?.version,
    values: values(),
  })
  active = row
  dirty = false
  await load()
  setStatus(row.selected
    ? (row.changed ? '草稿已保存。图谱仍保留上一次的内容。' : '已保存，图谱内容与草稿一致。')
    : '已存入本机草稿，随时可以继续编辑。')
  return row
}

async function include() {
  if (!$('title').value.trim()) {
    setStatus('加入前请先写个标题。也可以只保存草稿。', true)
    return
  }
  const row = dirty || !active
    ? await save()
    : active
  setStatus('草稿已保存，正在生成本地图谱…')
  active = await request('include', { id: row.id, version: row.version })
  await load()
  setStatus('已更新本地图谱。线上站点没有变化。')
}

async function withdraw() {
  if (!active?.selected)
    return
  if (!await ask('从本地图谱撤回？', '这条记录会从本地站点源码和预览中撤回。草稿与原图会保留。', '撤回并保留草稿'))
    return
  const row = dirty
    ? await save()
    : active
  setStatus('正在更新本地图谱…')
  active = await request('withdraw', { id: row.id, version: row.version })
  await load()
  setStatus('已撤回，草稿和原图仍在本机。')
}

function stateName(row) {
  if (!row.selected)
    return '本机草稿'
  return row.changed ? '已入图谱 · 草稿有修改' : '已入本地图谱'
}

function renderList() {
  const filter = $('filter').value.toLowerCase().trim()
  const list = $('items')
  list.replaceChildren()
  for (const row of records) {
    const section = sections.find(item => item.key === row.section)
    const name = row.title || `未命名的${row.kind}`
    if (!(name + section.title + row.kind).toLowerCase().includes(filter))
      continue
    const button = element('button', '', { type: 'button' })
    button.append(element('span', name), element('small', [
      section.title,
      stateName(row),
    ].join('　·　')))
    button.addEventListener('click', () => work(() => openRecord(row.id)))
    list.append(button)
  }
  if (!list.children.length)
    list.append(element('p', filter ? '没有找到匹配的记录。' : '还没有保存的记录。选一张照片或贴一条链接就能开始。'))
}

async function load() {
  const data = await request('records')
  records = data.records
  sections = data.sections
  maxPhotos = data.maxPhotos
  preview = data.preview
  $('map').href = `${preview}/#field`
  $('count').textContent = records.length
}

async function importNote(file) {
  if (file.size > 500000)
    throw new Error('这篇文章有点长，请选用 500 KB 以内的 UTF-8 文本。')
  let text = (await file.text()).replace(/^\uFEFF/, '').replaceAll('\r\n', '\n')
  const front = text.match(/^---\n([\s\S]*?)\n---(?:\n|$)/)
  const field = key => front?.[1].match(new RegExp(`^${key}: *(.+)$`, 'im'))?.[1].trim().replace(/^['"]|['"]$/g, '')
  if (front)
    text = text.slice(front[0].length).trimStart()
  const heading = text.match(/^# (.+)(?:\n|$)/)
  const title = field('title') || heading?.[1]?.trim() || file.name.replace(/\.[^.]+$/, '')
  if (heading && heading[1].trim() === title)
    text = text.slice(heading[0].length).trimStart()
  if (text.length > 100000 || text.includes('\uFFFD'))
    throw new Error('请使用不超过十万字的 UTF-8 文本。')
  if ($('body').value.trim())
    throw new Error('当前已有正文，为保留原文，请先保存，再新建一条导入。')
  $('title').value ||= title.slice(0, 100)
  $('body').value = text
  const date = field('published') || field('date')
  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date))
    $('date').value = date
  changed()
}

async function addFiles(input) {
  const files = Array.from(input)
  const notes = files.filter(file => /\.(?:md|markdown|txt)$/i.test(file.name))
  const photos = files.filter(file => !notes.includes(file))
  if (notes.length > 1)
    throw new Error('一次导入一篇文章，照片可以同时选多张。')
  if (images.length + photos.length > maxPhotos)
    throw new Error(`每条记录最多放 ${maxPhotos} 张照片。`)
  if (notes.length)
    await importNote(notes[0])
  let repeats = 0
  for (const [i, photo] of photos.entries()) {
    if (photo.size > 32 * 1024 * 1024)
      throw new Error('单张照片请控制在 32 MB 以内。')
    setStatus(`正在整理照片 ${i + 1} / ${photos.length}…`)
    const result = await request('photo', photo, true)
    if (images.some(item => item.id === result.id)) {
      repeats++
      continue
    }
    await copyPhoto(result.id)
    images.push(result)
    showPhotos()
    changed()
  }
  setStatus(repeats
    ? `已跳过 ${repeats} 张重复照片，记得保存草稿。`
    : '已放入当前记录，记得保存草稿。')
}

$('cancel').onclick = () => $('confirm').close()
$('accept').onclick = () => $('confirm').close('yes')
$('form').addEventListener('submit', (event) => {
  event.preventDefault()
  work(save)
})
$('form').addEventListener('input', (event) => {
  if (event.target.name === 'section')
    selectSection(current())
  if (event.target !== $('files'))
    changed()
})
$('include').onclick = () => {
  if (!$('title').value.trim()) {
    $('title').focus()
    setStatus('加入前请先写个标题。没有标题也可以保存草稿。', true)
    return
  }
  work(include)
}
$('withdraw').onclick = () => work(withdraw)
$('fresh').onclick = () => work(() => openRecord())
$('browse').onclick = () => work(async () => {
  await load()
  $('filter').value = ''
  renderList()
  $('drawer').showModal()
})
$('close').onclick = () => $('drawer').close()
$('filter').oninput = renderList
$('choose').onclick = () => $('files').click()
$('files').onchange = () => {
  const files = Array.from($('files').files)
  $('files').value = ''
  if (files.length)
    work(() => addFiles(files))
}
for (const event of ['dragover', 'drop']) {
  window.addEventListener(event, (e) => {
    e.preventDefault()
    if (event === 'dragover') {
      $('drop').classList.add('active')
    }
    else {
      $('drop').classList.remove('active')
      if (e.dataTransfer.files.length)
        work(() => addFiles(e.dataTransfer.files))
    }
  })
}
window.addEventListener('dragleave', (e) => {
  if (!e.relatedTarget)
    $('drop').classList.remove('active')
})
window.addEventListener('paste', (e) => {
  const photos = Array.from(e.clipboardData.files).filter(f => f.type.startsWith('image/'))
  if (photos.length) {
    e.preventDefault()
    work(() => addFiles(photos))
  }
})
window.addEventListener('beforeunload', (event) => {
  if (dirty || pending) {
    event.preventDefault()
  }
})
window.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
    event.preventDefault()
    work(save)
  }
})

await work(async () => {
  await load()
  await Promise.all(sections.map(async section => copies.set(section.key, await request(`cover/${section.key}`))))
  for (const s of sections) {
    const label = element('label')
    const radio = element('input', '', {
      type: 'radio',
      name: 'section',
      value: s.key,
      className: 'visually-hidden',
    })
    const caption = element('span')
    caption.append(element('em', s.eyebrow), element('strong', s.title))
    label.append(radio, element('img', '', {
      src: copies.get(s.key),
      alt: '',
    }), caption)
    $('areas').append(label)
  }
  await edit()
})
