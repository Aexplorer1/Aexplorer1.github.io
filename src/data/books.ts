import cholera from '@/assets/books/cholera.jpg'
import karamazov from '@/assets/books/karamazov.png'
import solitude from '@/assets/books/solitude.png'
import stars from '@/assets/books/stars.jpg'
import wanli from '@/assets/books/wanli.jpg'

// Keep the reader's shelf order. All artwork is local, the links open
// catalogue pages only on request. Edition details live in BOOKS.md.
export const books = [
  {
    id: 'karamazov',
    title: '卡拉马佐夫兄弟',
    author: '陀思妥耶夫斯基',
    edition: '荣如德 译 · 上海译文出版社',
    cover: karamazov,
    href: 'https://book.douban.com/subject/25887924/',
  },
  {
    id: 'solitude',
    title: '百年孤独',
    author: '加西亚·马尔克斯',
    edition: '范晔 译 · 南海出版公司',
    cover: solitude,
    href: 'https://book.douban.com/subject/6082808/',
  },
  {
    id: 'cholera',
    title: '霍乱时期的爱情',
    author: '加西亚·马尔克斯',
    edition: '杨玲 译 · 南海出版公司',
    cover: cholera,
    href: 'https://book.douban.com/subject/34924580/',
  },
  {
    id: 'wanli',
    title: '万历十五年',
    author: '黄仁宇',
    edition: '生活·读书·新知三联书店',
    cover: wanli,
    href: 'https://book.douban.com/subject/1041482/',
  },
  {
    id: 'stars',
    title: '人类群星闪耀时',
    author: '斯蒂芬·茨威格',
    edition: '高中甫、潘子立 译 · 天津人民出版社',
    cover: stars,
    href: 'https://book.douban.com/subject/6538430/',
  },
]

export const readingLinks = [
  {
    title: 'Richard Feynman and The Connection Machine',
    href: 'https://longnow.org/ideas/richard-feynman-and-the-connection-machine/',
    source: 'Long Now',
  },
  {
    title: '模型一代',
    href: 'https://mp.weixin.qq.com/s/Znh_iOBH8QyllmcELcqRUw',
    source: '正面AI',
  },
]
