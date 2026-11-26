// No accounts: the browser remembers the polls you created (their presenter links).
export type Recent = { key: string; question: string }
const KEY = 'binh-chon:recent'

export function readRecent(): Recent[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export function rememberPoll(p: Recent) {
  try {
    localStorage.setItem(KEY, JSON.stringify([p, ...readRecent().filter((x) => x.key !== p.key)].slice(0, 8)))
  } catch {
    // storage blocked — nothing to remember
  }
}
