// Downloads the film details and poster atlases into public/.
// Safe to run again: files that already exist are skipped.
import { mkdir, rename, stat, statfs, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SOURCE = 'https://ntw-assets.port80.ch'
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')
const MIN_FREE = 400 * 1024 ** 2
const PARALLEL = 8

const range = (n, path) => Array.from({ length: n }, (_, i) => path(i))
const files = [
  ...range(241, (i) => `json/${i}.json`),
  // dds: desktop GPUs. ktx: phones and tablets. A full second high-detail set
  // would exceed the 1 GB limit of GitHub Pages, so ktx has the first 120 of 241.
  'media/low/dds/0.dds',
  'media/low/ktx/0.ktx',
  ...range(10, (i) => `media/mid/dds/${i}.dds`),
  ...range(10, (i) => `media/mid/ktx/${i}.ktx`),
  ...range(241, (i) => `media/high/dds/${i}.dds`),
  // The source has no ktx 47.
  ...range(120, (i) => `media/high/ktx/${i}.ktx`).filter(
    (file) => !file.endsWith('/47.ktx'),
  ),
]

const queue = [...files]
const failed = []
let done = 0
let bytes = 0
let full = false

async function download(file) {
  const target = join(OUT, file)
  if (await stat(target).catch(() => null)) return
  const { bavail, bsize } = await statfs(OUT)
  if (bavail * bsize < MIN_FREE) {
    full = true
    return
  }
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(`${SOURCE}/${file}`, {
        signal: AbortSignal.timeout(60_000),
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const data = Buffer.from(await response.arrayBuffer())
      await mkdir(dirname(target), { recursive: true })
      await writeFile(`${target}.part`, data)
      await rename(`${target}.part`, target)
      bytes += data.length
      return
    } catch (error) {
      if (attempt === 4) {
        failed.push(`${file}: ${error.message}`)
        return
      }
      await new Promise((r) => setTimeout(r, attempt * 1000))
    }
  }
}

await Promise.all(
  range(PARALLEL, async () => {
    while (queue.length && !full) {
      await download(queue.shift())
      if (++done % 50 === 0)
        console.log(`${done}/${files.length}, ${Math.round(bytes / 1e6)} MB`)
    }
  }),
)

if (full) console.error('Stopped: less than 400 MB of disk space left.')
for (const line of failed) console.error('Failed', line)
if (full || failed.length) process.exitCode = 1
else console.log(`All ${files.length} files are in public/.`)
