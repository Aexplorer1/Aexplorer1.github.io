import type { ImageMetadata } from 'astro'
import type { Language } from '@/i18n/config'
import type { Post } from '@/types'
import bouquet from '@/assets/essays/bouquet.jpg'
import portrait from '@/assets/essays/portrait.jpg'
import postcard from '@/assets/essays/postcard.jpg'
import studio from '@/assets/field/studio.jpg'
import work from '@/assets/field/work.jpg'
import ai from '@/assets/life/ai.png'
import code from '@/assets/life/code.png'
import essays from '@/assets/life/essays.png'
import kitchen from '@/assets/life/kitchen.png'
import opening from '@/content/posts/_images/field-after-desktop.png'
import { books } from '@/data/books'
import { people } from '@/data/people'
import { getLocalizedPath, getPostPath, getTagPath } from '@/i18n/path'
import { recordId, sections, validateMoment } from './life.mjs'

interface Photo { image: ImageMetadata, alt: string, sideways?: boolean }
interface RecordLink { href: string, label: string }
export interface LifeItem {
  id: string
  title: string
  kind: string
  body: string
  date?: string
  images: Photo[]
  link?: RecordLink
  post?: string
  sample?: boolean
}

export interface FieldCard extends Photo {
  key: string
  eyebrow: string
  title: string
  note: string
  intro: string
  href: string
  position: string
  labelPosition: string
  items: LifeItem[]
}

const photo = (image: ImageMetadata, alt: string): Photo => ({ image, alt })
const covers = {
  code: photo(code, '台灯下的笔记本电脑和代码插画'),
  reading: photo(books[2].cover, '《霍乱时期的爱情》红色封面'),
  kitchen: photo(kitchen, '一盘番茄炒蛋插画'),
  people: people[0].picture!,
  cat: photo(work, '窗边的阳光'),
  essays: photo(essays, '纸页上的钢笔插画'),
}

const layout = [
  ['16,29', '15,40'],
  ['28,48', '25,60'],
  ['43,34', '43,22'],
  ['67,47', '65,59'],
  ['80,21', '67,20'],
  ['86,63', '85,76'],
]

// The long-form pieces still live in the article archive. The map points
// to a living collection, so posting a new essay never renames a landing.
const featured = [
  {
    section: 'code',
    slug: 'three-entries',
    kind: 'Scientist Subagents · AI',
    picture: photo(ai, '相互交织的思路线条插画'),
  },
  {
    section: 'code',
    slug: 'move-delete',
    kind: 'Tally Book · Android',
    picture: photo(studio, '玻璃窗后的一间工作室'),
  },
  {
    section: 'code',
    slug: 'six-points',
    kind: 'Aexplorer · 前端',
    picture: photo(opening, '网站开场的六个落点'),
  },
  {
    section: 'code',
    slug: 'two-views',
    kind: 'SlideMind',
    picture: photo(work, '窗前的工作空间'),
  },
  {
    section: 'code',
    slug: 'another-computer',
    kind: '建站记',
    picture: photo(code, '深夜打开电脑的插画'),
  },
  {
    section: 'essays',
    slug: 'road-to-the-library',
    kind: '岁末自述',
    picture: photo(postcard, '阳光照在手写的考研祝福明信片、书和海报上'),
  },
  {
    section: 'essays',
    slug: 'no-one-checked',
    kind: '随笔',
    picture: photo(bouquet, '手捧一束白色的像素花'),
  },
  {
    section: 'essays',
    slug: 'stay-playful',
    kind: '读书随笔',
    picture: photo(portrait, '浅色背景中一幅微笑的黑白肖像'),
  },
]

const bookshelf: LifeItem[] = books.map(book => ({
  id: book.id,
  title: book.title,
  kind: '书',
  images: [
    photo(book.cover, `${book.title}的封面`),
  ],
  body: '',
}))

// The main portrait and two smaller map stops share the same deep links as the index.
const portraits: LifeItem[] = ['faker', 'marquez', 'mao'].map((id) => {
  const person = people.find(p => p.id === id)!
  return {
    id,
    kind: person.group,
    title: person.name,
    body: '',
    images: [person.picture!],
  }
})

