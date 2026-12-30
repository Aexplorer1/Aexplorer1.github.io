import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { createMarkdownProcessor } from '@astrojs/markdown-remark'
import { parse } from 'node-html-parser'
import rehypeKatex from 'rehype-katex'
import rehypeSlug from 'rehype-slug'
import remarkMath from 'remark-math'
import { rehypeHeadingAnchor } from '../src/plugins/rehype-heading-anchor.mjs'
import { rehypeImageProcessor } from '../src/plugins/rehype-image-processor.mjs'
import { rehypeMermaid } from '../src/plugins/rehype-mermaid.mjs'
import { remarkDisplayMath } from '../src/plugins/remark-display-math.mjs'

import { notePreview } from '../src/utils/note-preview.ts'

const processor = await createMarkdownProcessor({
  syntaxHighlight: false,
  remarkPlugins: [remarkMath, remarkDisplayMath],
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
