import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { basename } from 'node:path'

const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean)

const tracked = git('ls-files')
const basenames = new Set(tracked.map((file) => basename(file)))
const docs = git('ls-files', '*.md').filter(
  (file) => basename(file) !== 'CHANGELOG.md',
)
const FILE_REF = /(?<![\w/.:-])[\w.-][\w./-]*\.(?:vue|js|mjs|ya?ml|sh)\b/g
const PRODUCT_NAME = /^[A-Z][a-z]*\.js$/

const errors = []
for (const doc of docs) {
  readFileSync(doc, 'utf8')
    .split('\n')
    .forEach((line, index) => {
      for (const [ref] of line.replaceAll(/\]\([^)]*\)/g, ']').matchAll(FILE_REF)) {
        const path = ref.replace(/^\.\//, '')
        if (PRODUCT_NAME.test(path)) continue
        const found = path.includes('/')
          ? tracked.some((file) => file === path || file.endsWith(`/${path}`))
          : basenames.has(path)
        if (!found)
          errors.push(
            `${doc}:${index + 1}: names ${ref}, which git does not track: update the doc to the current file or remove the reference`,
          )
      }
    })
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`doc-paths OK: ${docs.length} file(s) checked`)
