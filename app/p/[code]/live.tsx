'use client'

import { useEffect, useState } from 'react'
import type { Results } from '@/lib/polls'

// ponytail: short polling (1.5 s, visible tabs only) instead of push — serverless can't hold sockets.
// Swap for Ably/Pusher if a poll ever needs hundreds of live viewers.
export function useLiveResults(code: string, initial: Results) {
  const [r, setR] = useState(initial)
  useEffect(() => setR(initial), [initial]) // server re-render (e.g. after open/close)
  useEffect(() => {
    let busy = false
    const poll = async () => {
      if (busy || document.visibilityState !== 'visible') return
      busy = true
      try {
        const res = await fetch(`/api/polls/${code}`, { cache: 'no-store' })
        if (res.ok) {
          const next: Results = await res.json()
          setR((prev) =>
            prev.total === next.total && prev.open === next.open && prev.myVote === next.myVote ? prev : next
          )
        }
      } catch {
        // offline — try again next tick
      } finally {
        busy = false
      }
    }
    const id = setInterval(poll, 1500)
    document.addEventListener('visibilitychange', poll)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', poll)
    }
  }, [code])
  return [r, setR] as const
}

export function ResultBars({ options, r }: { options: string[]; r: Results }) {
  return (
    <>
      <ul className="results">
        {options.map((o, i) => (
          <li key={i}>
            <div className="result-row">
              <span>
                {o}
                {r.myVote === i && <span className="badge">Bạn chọn</span>}
              </span>
              <span className="amount">
                {r.percents[i]}% · {r.counts[i]}
              </span>
            </div>
            <div className="bar" style={{ '--w': `${r.percents[i]}%` } as React.CSSProperties} />
          </li>
        ))}
      </ul>
      <p className="muted" aria-live="polite">
        {r.total} lượt bình chọn
      </p>
    </>
  )
}

export function LiveResults({ code, options, initial }: { code: string; options: string[]; initial: Results }) {
  const [r] = useLiveResults(code, initial)
  return (
    <>
      <p className={r.open ? 'status live' : 'status'}>{r.open ? 'Đang nhận bình chọn' : 'Đã đóng bình chọn'}</p>
      <ResultBars options={options} r={r} />
    </>
  )
}

export function VoteView({ code, options, initial }: { code: string; options: string[]; initial: Results }) {
  const [r, setR] = useLiveResults(code, initial)
  const [choice, setChoice] = useState<number | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  if (r.open && r.myVote === null)
    return (
      <form
        className="form"
        onSubmit={async (e) => {
          e.preventDefault()
          if (choice === null) return
          setPending(true)
          setError('')
          try {
            const res = await fetch(`/api/polls/${code}`, {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ option: choice })
            })
            const data = await res.json().catch(() => null)
            if (res.ok) setR(data)
            else setError(data?.error === 'closed' ? 'Cuộc bình chọn vừa đóng.' : 'Chưa gửi được, thử lại nhé.')
          } catch {
            setError('Mất kết nối, thử lại nhé.')
          }
          setPending(false)
        }}
      >
        <fieldset>
          <legend className="sr-only">Chọn một đáp án</legend>
          <div className="choices">
            {options.map((o, i) => (
              <label key={i} className="choice">
                <input type="radio" name="option" value={i} onChange={() => setChoice(i)} />
                <span>{o}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-lg" disabled={pending || choice === null}>
          {pending ? 'Đang gửi…' : 'Bình chọn'}
        </button>
      </form>
    )

  return (
    <>
      <p className="status">
        {r.open ? 'Cảm ơn bạn! Kết quả đang cập nhật trực tiếp.' : 'Cuộc bình chọn đã đóng — kết quả cuối cùng.'}
      </p>
      <ResultBars options={options} r={r} />
    </>
  )
}
