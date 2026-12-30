import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, rename, rm } from 'node:fs/promises'
import { join } from 'node:path'
import process from 'node:process'
import { promisify } from 'node:util'

const run = promisify(execFile)

// Build and validate away from the live preview. A failed build leaves the
// previous preview intact. Commands and their arguments never come from a form.
export async function buildPreview(site) {
  const cache = join(site, '.astro')
  await mkdir(cache, { recursive: true })
  const staging = await mkdtemp(join(cache, 'preview-'))
  const next = join(staging, 'site')
  const old = join(staging, 'old')
  const dist = join(site, 'dist')
  const execute = (script, ...args) => run(process.execPath, [
    join(site, script),
    ...args,
  ], {
    cwd: site,
    timeout: 120000,
    maxBuffer: 8 * 1024 * 1024,
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
  })
  try {
    await execute('node_modules/astro/bin/astro.mjs', 'build', '--force', '--outDir', next)
    await execute('node_modules/tsx/dist/cli.mjs', 'scripts/apply-lqip.ts', next)
    await execute('scripts/verify-dist.mjs', next)
    if (existsSync(dist))
      await rename(dist, old)
    try {
      await rename(next, dist)
    }
    catch (error) {
      if (existsSync(old))
        await rename(old, dist)
      throw error
    }
  }
  catch (error) {
    console.error('预览构建失败', error.stderr || error.message)
    if (!existsSync(old))
      await rm(staging, { force: true, recursive: true }).catch(() => {})
    throw new Error('未能更新预览。已保留草稿，请查看整理工具的终端输出。')
  }
  await rm(staging, { force: true, recursive: true }).catch(() => {})
}
