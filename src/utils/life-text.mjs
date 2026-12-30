import MarkdownIt from 'markdown-it'
import sanitize from 'sanitize-html'

// Notes can be pasted from anywhere. Keep embedded code and unapproved
// images inert. The only rendered photos come from the selected image list.
const md = new MarkdownIt({ html: false, breaks: true })
md.disable(['image', 'html_block', 'html_inline'])
export function lifeText(text) {
  return sanitize(md.render(text), {
    allowedTags: [
      'p',
      'strong',
      'em',
      's',
      'ol',
      'ul',
      'li',
      'blockquote',
      'pre',
      'code',
      'a',
      'br',
      'hr',
      'h3',
      'h4',
      'h5',
      'h6',
      'table',
      'tr',
      'td',
      'th',
      'thead',
      'tbody',
    ],
    allowedAttributes: {
      a: ['href', 'rel', 'target'],
    },
    allowedSchemes: ['http', 'https'],
    allowProtocolRelative: false,
    transformTags: {
      h1: 'h3',
      h2: 'h3',
      a: (_tagName, attrs) => {
        const ok = /^https?:\/\//i.test(attrs.href || '')
        return ok
          ? {
              tagName: 'a',
              attribs: { href: attrs.href, rel: 'noreferrer noopener', target: '_blank' },
            }
          : { tagName: 'span', attribs: {} }
      },
    },
  })
}