const content = import.meta.glob('../data/moments/*/entry.json', { eager: true, import: 'default' })
const photos = import.meta.glob<ImageMetadata>('../data/moments/*/*.webp', { eager: true, import: 'default' })
const bodies = import.meta.glob<string>('../data/moments/*/note.md', { query: '?raw', eager: true, import: 'default' })

function loadMoments() {
  return Object.entries(content).map(([path, input]) => {
    const folder = path.slice(0, -'entry.json'.length)
    const id = folder.split('/').at(-2)!
    if (!recordId.test(id))
      throw new Error('图谱记录目录名无效。')
    const body = bodies[`${folder}note.md`]
    if (typeof body !== 'string')
      throw new TypeError(`图谱记录缺少 note.md · ${id}`)
    const record = validateMoment({ ...input as object, body })
    const item: LifeItem = {
      id,
      title: record.title,
      body,
      kind: record.kind,
      date: record.date,
      images: record.images.map(({ id: imageId, alt, sideways }: { id: string, alt: string, sideways?: boolean }, i: number) => {
        const image = photos[`${folder}${imageId}.webp`]
        if (!image)
          throw new Error(`图谱记录缺少照片 · ${id}`)
        return {
          ...photo(image, alt || `${record.title} · ${i + 1}`),
          sideways,
        }
      }),
    }
    if (record.url) {
      item.link = {
        href: record.url,
        label: record.kind === '文章'
          ? '阅读原文'
          : '打开链接',
      }
    }
    return { section: record.section, order: Number((input as { order?: number }).order) || 0, item }
  }).sort((a, b) => (b.item.date || '').localeCompare(a.item.date || '') || b.order - a.order || a.item.id.localeCompare(b.item.id))
}

export function fieldForPost(slug: string) {
  return featured.find(item => item.slug === slug)?.section
}

export function isFieldPost(slug: string) {
  return Boolean(fieldForPost(slug))
}

export function personalField(posts: Post[], lang: Language): FieldCard[] {
  const moments = loadMoments()
  return sections.map(({ key, eyebrow, title, note, intro }, index) => {
    const entries = moments.filter(entry => entry.section === key).map(entry => entry.item)
    const items: LifeItem[] = [...entries]
    if (key === 'people')
      items.unshift(...portraits)
    for (const feature of featured.filter(entry => entry.section === key)) {
      const { slug } = feature
      const post = posts.find(p => (p.data.abbrlink || p.id) === slug)
      if (!post)
        continue
      const href = getPostPath(slug, lang)
      items.push({
        id: slug,
        title: post.data.title,
        kind: feature.kind,
        body: post.data.description,
        date: post.data.published.toISOString().slice(0, 10),
        images: [feature.picture],
        post: href,
        link: { label: '阅读全文', href },
      })
    }
    if (key === 'reading')
      items.push(...bookshelf)
    const cover = entries.find(item => item.images.length)?.images[0] ?? covers[key as keyof typeof covers]
    return {
      key,
      eyebrow,
      title,
      note,
      intro,
      items,
      href: getLocalizedPath(`/life/${key}/`, lang),
      position: layout[index][0],
      labelPosition: layout[index][1],
      ...cover,
    }
  })
}

export function readingTopics(posts: Post[], lang: Language) {
  // Each topic can highlight one neighbour. Only a shared post creates a line.
  const pairs = [
    ['systems', '工具'],
    ['写作', '随笔'],
    ['随笔', '阅读'],
    ['工具', 'systems'],
    ['交互', '写作'],
    ['阅读', '随笔'],
  ]
  return pairs.map(([label, peer]) => {
    const entries = posts.filter(post => post.data.tags.includes(label))
    const shared = entries.find(post => post.data.tags.includes(peer))
    return {
      label,
      href: getTagPath(label, lang),
      postIds: entries.map(post => post.id),
      example: shared
        ? { title: shared.data.title, peer }
        : undefined,
    }
  }).filter(topic => topic.postIds.length)
}
