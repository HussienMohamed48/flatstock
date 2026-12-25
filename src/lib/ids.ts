let counter = 0

/** Short, collision-resistant ids. No uuid dependency for something this small. */
export function makeId(prefix: string): string {
  counter = (counter + 1) % 1296
  const time = Date.now().toString(36)
  const random = Math.random().toString(36).slice(2, 6)
  return `${prefix}-${time}${counter.toString(36)}${random}`
}
