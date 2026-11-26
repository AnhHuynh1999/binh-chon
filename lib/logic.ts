import { randomInt } from 'node:crypto'

// No 0/O, 1/I/L: the code gets read aloud and typed on phones.
export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

export function newJoinCode() {
  let s = ''
  for (let i = 0; i < 6; i++) s += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]
  return s
}

type Parsed = { ok: true; question: string; options: string[] } | { ok: false; error: string }

export function parsePollInput(questionRaw: string, optionsRaw: string): Parsed {
  const question = questionRaw.trim()
  const options = optionsRaw
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
  if (!question || question.length > 200) return { ok: false, error: 'Câu hỏi cần từ 1 đến 200 ký tự.' }
  if (options.length < 2) return { ok: false, error: 'Cần ít nhất 2 lựa chọn (mỗi dòng một lựa chọn).' }
  if (options.length > 6) return { ok: false, error: 'Tối đa 6 lựa chọn.' }
  if (options.some((o) => o.length > 80)) return { ok: false, error: 'Mỗi lựa chọn tối đa 80 ký tự.' }
  if (new Set(options.map((o) => o.toLowerCase())).size !== options.length)
    return { ok: false, error: 'Các lựa chọn không được trùng nhau.' }
  return { ok: true, question, options }
}

export type Tally = { total: number; counts: number[]; percents: number[] }

export function tally(optionCount: number, rows: { option_idx: number; n: number | string }[]): Tally {
  const counts = Array<number>(optionCount).fill(0)
  for (const r of rows) if (r.option_idx >= 0 && r.option_idx < optionCount) counts[r.option_idx] = Number(r.n)
  const total = counts.reduce((a, b) => a + b, 0)
  return { total, counts, percents: counts.map((c) => (total ? Math.round((c / total) * 100) : 0)) }
}
