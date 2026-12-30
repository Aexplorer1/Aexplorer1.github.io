// Run after Astro and apply-lqip: node scripts/verify-dist.mjs [dist-directory]
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const root = resolve(process.argv[2] ?? join(dirname(fileURLToPath(import.meta.url)), '../dist'))
const origin = 'https://aexplorer1.github.io'
const files = new Set()
const ids = new Map()
const titles = new Map()
const references = []
const errors = new Set()
const fail = (file, reason) => errors.add(`${file} — ${reason}`)
const normalize = path => path.normalize('NFC')
const required = [
  '.nojekyll',
  'index.html',
  '404.html',
  'about/index.html',
  'tags/index.html',
  'rss.xml',
  'atom.xml',
  'robots.txt',
  'sitemap-index.xml',
]
const forbidden = /(?:^|\/)(?:\.env(?:\..*)?|\.git|\.astro|\.DS_Store|__MACOSX|node_modules|~partytown|giscus|Font Subset List|package(?:-lock)?\.json|pnpm-lock\.yaml|og-logo\.png|NotoSansSC-[^/]+\.otf)(?:\/|$)|^_astro\/(?:waline|twikoo)\.|\.(?:py|map|zip|astro|mdx?|ts|tsx|tgz|mjs|cjs)$/i

function indexFiles() {
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    const path = join(entry.parentPath, entry.name)
    const file = normalize(relative(root, path).split(sep).join('/'))
    if (entry.isSymbolicLink() || forbidden.test(file)) {
      fail(file, '发现不应发布的文件或目录')
      continue
    }
    if (!entry.isFile())
      continue
    if (file !== '.nojekyll' && !statSync(path).size)
      fail(file, '文件为空')
    files.add(file)
  }
  for (const file of required) {
    if (!files.has(file))
      fail(file, '缺少必要文件')
  }
}

// Scan Astro's generated HTML, never the contents of inline scripts or comments.
function scanPage(file, source) {
  const markup = source.replace(/<!--[\s\S]*?-->|(<(script|style)\b[^>]*>)[\s\S]*?<\/\2>/gi, '$1')
  const title = markup.match(/<title\b[^>]*>([^<]+)<\/title>/i)?.[1].trim()
  const main = markup.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]
  if (!title || !main?.replace(/<[^>]+>/g, '').trim())
    fail(file, '缺少标题或主体')
  if (title)
    titles.set(file, title.split(' | ')[0])
  const pageIds = new Set()
  ids.set(file, pageIds)
  let shares = 0
  for (const [tag, name] of markup.matchAll(/<([a-z][\w:-]*)\b(?:"[^"]*"|'[^']*'|[^<>"'])*>/gi)) {
    const attrs = new Map()
    for (const [, key, double, single, bare] of tag.matchAll(/\s+([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
      attrs.set(key.toLowerCase(), (double ?? single ?? bare).replaceAll('&amp;', '&'))
    }
    const id = attrs.get('id')
    if (id)
      pageIds.add(id)
    const card = /\sdata-field-card\b/.test(tag) && attrs.get('aria-label')
    for (const key of [
      'href',
      'src',
      'poster',
      'data-viewer-src',
    ]) {
      if (attrs.has(key)) {
        references.push([
          file,
          attrs.get(key),
          key,
          card,
        ])
      }
    }
    // Check local responsive candidates as well as the fallback image.
    const srcset = attrs.get('srcset')
    if (srcset?.startsWith('/_astro/')) {
      for (const candidate of srcset.split(',')) {
        const [url] = candidate.trim().split(/\s+/)
        references.push([file, url, 'srcset'])
      }
    }
    if (name.toLowerCase() === 'meta' && attrs.get('property') === 'og:image') {
      shares++
      references.push([file, attrs.get('content') ?? '', 'og:image'])
    }
  }
  if (shares !== 1)
    fail(file, '需要唯一的 og:image')
}

function checkReference([file, raw, kind, card]) {
  if (!raw.trim())
    return fail(file, `${kind} 为空`)
  const share = kind === 'og:image'
  let url
  let target
  let fragment
  try {
    url = new URL(raw, `${origin}/${file.replace(/index\.html$/, '')}`)
    target = normalize(decodeURIComponent(url.pathname.slice(1)))
    fragment = decodeURIComponent(url.hash.slice(1))
  }
  catch {
    return fail(file, `${kind} 地址无效`)
  }
  if (share && (!raw.startsWith(`${origin}/og/`) || !/^og\/.+\.png$/.test(target) || url.search || url.hash))
    return fail(file, '分享图必须为本站生成的 PNG')
  if (url.origin !== origin)
    return
  if (!target || target.endsWith('/'))
    target += 'index.html'
  if (!files.has(target))
    return fail(file, `${kind} 指向不存在的站内文件`)
  // A real but unrelated article passes an existence-only link check.
  if (card && target.startsWith('posts/') && !card.includes(titles.get(target)))
    fail(file, '图谱卡片与目标文章标题不符')
  if (fragment && ids.has(target) && !ids.get(target).has(fragment))
    fail(file, '站内锚点不存在')
  if (share) {
    const image = readFileSync(join(root, target))
    if (image.length < 45 || image.toString('hex', 0, 8) !== '89504e470d0a1a0a' || image.toString('ascii', image.length - 8, image.length - 4) !== 'IEND')
      fail(file, '分享图文件损坏')
  }
}

function verify() {
  indexFiles()
  for (const file of files) {
    if (!/\.(?:html|css|js|xml|xsl|txt|svg)$/i.test(file))
      continue
    const source = readFileSync(join(root, file), 'utf8')
    if (/api\.apiflash\.com|retypeset\.radishzz\.cc|access_key(?:=|%3d|&#61;)/i.test(source))
      fail(file, '发现模板截图服务或密钥参数')
    if (file.endsWith('.html'))
      scanPage(file, source)
    if (file.endsWith('.css')) {
      for (const [, raw] of source.matchAll(/url\(([^)]*)\)/gi)) {
        const ref = raw.trim().replace(/^["']|["']$/g, '')
        if (!ref.startsWith('data:'))
          references.push([file, ref, 'CSS'])
      }
    }
    if (/^sitemap.*\.xml$/.test(file)) {
      for (const [, ref] of source.matchAll(/<loc>([^<]+)<\/loc>/g)) {
        references.push([
          file,
          ref.trim(),
          'sitemap',
        ])
      }
    }
  }
  for (const reference of references) checkReference(reference)
}

try {
  verify()
}
catch {
  // A malformed page or filesystem error must not echo page bodies, URLs or secrets.
  fail('dist', '无法读取或解析构建产物')
}
if (errors.size) {
  for (const error of [...errors].slice(0, 12)) console.error(error)
  console.error('验收失败，共 %d 类问题', errors.size)
  process.exitCode = 1
}
else {
  console.log('验收通过，已检查 %d 个文件、%d 个页面、%d 处引用', files.size, ids.size, references.length)
}
