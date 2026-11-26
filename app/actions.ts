'use server'

import { redirect } from 'next/navigation'
import { parsePollInput } from '@/lib/logic'
import { createPoll, seedVotes } from '@/lib/polls'

export type CreateState = { error?: string; question?: string; options?: string }

export async function createPollAction(_: CreateState, fd: FormData): Promise<CreateState> {
  const question = String(fd.get('question') ?? '')
  const options = String(fd.get('options') ?? '')
  const parsed = parsePollInput(question, options)
  if (!parsed.ok) return { error: parsed.error, question, options }
  const { key } = await createPoll(parsed.question, parsed.options)
  redirect(`/m/${key}`)
}

export async function createDemoAction() {
  const { id, key } = await createPoll('Bạn thích ngôn ngữ lập trình nào nhất?', ['TypeScript', 'Python', 'Go', 'Rust'])
  await seedVotes(id, [0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 3])
  redirect(`/m/${key}`)
}
