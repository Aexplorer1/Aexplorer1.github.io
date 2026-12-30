import { mkdir, mkdtemp, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { notePreview } from '../src/utils/note-preview'

const vaultRoot = process.env.OBSIDIAN_VAULT?.trim()
const outputRoot = path.resolve('src/content/posts/obsidian')

const subjects = [
  { directory: 'OS', slug: 'operating-systems', tag: '操作系统' },
  { directory: '数据结构', slug: 'data-structures', tag: '数据结构' },
  { directory: '计算机网络', slug: 'computer-networks', tag: '计算机网络' },
  { directory: '组成原理', slug: 'computer-architecture', tag: '计算机组成原理' },
  { directory: '线性代数', slug: 'linear-algebra', tag: '线性代数' },
  { directory: '概率论', slug: 'probability', tag: '概率论' },
  { directory: 'CMU15-445', slug: 'cmu-15-445', tag: '数据库系统' },
] as const

async function collectMarkdownFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = await Promise.all(entries.map(async (entry) => {
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      return collectMarkdownFiles(entryPath)
    }

    return entry.isFile() && entry.name.endsWith('.md')
      ? [entryPath]
      : []
  }))

  return files.flat()
}

function isPublishable(content: string, sourcePath: string): boolean {
  const preamble = content.slice(0, 500)
  const hasExcalidrawData = sourcePath.endsWith('.excalidraw.md') || /excalidraw-plugin|tags:\s*\[excalidraw\]/.test(preamble)
  const hasLocalWikiMedia = /!\[\[/.test(content)
  const hasLocalMarkdownMedia = /!\[[^\]]*\]\((?!https?:|data:)[^)]+\)/.test(content)

  return !hasExcalidrawData && !hasLocalWikiMedia && !hasLocalMarkdownMedia
}

function getTitle(content: string, fallback: string): string {
  const heading = content
    .split('\n')
    .find(line => line.startsWith('# '))
    ?.slice(2)
    .trim()
  return heading || fallback
}

function normalizeObsidianLinks(content: string): string {
  return content
    .replace(/\[\[([^\]|#]+)(?:#[^\]|]+)?\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]|#]+)(?:#[^\]]+)?\]\]/g, '$1')
}

function stripLeadingFrontmatter(content: string): string {
  if (!content.startsWith('---\n')) {
    return content
  }

  const closingMarker = content.indexOf('\n---\n', 4)
  return closingMarker === -1
    ? content
    : content.slice(closingMarker + 5)
}

// Prepare every subject before touching the live collection.
async function prepareNotes(vault: string, destination: string) {
  let imported = 0

  for (const subject of subjects) {
    const sourceDirectory = path.join(vault, subject.directory)
    const markdownFiles = (await collectMarkdownFiles(sourceDirectory)).sort((a, b) => a.localeCompare(b, 'zh-CN'))
    let subjectIndex = 0

    for (const sourcePath of markdownFiles) {
      const source = await readFile(sourcePath, 'utf8')
      if (!isPublishable(source, sourcePath)) {
        continue
      }

      subjectIndex += 1
      imported += 1
      const sourceStats = await stat(sourcePath)
      const fallbackTitle = path.basename(sourcePath, '.md')
      const title = getTitle(source, fallbackTitle)
      const published = sourceStats.mtime.toISOString().slice(0, 10)
      const slug = `obsidian-${subject.slug}-${String(subjectIndex).padStart(2, '0')}`
      const body = normalizeObsidianLinks(stripLeadingFrontmatter(source)).trim()
      const description = notePreview(body) || title
      const output = `---\ntitle: ${JSON.stringify(title)}\npublished: ${published}\nupdated: ${published}\ndescription: ${JSON.stringify(description)}\ntags: [${JSON.stringify(subject.tag)}, "Obsidian"]\nlang: zh\nabbrlink: ${slug}\n---\n\n${body}\n`

      await writeFile(path.join(destination, `${slug}.md`), output)
    }
  }

  if (!imported)
    throw new Error('No publishable notes found. The current collection is unchanged.')
  return imported
}

async function importNotes() {
  if (!vaultRoot)
    throw new Error('Set OBSIDIAN_VAULT to the vault directory before importing.')
  const output = path.resolve('output')
  await mkdir(output, { recursive: true })
  const stage = await mkdtemp(path.join(output, 'notes-'))
  const next = path.join(stage, 'next')
  const backup = path.join(stage, 'previous')
  let saved = false
  try {
    await mkdir(next)
    const count = await prepareNotes(vaultRoot, next)
    await mkdir(path.dirname(outputRoot), { recursive: true })
    try {
      await rename(outputRoot, backup)
      saved = true
    }
    catch (error: unknown) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT')
        throw error
    }
    try {
      await rename(next, outputRoot)
    }
    catch (error) {
      if (saved)
        await rename(backup, outputRoot)
      throw error
    }
    console.log(`Imported ${count} publishable notes.`)
    if (saved)
      console.log(`Previous notes saved in ${backup}`)
  }
  finally {
    // Only remove a staging directory if it contains no backup.
    if (!saved)
      await rm(stage, { recursive: true, force: true })
  }
}

await importNotes()
