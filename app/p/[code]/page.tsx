import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPollByCode, results } from '@/lib/polls'
import { getVoterId } from '@/lib/voter'
import { VoteView } from './live'

type Props = { params: Promise<{ code: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const poll = await getPollByCode((await params).code)
  return { title: poll?.question ?? 'Không tìm thấy' }
}

export default async function VotePage({ params }: Props) {
  const poll = await getPollByCode((await params).code)
  if (!poll) notFound()
  const initial = await results(poll, await getVoterId())
  return (
    <section className="card poll">
      <p className="eyebrow">Mã {poll.code}</p>
      <h1>{poll.question}</h1>
      <VoteView code={poll.code} options={poll.options} initial={initial} />
    </section>
  )
}
