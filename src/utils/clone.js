import { toRaw } from 'vue'

export function deepFreeze(value) {
  if (value && typeof value === 'object') {
    for (const nestedValue of Object.values(value)) {
      deepFreeze(nestedValue)
    }

    Object.freeze(value)
  }

  return value
}

export function cloneValue(value) {
  return deepFreeze(JSON.parse(JSON.stringify(toRaw(value))))
}
