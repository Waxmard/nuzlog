export const later = (fn, ms) => setTimeout(fn, ms)

export const sleep = (ms) => new Promise((resolve) => later(resolve, ms))
