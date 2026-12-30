import type { ImageMetadata } from 'astro'
import faker from '@/assets/people/faker.png'
import inquisitor from '@/assets/people/inquisitor.svg'
import macondo from '@/assets/people/macondo.svg'
import mao from '@/assets/people/mao.png'
import { books } from './books'

interface Person {
  id: string
  name: string
  group: string
  detail?: string
  line?: string
  tracks?: { title: string, album: string, year: number }[]
  picture?: { image: ImageMetadata, alt: string }
  source?: { label: string, href: string }
  pair: string
  thread: string
}

const library = { label: '从二食堂到图书馆', href: '/posts/road-to-the-library/' }
const physics = { label: '保持好玩', href: '/posts/stay-playful/' }
function shelf(id: string, illustration?: Person['picture']) {
  const book = books.find(book => book.id === id)!
  return {
    picture: illustration ?? { image: book.cover, alt: `《${book.title}》封面` },
    source: { label: book.title, href: `/life/reading/#${id}` },
  }
}

// Quotations are from the author's essays. Other prompts are editorial drafts.
// The line between two entries is a reading suggestion, not a biographical claim.
export const people: Person[] = [
  {
    id: 'mao',
    name: '毛泽东',
    group: '时代',
    detail: '在去图书馆的路上',
    picture: { image: mao, alt: '戴着红星帽的毛泽东，身后是一扇木窗' },
    line: '“于是在痛苦中，又开始一点一点去做事，心里一直想着五次反围剿及长征途中的毛泽东和红军……”',
    source: library,
    pair: 'camus',
    thread: '同一篇随笔里',
  },
  {
    id: 'nietzsche',
    name: '尼采',
    group: '思想与文学',
    detail: 'Friedrich Nietzsche',
    line: '《查拉图斯特拉如是说》开篇，十年过去了。一个人决定走下山，回到人群中去。',
    pair: 'sartre',
    thread: '回到人群中',
  },
  {
    id: 'sartre',
    name: '萨特',
    group: '思想与文学',
    detail: 'Jean-Paul Sartre',
    line: '《禁闭》把三个人放进一间屋子。没有镜子，想看清自己，得借另一个人的眼睛。',
    pair: 'dostoevsky',
    thread: '谁在审判谁',
  },
  {
    id: 'camus',
    name: '加缪',
    group: '思想与文学',
    detail: 'Albert Camus',
    line: '把《西西弗神话》里的画面停在下山的路上。石头已经滚回山脚，西西弗正一步步走向它。',
    source: library,
    pair: 'nietzsche',
    thread: '另一个下山的人',
  },
  {
    id: 'marquez',
    name: '马尔克斯',
    group: '思想与文学',
    detail: 'Gabriel García Márquez',
    line: '马孔多的冰块，马格达莱纳河上的船。书架上并排放着他的两本书。',
    ...shelf('solitude', { image: macondo, alt: '马孔多的帐篷里，父亲站在小奥雷里亚诺身后，孩子伸手去触碰冰块' }),
    pair: 'dostoevsky',
    thread: '书架上相邻的两本书',
  },
  {
    id: 'dostoevsky',
    name: '陀思妥耶夫斯基',
    group: '思想与文学',
    detail: 'Fyodor Dostoevsky',
    line: '伊万把“大法官”的故事讲给阿辽沙听。听完，阿辽沙起身吻了哥哥。',
    ...shelf('karamazov', { image: inquisitor, alt: '宗教大法官手执钥匙，望着白袍囚徒走出牢门，走向塞维利亚的夜色' }),
    pair: 'marquez',
    thread: '另一个家族的故事',
  },
  {
    id: 'su-shi',
    name: '苏轼',
    group: '诗文与政事',
    detail: '黄州 · 赤壁',
    line: '同一条江，在《念奴娇》里卷起千堆雪，到了《赤壁赋》里，只剩一叶小舟和满船月光。',
    pair: 'mao',
    thread: '江水也写进了词里',
  },
  {
    id: 'zhang',
    name: '张居正',
    group: '诗文与政事',
    detail: '明代 · 内阁首辅',
    line: '翻到《万历十五年》的第三章，“世间已无张居正”。一个已经离场的人，仍在改变此后的局面。',
    ...shelf('wanli'),
    pair: 'su-shi',
    thread: '从朝堂到江边',
  },
  {
    id: 'einstein',
    name: '爱因斯坦',
    group: '物理',
    detail: 'Albert Einstein',
    line: '“爱因斯坦是个人物，牛顿也并非那么无敌。”这是一个中学生听说相对论时的想法。',
    source: physics,
    pair: 'bohr',
    thread: '晚自习里的那场争论',
  },
  {
    id: 'feynman',
    name: '费曼',
    group: '物理',
    detail: 'Richard Feynman',
    line: '“我知道费曼，即是从‘费曼图’。”后来，一篇讲连接机的文章，又把人带回了高中教室的最后一排。',
    source: physics,
    pair: 'einstein',
    thread: '同一间教室',
  },
  {
    id: 'bohr',
    name: '玻尔',
    group: '物理',
    detail: 'Niels Bohr',
    line: '“等她写完作业，两个人就弯着腰交流讨论……”从原子模型聊到双缝实验，窗外是夏天的蝉鸣。',
    source: physics,
    pair: 'feynman',
    thread: '把物理讲给别人听',
  },
  {
    id: 'lebron',
    name: '勒布朗·詹姆斯',
    group: '赛场',
    detail: '篮球 · 克利夫兰',
    line: '2016 年总决赛第七场。把目光从快攻的球上挪开，看那个从画面外追上来的人。',
    pair: 'ali',
    thread: '等到反击的那一刻',
  },
  {
    id: 'ali',
    name: '穆罕默德·阿里',
    group: '赛场',
    detail: '拳击 · 金沙萨',
    line: '1974 年，擂台绳索一次次向后弯下去。到了第八回合，阿里终于从绳边打了回来。',
    pair: 'faker',
    thread: '换一片赛场',
  },
  {
    id: 'faker',
    name: 'Faker',
    group: '赛场',
    detail: '李相赫 · 英雄联盟 · 中路',
    picture: { image: faker, alt: 'Faker 站在舞台上，前景叠放着不同时期的夺冠照片' },
    line: '这张照片里，年轻的他一次次捧起奖杯。目光再往上移，是他独自站在灯光下的背影。',
    pair: 'jay',
    thread: '顺着照片里的琴键',
  },
  {
    id: 'daniel',
    name: 'Daniel Caesar',
    group: '音乐',
    tracks: [
      { title: 'Always (Explicit)', album: 'NEVER ENOUGH', year: 2023 },
      { title: 'Who Knows', album: 'Son Of Spergy', year: 2025 },
    ],
    pair: 'frank',
    thread: '再翻一张唱片',
  },
  {
    id: 'jay',
    name: '周杰伦',
    group: '音乐',
    detail: 'Jay Chou',
    tracks: [
      { title: '晴天', album: '叶惠美', year: 2003 },
      { title: '兰亭序', album: '魔杰座', year: 2008 },
      { title: '七里香', album: '七里香', year: 2004 },
    ],
    pair: 'marquez',
    thread: '从《七里香》到马孔多',
  },
  {
    id: 'frank',
    name: 'Frank Ocean',
    group: '音乐',
    tracks: [
      { title: 'White Ferrari', album: 'Blonde', year: 2016 },
    ],
    pair: 'daniel',
    thread: '下一张唱片',
  },
]
