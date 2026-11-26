import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import QRCode from 'qrcode'
import { getPollByKey, results } from '@/lib/polls'
import { LiveResults } from '../../p/[code]/live'
import { toggleAction } from './actions'
import { PresenterTools } from './tools'

// The presenter link controls the poll: keep it out of search engines.
export const metadata: Metadata = { title: 'Màn hình trình chiếu', robots: { index: false } }

export default async function PresenterPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params
  const poll = await getPollByKey(key)
  if (!poll) notFound()

  const h = await headers()
  const host = h.get('host') ?? 'localhost'
  const joinUrl = `${h.get('x-forwarded-proto') ?? 'http'}://${host}/p/${poll.code}`
  const qr = await QRCode.toString(joinUrl, { type: 'svg', margin: 1 })
  const initial = await results(poll, null)

  return (
    <div className="present">
      <section className="card join">
        <p className="eyebrow">Quét QR hoặc vào {host} và nhập mã</p>
        <p className="join-code" aria-label={`Mã ${poll.code.split('').join(' ')}`}>
          {poll.code}
        </p>
        <div className="qr" role="img" aria-label="Mã QR tới trang bình chọn" dangerouslySetInnerHTML={{ __html: qr }} />
        <PresenterTools joinUrl={joinUrl} pollKey={key} question={poll.question} />
        <form action={toggleAction.bind(null, key, !poll.is_open)}>
          <button className="btn">{poll.is_open ? 'Đóng bình chọn' : 'Mở lại bình chọn'}</button>
        </form>
        <p className="hint">Giữ riêng link trang này — ai có link đều đóng/mở được bình chọn.</p>
      </section>
      <section className="card">
        <h1>{poll.question}</h1>
        <LiveResults code={poll.code} options={poll.options} initial={initial} />
      </section>
    </div>
  )
}
