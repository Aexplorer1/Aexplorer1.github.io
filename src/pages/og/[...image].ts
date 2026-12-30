import type { CollectionEntry } from 'astro:content'
import { OGImageRoute } from 'astro-og-canvas'
import { getCollection } from 'astro:content'
import { themeConfig } from '@/config'
import { getPostDescription } from '@/utils/description'

const { title: siteTitle, subtitle } = themeConfig.site
// eslint-disable-next-line antfu/no-top-level-await
const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft)

const pages: Record<string, { title: string, description: string }> = {
  ...Object.fromEntries(posts.map((post: CollectionEntry<'posts'>) => [
    post.id,
    {
      title: post.data.title,
      description: getPostDescription(post, 'og'),
    },
  ])),
  '_site/index-card': { title: siteTitle, description: subtitle },
}

// eslint-disable-next-line antfu/no-top-level-await
export const { getStaticPaths, GET } = await OGImageRoute({
  pages,
  getImageOptions: (path, page) => ({
    title: page.title,
    description: path === '_site/index-card'
      ? subtitle
      : `${siteTitle}  ·  ${page.description}`,
    border: {
      color: [154, 79, 62],
      width: 12,
    },
    font: {
      title: {
        families: ['Noto Sans SC'],
        weight: 'Bold',
        color: [39, 35, 31],
        lineHeight: 1.4,
      },
      description: {
        families: ['Noto Sans SC'],
        color: [85, 78, 71],
        lineHeight: 1.5,
      },
    },
    fonts: ['./assets/og/NotoSansSC-Bold.otf', './assets/og/NotoSansSC-Regular.otf'],
    bgGradient: [
      [244, 242, 237],
    ],
  }),
})
