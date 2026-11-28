import { describe, expect, it } from 'vitest'
import { checkFeatureMap } from '../check-feature-map.mjs'

const source =
  '<button aria-label="Options">⚙️</button>\n<button class="reset-option">\n  Reset Gyms\n</button>\n<input id="run-name" />\n<span>{{ `View ${name}` }}</span>'

describe('checkFeatureMap', () => {
  it('passes a map that matches the source', () => {
    const readme = '- [shell](shell.md): header'
    const features = {
      'shell.md':
        'click `aria/Options`\nclick `aria/Reset Gyms`\nfill `#run-name`\nopen `/page#section`',
    }
    expect(
      checkFeatureMap({ readme, features, source, sourceFiles: [] }),
    ).toEqual([])
  })

  it('reports unlisted files, dangling links, missing labels and ids', () => {
    const readme = '- [shell](shell.md): header\n- [gone](gone.md): removed'
    const features = {
      'shell.md': 'click `aria/Reset`\nfill `#name`',
      'extra.md': 'click `aria/Options`',
    }
    expect(
      checkFeatureMap({ readme, features, source, sourceFiles: [] }),
    ).toEqual([
      'features/README.md does not list extra.md: add it to the index',
      'features/README.md links gone.md, which does not exist: remove the entry or restore the file',
      'shell.md: label "Reset" is not in src: update the feature file to the current label, or drive that control from tab.observe()',
      'shell.md: id "name" is not in src: update the feature file to the current id, or drive that control by label',
    ])
  })

  it('checks the source map against src and the feature files', () => {
    const features = { 'shell.md': '' }
    const sourceFiles = [
      'src/App.vue',
      'src/components/Slot.vue',
      'src/components/New.vue',
      'src/utils/calc.js',
    ]
    const index = '- [shell](shell.md): header\n'
    const good =
      '| `src/App.vue` | `shell.md` |\n| `src/components/Slot.vue` | `shell.md` |\n| `src/components/New.vue` | `shell.md` |'
    expect(
      checkFeatureMap({ readme: index + good, features, source: '', sourceFiles }),
    ).toEqual([])
    const bad =
      '| `src/App.vue` | `shell.md`, `gone.md` |\n| `src/components/Slot.vue` | none |\n| `src/components/Old.vue` | `shell.md` |'
    expect(
      checkFeatureMap({ readme: index + bad, features, source: '', sourceFiles }),
    ).toEqual([
      'features/README.md source map does not list src/components/New.vue: add a row naming its feature file',
      'features/README.md source map row src/App.vue names gone.md, which does not exist: fix the name',
      'features/README.md source map row src/components/Slot.vue names no feature file: add one',
      'features/README.md source map lists src/components/Old.vue, which does not exist: remove the row or fix the path',
    ])
  })
})
