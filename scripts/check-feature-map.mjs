import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const FEATURES_DIR = '.agents/skills/verify-nuzlog/features'
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function checkFeatureMap({ readme, features, source, sourceFiles }) {
  const errors = []
  const linked = [...readme.matchAll(/\(([^)\s]+\.md)\)/g)].map(
    (match) => match[1],
  )
  for (const file of Object.keys(features))
    if (!linked.includes(file))
      errors.push(
        `features/README.md does not list ${file}: add it to the index`,
      )
  for (const file of linked)
    if (!(file in features))
      errors.push(
        `features/README.md links ${file}, which does not exist: remove the entry or restore the file`,
      )
  for (const [file, text] of Object.entries(features)) {
    for (const [, label] of text.matchAll(/`aria\/([^`]+)`/g))
      if (
        !new RegExp(`["'\`>]\\s*${escapeRegExp(label)}\\s*["'\`<]`).test(source)
      )
        errors.push(
          `${file}: label "${label}" is not in src: update the feature file to the current label, or drive that control from tab.observe()`,
        )
    for (const [, id] of text.matchAll(/`#([A-Za-z][\w-]*)`/g))
      if (!source.includes(`id="${id}"`))
        errors.push(
          `${file}: id "${id}" is not in src: update the feature file to the current id, or drive that control by label`,
        )
  }
  const rows = [...readme.matchAll(/^\| `(src\/[^`]+)` \| (.+) \|$/gm)].map(
    ([, path, cell]) => ({
      path,
      files: [...cell.matchAll(/`([^`]+\.md)`/g)].map((match) => match[1]),
    }),
  )
  const mapped = rows.map((row) => row.path)
  for (const path of sourceFiles)
    if (
      /^src\/(App|components\/[^/]+)\.vue$/.test(path) &&
      !mapped.includes(path)
    )
      errors.push(
        `features/README.md source map does not list ${path}: add a row naming its feature file`,
      )
  for (const { path, files } of rows) {
    if (!sourceFiles.includes(path))
      errors.push(
        `features/README.md source map lists ${path}, which does not exist: remove the row or fix the path`,
      )
    if (!files.length)
      errors.push(
        `features/README.md source map row ${path} names no feature file: add one`,
      )
    for (const file of files)
      if (!(file in features))
        errors.push(
          `features/README.md source map row ${path} names ${file}, which does not exist: fix the name`,
        )
  }
  return errors
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const featuresDir = join(rootDir, FEATURES_DIR)
  if (!existsSync(featuresDir)) {
    console.error(`features directory missing: ${FEATURES_DIR}`)
    process.exitCode = 1
  } else {
    const features = {}
    for (const file of readdirSync(featuresDir))
      if (file.endsWith('.md') && file !== 'README.md')
        features[file] = readFileSync(join(featuresDir, file), 'utf8')
    const srcDir = join(rootDir, 'src')
    const files = readdirSync(srcDir, { recursive: true }).filter(
      (file) =>
        (file.endsWith('.vue') || file.endsWith('.js')) &&
        !file.includes('__tests__'),
    )
    const source = files
      .map((file) => readFileSync(join(srcDir, file), 'utf8'))
      .join('\n')
    const readmePath = join(featuresDir, 'README.md')
    const readme = existsSync(readmePath) ? readFileSync(readmePath, 'utf8') : ''
    const errors = checkFeatureMap({
      readme,
      features,
      source,
      sourceFiles: files.map((file) => `src/${file}`),
    })
    for (const error of errors) console.error(error)
    if (errors.length) process.exitCode = 1
  }
}
