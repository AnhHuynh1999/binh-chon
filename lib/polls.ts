import { randomBytes } from 'node:crypto'
import { sql } from './db'
import { newJoinCode, tally, type Tally } from './logic'

// Public fields only: manage_key never leaves getPollByKey.
export type Poll = { id: number; code: string; question: string; options: string[]; is_open: boolean }
export type Results = Tally & { open: boolean; myVote: number | null }

const COLS = 'id, code, question, options, is_open'

export async function createPoll(question: string, options: string[]) {
  const key = randomBytes(16).toString('base64url')
  for (let i = 0; i < 5; i++) {
    const [row] = await sql<{ id: number }>(
      `INSERT INTO polls (code, manage_key, question, options) VALUES ($1, $2, $3, $4)
       ON CONFLICT (code) DO NOTHING RETURNING id`,
      [newJoinCode(), key, question, options]
    )
    if (row) return { id: row.id, key }
  }
  throw new Error('Could not allocate a join code')
}

export async function getPollByCode(code: string) {
  if (!/^[A-Za-z0-9]{6}$/.test(code)) return null
  const [p] = await sql<Poll>(`SELECT ${COLS} FROM polls WHERE code = $1`, [code.toUpperCase()])
  return p ?? null
}

export async function getPollByKey(key: string) {
  const [p] = await sql<Poll>(`SELECT ${COLS} FROM polls WHERE manage_key = $1`, [key])
  return p ?? null
}

export async function results(poll: Poll, voterId: string | null): Promise<Results> {
  const rows = await sql<{ option_idx: number; n: number; mine: boolean | null }>(
    `SELECT option_idx, count(*)::int AS n, bool_or(voter_id = $2) AS mine
     FROM votes WHERE poll_id = $1 GROUP BY option_idx`,
    [poll.id, voterId]
  )
  const mine = rows.find((r) => r.mine)
  return { ...tally(poll.options.length, rows), open: poll.is_open, myVote: mine ? mine.option_idx : null }
}

/** Inserts at most one vote per voter; the is_open check happens in the same statement. */
export async function castVote(pollId: number, voterId: string, idx: number) {
  await sql(
    `WITH v AS (
       INSERT INTO votes (poll_id, voter_id, option_idx)
       SELECT id, $2, $3 FROM polls WHERE id = $1 AND is_open
       ON CONFLICT DO NOTHING RETURNING 1)
     UPDATE polls SET last_activity_at = now() WHERE id = $1 AND EXISTS (SELECT 1 FROM v)`,
    [pollId, voterId, idx]
  )
}

export async function seedVotes(pollId: number, optionIdxs: number[]) {
  await sql(
    `INSERT INTO votes (poll_id, voter_id, option_idx)
     SELECT $1, 'demo-' || t.i, t.x FROM unnest($2::int[]) WITH ORDINALITY AS t(x, i)`,
    [pollId, optionIdxs]
  )
}

export const setOpen = (key: string, open: boolean) =>
  sql('UPDATE polls SET is_open = $2, last_activity_at = now() WHERE manage_key = $1', [key, open])

export async function deleteInactive() {
  const [r] = await sql<{ n: number }>(
    `WITH d AS (DELETE FROM polls WHERE last_activity_at < now() - interval '90 days' RETURNING 1)
     SELECT count(*)::int AS n FROM d`
  )
  return r.n
}
