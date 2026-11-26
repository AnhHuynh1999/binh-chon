import { castVote, getPollByCode, results } from '@/lib/polls'
import { ensureVoterId, getVoterId } from '@/lib/voter'

type Ctx = { params: Promise<{ code: string }> }
const noStore = { 'Cache-Control': 'no-store' }
const err = (error: string, status: number) => Response.json({ error }, { status, headers: noStore })

/** Polled every 1.5 s by open screens. */
export async function GET(_: Request, { params }: Ctx) {
  const poll = await getPollByCode((await params).code)
  if (!poll) return err('not_found', 404)
  return Response.json(await results(poll, await getVoterId()), { headers: noStore })
}

/** Vote: body { option: number }. One vote per browser (vid cookie). */
export async function POST(req: Request, { params }: Ctx) {
  const poll = await getPollByCode((await params).code)
  if (!poll) return err('not_found', 404)
  const body = await req.json().catch(() => null)
  const idx = Number(body?.option)
  if (!Number.isInteger(idx) || idx < 0 || idx >= poll.options.length) return err('invalid', 400)
  if (!poll.is_open) return err('closed', 409)
  const voter = await ensureVoterId()
  await castVote(poll.id, voter, idx)
  return Response.json(await results(poll, voter), { headers: noStore })
}
