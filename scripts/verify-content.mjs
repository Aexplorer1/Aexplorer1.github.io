import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { createMarkdownProcessor } from '@astrojs/markdown-remark'
import { parse } from 'node-html-parser'
import rehypeKatex from 'rehype-katex'
import rehypeSlug from 'rehype-slug'
import remarkDirective from 'remark-directive'
import remarkMath from 'remark-math'
import { rehypeHeadingAnchor } from '../src/plugins/rehype-heading-anchor.mjs'
import { rehypeImageProcessor } from '../src/plugins/rehype-image-processor.mjs'
import { rehypeMermaid } from '../src/plugins/rehype-mermaid.mjs'
import { remarkDisplayMath } from '../src/plugins/remark-display-math.mjs'
import { remarkReadingChoices } from '../src/plugins/remark-reading-choices.mjs'

import { lifeText } from '../src/utils/life-text.mjs'
import { sections, validateMoment } from '../src/utils/life.mjs'
import { notePreview } from '../src/utils/note-preview.ts'

const processor = await createMarkdownProcessor({
  syntaxHighlight: false,
  remarkPlugins: [
    remarkDirective,
    remarkMath,
    remarkDisplayMath,
    remarkReadingChoices,
  ],
  rehypePlugins: [
    rehypeKatex,
    rehypeMermaid,
    rehypeSlug,
    rehypeHeadingAnchor,
    rehypeImageProcessor,
  ],
})

test('a title with two equations supplies two independent labels, even when repeated', async () => {
  const title = String.raw`## 齐次系统 $A\vec{x}=0$ 和 $A\vec{x}=\vec{b}$`
  const { code, metadata } = await processor.render(`${title}\n\n${title}`)
  const headingLabels = metadata.frontmatter.mathHeadings
  assert.equal(headingLabels.length, 2)
  assert.notEqual(headingLabels[0].slug, headingLabels[1].slug)
  assert.deepEqual(headingLabels.map(item => item.slug), parse(code).querySelectorAll('h2').map(h => h.id))
  for (const { parts } of headingLabels) {
    const math = parts.filter(part => typeof part !== 'string')
    assert.deepEqual(math.map(m => m.tex), [String.raw`A\vec{x}=0`, String.raw`A\vec{x}=\vec{b}`])
    assert.ok(math.every(m => m.label && !m.label.includes('\\')))
  }
})

test('attached display fences preserve following lists, headings and multiple blocks', async () => {
  const source = String.raw`$$[x] =
\begin{cases}
x, & x > 0 \\
-x, & x < 0
\end{cases}$$

## Next

$$
A x = b$$

- Nested
    $$a +
    b = c$$

### Last`
  for (const newline of ['\n', '\r\n']) {
    const { code } = await processor.render(source.replaceAll('\n', newline))
    const root = parse(code)
    assert.equal(root.querySelectorAll('.katex-error').length, 0)
    assert.equal(root.querySelectorAll('.katex-display').length, 3)
    assert.equal(root.querySelectorAll('li math').length, 1)
    assert.match(root.querySelector('annotation').text, /^\[x\] =/)
    assert.deepEqual(root.querySelectorAll('h2,h3').map(n => n.id), ['next', 'last'])
  }
})

test('normal equations, escaped dollars and code examples keep their meaning', async () => {
  const source = [
    'Inline $x=1$ and \\$5',
    '$$',
    'y=2',
    '$$',
    '',
    '~~~text',
    '$$a +',
    'b$$',
    '~~~',
    '',
    '`$$x$$`',
  ].join('\n')
  const { code } = await processor.render(source)
  const root = parse(code, {
    blockTextElements: { script: true },
  })
  assert.equal(root.querySelectorAll('math').length, 2)
  assert.equal(root.querySelectorAll('.katex-display').length, 1)
  assert.equal(root.querySelector('pre code').text.trim(), '$$a +\nb$$')
  assert.match(root.text, /\$5/)
  assert.match(root.text, /\$\$x\$\$/)
})

