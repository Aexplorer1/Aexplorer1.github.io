import type { ThemeConfig } from '@/types'

export const themeConfig: ThemeConfig = {
  site: {
    // site title
    title: 'Aexplorer',
    // site subtitle
    subtitle: '记录正在形成的思考',
    // site description
    description: 'A quiet index of ideas, systems, language, and the long work of becoming.',
    // author name
    author: 'Aexplorer',
    // site url
    url: 'https://aexplorer1.github.io',
    // base path
    // root directory for all pages and assets
    base: '/', // e.g., '/blog', '/docs'
    // favicon url
    // recommended formats: svg, png or ico
    favicon: '/icons/favicon.svg', // or https://example.com/favicon.svg
  },

  color: {
    // default theme mode
    mode: 'light', // light | dark | auto
    light: {
      // primary color
      // used for title, hover, etc
      // oklch color picker: https://oklch.com/
      primary: 'oklch(22% 0.02 80)',
      // secondary color
      // used for post text
      secondary: 'oklch(43% 0.018 80)',
      // background color
      background: 'oklch(95.5% 0.012 90)',
      // highlight color
      // used for navbar, selected text, etc
      highlight: 'oklch(68% 0.14 38 / 0.36)',
    },
    dark: {
      // primary color
      primary: 'oklch(92% 0.02 90)',
      // secondary color
      secondary: 'oklch(76% 0.018 90)',
      // background color
      background: 'oklch(19% 0.015 80)',
      // highlight color
      highlight: 'oklch(70% 0.13 38 / 0.28)',
    },
  },

  global: {
    // default language
    locale: 'zh', // de | en | es | fr | ja | ko | pl | pt | ru | zh | zh-tw
    // more languages
    // not fill in the locale code above again, can be an empty array []
    moreLocales: [], // Add locales when there is real content to publish.
    // post font style
    fontStyle: 'sans', // sans | serif
    // post date format
    dateFormat: 'YYYY-MM-DD', // YYYY-MM-DD | MM-DD-YYYY | DD-MM-YYYY | MMM D YYYY | D MMM YYYY
    // enable table of contents
    toc: true, // true | false
    // enable katex math rendering
    katex: true, // true | false
    // reduce motion
    reduceMotion: false, // true | false
  },

  seo: {
    // @twitter ID
    twitterID: '',
    // site verification
    verification: {
      // google search console
      // https://search.google.com/search-console
      google: '',
      // bing webmaster tools
      // https://www.bing.com/webmasters
      bing: '',
      // yandex webmaster
      // https://webmaster.yandex.com
      yandex: '',
      // baidu search
      // https://ziyuan.baidu.com
      baidu: '',
    },
    // folo verification
    // https://folo.is/
    folo: {
      // feed ID
      feedID: '',
      // user ID
      userID: '',
    },
  },

  footer: {
    // social links
    links: [
      {
        name: 'RSS',
        url: '/rss.xml',
      },
      {
        name: 'Atom',
        url: '/atom.xml',
      },
      {
        name: 'GitHub',
        url: 'https://github.com/Aexplorer1',
      },
    ],
    // year of website start
    startYear: 2026,
  },

  preload: {
    // image hosting url
    // optimize remote images and generate low-quality placeholders
    imageHostURL: '',
  },
}

export const base = themeConfig.site.base === '/'
  ? ''
  : themeConfig.site.base.replace(/\/$/, '')
export const defaultLocale = themeConfig.global.locale
export const moreLocales = themeConfig.global.moreLocales
export const allLocales = [defaultLocale, ...moreLocales]
