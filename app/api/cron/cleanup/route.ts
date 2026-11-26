import { deleteInactive } from '@/lib/polls'

// Vercel Cron sends `Authorization: Bearer $CRON_SECRET` (schedule in vercel.json).
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`)
    return Response.json({ error: 'unauthorized' }, { status: 401 })
  return Response.json({ deleted: await deleteInactive() })
}