// Check what Astro actually wrote, including builds restored from the content cache.
test('published math headings have one visual equation per label and no exposed source', () => {
  const dist = fileURLToPath(new URL('../dist/', import.meta.url))
  let posts = 0
  for (const path of readdirSync(dist, { recursive: true })) {
    if (!path.endsWith('.html'))
      continue
    const html = readFileSync(join(dist, path), 'utf8')
    if (!html.includes('id="post-content"'))
      continue
    posts++
    const root = parse(html)
    const article = root.querySelector('#post-content')
    assert.equal(article.querySelectorAll('.katex-error').length, 0, `${path} contains unrendered math`)
    const toc = root.querySelector('#toc-links-list')
    if (!toc)
      continue
    assert.equal(toc.getAttribute('tabindex'), '-1', `${path} should tab directly to the chapter links`)
    assert.ok(toc.querySelectorAll('a').every(a => !a.hasAttribute('tabindex')), path)
    const links = new Map(toc.querySelectorAll('a').map(a => [
      a.getAttribute('href'),
      a,
    ]))
    for (const h of article.querySelectorAll('h2,h3,h4')) {
      const expected = h.querySelectorAll('.katex').length
      if (!expected)
        continue
      const label = links.get(`#${h.id}`)?.querySelector('.toc-label')
      assert.ok(label, `${path} has a missing math heading`)
      assert.equal(label.querySelectorAll('.toc-formula').length, expected, path)
      assert.equal(label.querySelectorAll('.katex-html').length, expected, path)
      assert.equal(label.querySelectorAll('math,annotation').length, 0, path)
      assert.doesNotMatch(label.text, /\\[a-z]+\{|\$\$/i, path)
      for (const eq of label.querySelectorAll('.toc-formula'))
        assert.ok(eq.getAttribute('aria-label') && eq.getAttribute('role') === 'math', path)
    }
  }
  assert.ok(posts > 0, 'The build did not contain any articles to check')
})

test('linear diagrams render at build time, unique markers never collide', async () => {
  const chart = '~~~mermaid\nflowchart LR\n    A[读书] --> B[整理]\n    B --> C[写作]\n~~~'
  const { code } = await processor.render(`${chart}\n\n${chart}`)
  const root = parse(code, {
    blockTextElements: { script: true },
  })
  const diagrams = root.querySelectorAll('pre.mermaid[data-static-flow] svg')
  assert.equal(diagrams.length, 2)
  assert.notEqual(diagrams[0].querySelector('marker').id, diagrams[1].querySelector('marker').id)
  for (const diagram of diagrams) {
    assert.equal(diagram.getAttribute('aria-label'), '读书 → 整理 → 写作')
    assert.equal(diagram.querySelectorAll('line').length, 2)
    assert.deepEqual(diagram.querySelectorAll('text').map(n => n.text), ['读书', '整理', '写作'])
  }
})

test('branches, cycles and rich labels remain available to the full renderer', async () => {
  for (const body of [
    'A[a] --> B[b]\n A --> C[c]',
    'A[a] --> B[b]\n B --> A[a]',
    'A[a] --> B[<strong>b</strong>]',
    'A[a] --> B[b]\n style A fill:red',
  ]) {
    const source = `~~~mermaid\nflowchart LR\n${body}\n~~~`
    const { code } = await processor.render(source)
    assert.match(code, /<pre class="mermaid">flowchart LR/)
    assert.doesNotMatch(code, /<svg|data-static-flow|<strong>/)
  }
})

test('the old editor handle is dropped, but a real image and authored description are preserved', async () => {
  const pixel = 'data:image/gif;base64,R0lGODlhAQABAPABAP///wAAACH5BAEKAAAALAAAAAABAAEAAAICRAEAOw=='
  const { code } = await processor.render(`![](https://example.test/figure.png)![](${pixel} "点击并拖拽以移动")\n\n![样图](${pixel})`)
  const images = parse(code).querySelectorAll('img')
  assert.equal(images.length, 2)
  assert.equal(images[0].getAttribute('loading'), 'lazy')
  assert.equal(images[1].getAttribute('alt'), '样图')
  const body = '先看 $x=1$。\n\n## 矩阵与向量\n\n## 特征值'
  assert.equal(notePreview(body), '矩阵与向量 · 特征值')
  assert.equal(notePreview(body, '手动摘要'), '手动摘要')
})

test('life covers open six collections and each detail reaches a distinct record or linked post', () => {
  const dist = fileURLToPath(new URL('../dist/', import.meta.url))
  const open = route => parse(readFileSync(join(dist, route, 'index.html'), 'utf8'))
  const root = open('/')
  const cards = root.querySelectorAll('[data-field-card]')
  const main = cards.filter(a => a.hasAttribute('data-life'))
  assert.equal(main.length, 6)
  assert.equal(new Set(cards.map(a => a.getAttribute('href'))).size, cards.length)
  const slots = [2, 1, 3, 2, 3, 2]
  for (const [i, card] of main.entries()) {
    const section = sections[i]
    assert.equal(card.getAttribute('data-life'), section.key)
    const route = card.getAttribute('href')
    assert.equal(route, `/life/${section.key}/`)
    const label = root.querySelector(`.field-label[data-node="${i}"]`)
    assert.equal(label.getAttribute('href'), route)
    const page = open(route)
    assert.equal(page.querySelector('h1').text.trim(), section.title)
    assert.equal(section.title, label.querySelector('.field-label__title').text.trim())
    assert.equal(page.querySelector('.life-return').getAttribute('href'), '/#field')
    const entries = page.querySelectorAll('[data-life-entry]')
    assert.ok(entries.length || page.querySelector('.life-empty'))
    assert.equal(new Set(entries.map(a => a.id)).size, entries.length)
    if (entries.some(a => a.hasAttribute('data-sample')))
      assert.ok(entries.every(a => a.hasAttribute('data-sample')))
    const linked = cards.filter(a => a.getAttribute('data-node') === String(i) && a.hasAttribute('data-life-item'))
    assert.equal(linked.length, Math.min(slots[i], entries.length))
    for (const detail of linked) {
      const href = detail.getAttribute('href')
      const id = detail.getAttribute('data-life-item')
      const entry = entries.find(a => a.id === id)
      assert.ok(entry)
      const title = entry.querySelector('h2,h3').text.trim()
      assert.equal(title, detail.getAttribute('data-chapter'))
      assert.equal(detail.hasAttribute('data-sample'), entry.hasAttribute('data-sample'))
      if (href.startsWith('/posts/')) {
        assert.equal(entry.querySelector('h2 a').getAttribute('href'), href)
        assert.equal(open(href).querySelector('h1').text.trim(), title)
      }
      else {
        assert.equal(href, `${route}#${id}`)
      }
    }
  }
})

test('inbox-only details and unselected embeds cannot be rendered from a life entry', () => {
  const data = {
    section: 'kitchen',
    kind: '一餐',
    title: '晚饭',
    images: [],
    privateNote: 'omit',
  }
  assert.equal('privateNote' in validateMoment(data), false)
  assert.throws(() => validateMoment({ ...data, url: 'javascript:alert(1)' }))
  assert.throws(() => validateMoment({ ...data, date: '2026-02-30' }))
  assert.throws(() => validateMoment({
    ...data,
    images: [
      { id: '../etc' },
    ],
  }))
  const pasted = parse(lifeText('# 随笔\n\n<img src=x>\n\n![abc](https://example.org/raw.jpg)\n\n**保留**'))
  assert.equal(pasted.querySelector('strong').text, '保留')
  assert.equal(pasted.querySelectorAll('img,script,h1').length, 0)
  assert.equal(pasted.querySelector('h3').text, '随笔')
})

test('choice groups have independent names, labelled controls and the intended initial state', async () => {
  const example = '[试一试]\n- **甲** 第一个解释\n- **乙** 第二个解释\n:::'
  const { code } = await processor.render(`:::choice${example}\n\n:::views${example}`)
  const root = parse(code)
  const groups = root.querySelectorAll('.reading-choices')
  assert.equal(groups.length, 2)
  assert.equal(groups[0].querySelectorAll('[checked]').length, 0)
  assert.equal(groups[1].querySelectorAll('[checked]').length, 1)
  const inputs = root.querySelectorAll('input')
  assert.equal(new Set(inputs.map(n => n.id)).size, 4)
  assert.equal(new Set(inputs.map(n => n.getAttribute('name'))).size, 2)
  for (const item of inputs) {
    assert.ok(root.querySelector(`label[for="${item.id}"]`))
    assert.ok(root.querySelector(`#${item.getAttribute('aria-controls')}`))
  }
})

test('topic counts and examples agree with the linked articles in both archives', () => {
  const dist = fileURLToPath(new URL('../dist/', import.meta.url))
  const root = parse(readFileSync(join(dist, 'index.html'), 'utf8'))
  const topics = root.querySelectorAll('[data-topic]')
  const archives = topics.map((topic) => {
    const path = decodeURIComponent(topic.getAttribute('href'))
    const page = parse(readFileSync(join(dist, path, 'index.html'), 'utf8'))
    const articles = page.querySelectorAll('.topic-posts a').map(a => ({
      path: a.getAttribute('href'),
      title: a.querySelector('.topic-title').text.trim(),
    }))
    assert.equal(Number.parseInt(topic.querySelector('sup').text), articles.length, path)
    return articles
  })
  assert.ok(topics.length > 1)
  for (const [i, topic] of topics.entries()) {
    const sample = topic.getAttribute('data-example')
    if (!sample)
      continue
    const j = Number(topic.getAttribute('data-peer'))
    assert.ok(i !== j && archives[j])
    const common = archives[i].filter(a => archives[j].some(b => b.path === a.path))
    assert.ok(common.some(a => sample.endsWith(` · ${a.title}`)), sample)
    assert.ok(root.querySelector(`[data-joins="${Math.min(i, j)} ${Math.max(i, j)}"]`), sample)
  }
})

test('local article illustrations and feed fallbacks survive a production build', () => {
  const dist = fileURLToPath(new URL('../dist/', import.meta.url))
  const page = parse(readFileSync(join(dist, 'posts/six-points/index.html'), 'utf8'))
  const comparison = page.querySelectorAll('[data-kind="compare"] figure img')
  assert.equal(comparison.length, 2)
  for (const image of comparison) {
    assert.ok(image.getAttribute('alt'))
    assert.match(image.getAttribute('src'), /^\/_astro\/field-/)
  }
  for (const file of ['rss.xml', 'atom.xml']) {
    const feed = readFileSync(join(dist, file), 'utf8')
    assert.doesNotMatch(feed, /:::(?:choice|views|compare)\[/)
    assert.doesNotMatch(feed, /src="\.\/_images\//)
  }
})

test('the three essays keep their requested covers, original still and article order', () => {
  const dist = fileURLToPath(new URL('../dist/', import.meta.url))
  const page = route => parse(readFileSync(join(dist, route, 'index.html'), 'utf8'))
  const essays = page('life/essays')
  const published = essays.querySelectorAll('[data-life-entry]').filter(entry => entry.querySelector('h2 a'))
  const expected = [
    ['road-to-the-library', 'postcard'],
    ['no-one-checked', 'bouquet'],
    ['stay-playful', 'portrait'],
  ]
  assert.deepEqual(published.map(item => item.id), expected.map(([slug]) => slug))
  for (const [slug, cover] of expected) {
    const image = essays.querySelector(`#${slug} .life-photos img`)
    for (const attribute of ['src', 'data-viewer-src'])
      assert.ok(image.getAttribute(attribute).startsWith(`/_astro/${cover}.`))
  }
  const still = page('posts/no-one-checked').querySelector('#post-content img')
  assert.ok(still.getAttribute('src').startsWith('/_astro/winter-still.'))
  const letter = page('posts/road-to-the-library')
  assert.equal(letter.querySelector('.year-inscription time').text.trim(), '2025')
  assert.equal(letter.querySelector('.year-inscription span').text.trim(), '岁末自述')
})

test('books keep their shelf order and the article has a dedicated section and shortcut', () => {
  const dist = fileURLToPath(new URL('../dist/', import.meta.url))
  const page = parse(readFileSync(join(dist, 'life/reading/index.html'), 'utf8'))
  const shelf = page.querySelector('#shelf-books')
  const expected = [
    '卡拉马佐夫兄弟',
    '百年孤独',
    '霍乱时期的爱情',
    '万历十五年',
    '人类群星闪耀时',
  ]
  assert.equal(shelf.querySelectorAll('[data-pin]').length, 0)
  assert.deepEqual(shelf.querySelectorAll('h2').slice(0, 5).map(n => n.text.trim()), expected)
  assert.ok(shelf.querySelectorAll('.shelf-board').length >= 5)
  assert.ok(page.querySelector('.reading-jump a[href="#articles"]'))
  const links = page.querySelector('#articles')
  assert.equal(links.querySelector('h2').text.trim(), '文章')
  const rows = links.querySelectorAll('a.reading-link')
  const count = page.querySelector('.reading-jump a[href="#articles"] sup')
  assert.equal(Number(count.text.trim()), rows.length)
  assert.deepEqual(rows.slice(0, 2).map(row => [
    row.querySelector('small').text.trim(),
    row.querySelector('h3').text.trim(),
    row.getAttribute('href'),
  ]), [
    ['Long Now', '《Richard Feynman and The Connection Machine》', 'https://longnow.org/ideas/richard-feynman-and-the-connection-machine/'],
    ['正面AI', '《模型一代》', 'https://mp.weixin.qq.com/s/Znh_iOBH8QyllmcELcqRUw'],
  ])
})

test('development keeps both profiles, five original labs in project order and local field notes', () => {
  const page = parse(readFileSync(new URL('../dist/life/code/index.html', import.meta.url), 'utf8'))
  const csdn = 'https://blog.csdn.net/weixin_49614712'
  const profiles = page.querySelectorAll('.dev-profiles a')
  const labs = page.querySelectorAll('.course ol a')
  assert.deepEqual(profiles.map(a => a.getAttribute('href')), ['https://github.com/Aexplorer1', csdn])
  const ids = [
    141129442,
    142899300,
    143774289,
    143818840,
    144061184,
  ]
  assert.deepEqual(labs.map(a => a.getAttribute('href')), ids.map(id => `${csdn}/article/details/${id}`))
  for (const a of [
    ...profiles,
    ...labs,
  ]) {
    assert.equal(a.getAttribute('target'), '_blank')
    assert.match(a.getAttribute('rel'), /noopener/)
  }
  for (const slug of [
    'three-entries',
    'move-delete',
    'six-points',
    'two-views',
    'another-computer',
  ])
    assert.ok(page.querySelector(`#${slug} h2 a[href="/posts/${slug}/"]`))
})

test('the people index links every name and every reading thread to an existing leaf', () => {
  const page = parse(readFileSync(new URL('../dist/life/people/index.html', import.meta.url), 'utf8'))
  const names = page.querySelectorAll('#names a[data-person]')
  const leaves = page.querySelectorAll('[data-leaf]')
  assert.equal(names.length, 17)
  assert.equal(leaves.length, names.length)
  assert.equal(page.querySelectorAll('#names .group').length, 6)
  assert.equal(new Set(names.map(a => a.text.trim())).size, names.length)
  leaves.forEach((leaf, index) => {
    assert.equal(names[index].getAttribute('href'), `#${leaf.id}`)
    assert.equal(leaf.querySelector('h2').text.trim(), names[index].text.trim())
    const target = leaf.querySelector('.pair').getAttribute('href')
    assert.notEqual(target, `#${leaf.id}`)
    assert.ok(leaves.some(a => `#${a.id}` === target))
    assert.ok(leaf.querySelector('figure img, figure svg'))
  })
})

test('literary prints have their own artwork and keep the original shelf destinations', () => {
  const people = parse(readFileSync(new URL('../dist/life/people/index.html', import.meta.url), 'utf8'))
  const shelf = parse(readFileSync(new URL('../dist/life/reading/index.html', import.meta.url), 'utf8'))
  for (const [id, book, title] of [
    ['marquez', 'solitude', '百年孤独'],
    ['dostoevsky', 'karamazov', '卡拉马佐夫兄弟'],
  ]) {
    const leaf = people.querySelector(`#${id}`)
    const entry = shelf.querySelector(`#${book}`)
    assert.equal(leaf.querySelector('.read').getAttribute('href'), `/life/reading/#${book}`)
    const print = leaf.querySelector('.print img')
    assert.ok(print.getAttribute('alt'))
    assert.match(print.getAttribute('src'), /\.svg$/)
    assert.notEqual(print.getAttribute('src'), entry.querySelector('img').getAttribute('src'))
    assert.equal(entry.querySelector('h2').text.trim(), title)
  }
})

test('record prints accompany the selected songs in their original order', () => {
  const people = parse(readFileSync(new URL('../dist/life/people/index.html', import.meta.url), 'utf8'))
  const records = {
    daniel: ['Always (Explicit)', 'Who Knows'],
    jay: ['晴天', '兰亭序', '七里香'],
    frank: ['White Ferrari'],
  }
  for (const [id, songs] of Object.entries(records)) {
    const leaf = people.querySelector(`#${id}`)
    assert.ok(leaf.querySelector('.print svg'))
    assert.deepEqual(leaf.querySelectorAll('.tracks li span').map(track => track.text.trim()), songs.map(song => `《${song}》`))
  }
})

test('the portrait map keeps one detail per collection and three lights on each network', () => {
  const home = parse(readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8'))
  const details = home.querySelectorAll('[data-portrait][data-life-item]')
  const main = home.querySelectorAll('[data-field-card][data-life]')
  assert.equal(details.length, main.length)
  for (const node of main) {
    const peer = details.filter(item => item.getAttribute('data-node') === node.getAttribute('data-node'))
    assert.equal(peer.length, 1)
    for (const part of [node, peer[0]]) {
      const style = part.getAttribute('style')
      assert.match(style, /--portrait-x:[\d.]+%/)
      assert.match(style, /--portrait-y:[\d.]+%/)
    }
  }
  for (const [route, selector] of [
    ['wide', '.field-map__lines'],
    ['portrait', '.field-map__portrait'],
  ]) {
    const lights = home.querySelectorAll(`.field-map__pulse[data-route="${route}"]`)
    assert.equal(lights.length, 3)
    const lines = home.querySelectorAll(`${selector} line`)
    for (const light of lights) {
      const style = light.getAttribute('style')
      const [, x, y, dx, dy] = style.match(/left:([\d.]+)%;top:([\d.]+)%;--dx:([-\d.]+)cqw;--dy:([-\d.]+)cqh/)
      assert.ok(lines.some(line => line.getAttribute('x1') === x && line.getAttribute('y1') === y
        && Number(line.getAttribute('x2')) === Number(x) + Number(dx)
        && Number(line.getAttribute('y2')) === Number(y) + Number(dy)))
    }
  }
})

test('the first gallery images travel with the page and full images stay on demand', () => {
  for (const { key } of sections) {
    const doc = parse(readFileSync(new URL(`../dist/life/${key}/index.html`, import.meta.url), 'utf8'))
    const pics = doc.querySelectorAll('[data-collection] img[srcset]')
    assert.ok(pics.length, key)
    const first = pics[0]
    assert.match(first.getAttribute('style') || '', /url\(data:image\/webp;base64,/)
    assert.ok(first.hasAttribute('data-preview'))
    assert.equal(first.getAttribute('fetchpriority'), 'high')
    assert.equal(first.getAttribute('loading'), 'eager')
    assert.ok(first.getAttribute('sizes').includes('max-width'))
    for (const pic of pics) {
      const full = pic.getAttribute('data-viewer-src')
      if (full && full !== pic.getAttribute('src'))
        assert.ok(!pic.getAttribute('srcset').includes(full))
    }
  }
})

test('map pictures and captions can navigate without the client router', () => {
  const home = parse(readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8'))
  const links = home.querySelectorAll('[data-field-map-graph] a[data-node]')
  assert.ok(links.length >= 12)
  for (const link of links) {
    assert.ok(link.hasAttribute('data-astro-reload'))
    assert.equal(link.getAttribute('data-astro-prefetch'), 'false')
    assert.match(link.getAttribute('href'), /^\/(?:life|posts)\//)
  }
  assert.equal(home.querySelector('[data-field-status]').getAttribute('role'), 'status')
})
