// Shared by the public Astro build and the separate, loopback-only editor.
export const sections = [
  {
    key: 'code',
    title: '技术与开发',
    eyebrow: 'DEVELOPMENT',
    note: '开源项目与数据库笔记',
    intro: '在 GitHub 写代码，在 CSDN 记下做数据库实验时踩过的坑。',
    kinds: ['开发手记', '项目', '工具', 'AI 实验', '智能体'],
  },
  {
    key: 'reading',
    title: '书与文章',
    eyebrow: 'READING',
    note: '书架与长文分享',
    intro: '把想再翻一次的页码和链接放在一起。',
    kinds: ['书', '文章', '读书笔记'],
  },
  {
    key: 'kitchen',
    title: '一餐饭',
    eyebrow: 'KITCHEN',
    note: '自己下厨，也一起吃饭',
    intro: '锅里的，盘里的，和大家围坐着吃的。',
    kinds: ['一餐', '家常菜', '厨房笔记', '餐桌照片'],
  },
  {
    key: 'people',
    title: '一些人',
    eyebrow: 'PEOPLE',
    note: '书页、赛场与唱片之间',
    intro: '十七个名字，散在书页、赛场和唱片里。',
    kinds: ['人物', '片段', '作品'],
  },
  {
    key: 'cat',
    title: '一只猫',
    eyebrow: 'CAT',
    note: '躲起来，探出头，睡着了',
    intro: '有时是我看它，有时是它看我。',
    kinds: ['猫的照片', '日常', '成长记录'],
  },
  {
    key: 'essays',
    title: '随笔',
    eyebrow: 'ESSAYS',
    note: '写给过去，也写给此刻',
    intro: '偶尔有几句话，值得从备忘录里搬出来。',
    kinds: ['随笔', '片段', '日记'],
  },
]

export const recordId = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/
export const photoId = /^[a-f0-9]{32}$/
export const maxPhotos = 12

export function asLink(input) {
  if (!input)
    return ''
  let url
  try {
    url = new URL(input)
  }
  catch {}
  if (!url || !['https:', 'http:'].includes(url.protocol) || url.username || url.password)
    throw new Error('请填写以 https:// 或 http:// 开头的完整链接。')
  return url.href
}

function cleanText(value, max, label) {
  if (value == null)
    return ''
  if (typeof value !== 'string' || value.length > max || value.includes('\0'))
    throw new Error(`${label}格式有误或超过 ${max} 字。`)
  return value.trim()
}

// Only these fields can ever travel from the inbox into the site.
export function validateMoment(input, draft = false) {
  const section = sections.find(s => s.key === input?.section)
  if (!section || !section.kinds.includes(input.kind))
    throw new Error('请选择栏目和内容类型。')
  const title = cleanText(input.title, 100, '标题').replace(/\s+/g, ' ')
  const body = cleanText(input.body, 100000, '正文')
  const date = cleanText(input.date, 10, '日期')
  if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date))
    throw new Error('请检查日期。')
  const url = cleanText(input.url, 2048, '链接')
  if (!Array.isArray(input.images) || input.images.length > maxPhotos)
    throw new Error(`每条记录最多 ${maxPhotos} 张图片。`)
  const seen = new Set()
  const images = input.images.map((image) => {
    if (typeof image?.id !== 'string' || !photoId.test(image.id) || seen.has(image.id))
      throw new Error('照片编号无效或有重复，请重新选图。')
    seen.add(image.id)
    return {
      id: image.id,
      ...(image.sideways === true
        ? { sideways: true }
        : {}),
      alt: cleanText(image.alt, 180, '照片说明'),
    }
  })
  if (!draft && !title)
    throw new Error('放入图谱前，请给这条记录起个标题。')
  if (!title && !body && !url && !images.length)
    throw new Error('先写点什么，或者选一张照片。')
  return {
    section: section.key,
    kind: input.kind,
    title,
    date,
    url: draft
      ? url
      : asLink(url),
    body,
    images,
  }
}
