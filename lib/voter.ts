import { randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'

// One vote per browser: an httpOnly random id. A convenience limit, not fraud-proof (see spec).
const valid = (v?: string) => (v && /^[\w-]{8,64}$/.test(v) ? v : null)

export const getVoterId = async () => valid((await cookies()).get('vid')?.value)

/** Only callable from route handlers / server actions (sets a cookie). */
export async function ensureVoterId() {
  const jar = await cookies()
  const existing = valid(jar.get('vid')?.value)
  if (existing) return existing
  const id = randomBytes(16).toString('base64url')
  jar.set('vid', id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 365,
    path: '/'
  })
  return id
}
