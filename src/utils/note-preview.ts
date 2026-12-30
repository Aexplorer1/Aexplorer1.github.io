import MarkdownIt from 'markdown-it'

const parser = new MarkdownIt()

// Match the earlier importer's exact output before replacing a generated
// excerpt. A description written or edited by the author always wins.
function oldPreview(body: string) {
  return body.replace(/^#.*$/gm, '')
    .replace(/[`*_>#-]/g, ' ')
    .split(/\s+/u)
    .filter(Boolean)
    .join(' ')
    .slice(0, 150)
}

export function notePreview(body: string, description?: string) {
  const generated = oldPreview(body)
  if (description && generated !== description)
    return description

  const lead = generated.replaceAll('\u200B', '')
    .replace(/<\/?font\b[^>]*>/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/ +([。，“”！？、：；）])/g, '$1')
    .trim()
  const sentence = lead.match(/^(?:“[^”]{15,90}”|[^|$<>{}\\]{16,96}?[。！？][」”]?)/u)?.[0]
  if (sentence)
    return sentence
  if (!/[|$<>\\]|\[\[/.test(lead))
    return lead

  // A truncated equation or table is not readable in a two-line card, a
  // share image or a feed. Prefer a few existing section titles to raw TeX.
  const levels = new Map<string, Set<string>>()
  const tokens = parser.parse(body, {})
  for (const [i, token] of tokens.entries()) {
    if (token.type !== 'heading_open' || !['h1', 'h2', 'h3'].includes(token.tag))
      continue
    const label = tokens[i + 1].content
      .replace(/[`*~\p{Extended_Pictographic}\uFE0F\u20E3]/gu, '')
      .replace(/^\s*(?:[零一二三四五六七八九十]+、|（\d+）|\d+(?:\.\d+)*[.、)）]?)\s*/u, '')
      .replace(/\$([a-z0-9]+)\$/gi, '$1')
      .replace(/\$[^$]+\$(?=\s*——)/g, '')
      .replace(/[:：\s]+$/, '')
      .replace(/\s+/g, ' ')
      .trim()
    if (label.length < 3 || label.length > 35 || /[$|<>\\]|^具体详见/.test(label))
      continue
    if (!levels.has(token.tag))
      levels.set(token.tag, new Set())
    levels.get(token.tag)?.add(label)
  }
  const titles = [
    ...levels.values(),
  ].find(items => items.size > 1)
  if (titles)
    return [...titles].slice(0, 3).join(' · ')
  return lead.split(/[|$<>\\]/)[0].replace(/[：:，\s]+$/, '')
}
