'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useActionState, useEffect, useState } from 'react'
import { createPollAction } from './actions'
import { readRecent, type Recent } from './recent'

export function CreatePollForm() {
  const [state, action, pending] = useActionState(createPollAction, {})
  return (
    <form action={action} className="form">
      <label>
        Câu hỏi
        <input name="question" required maxLength={200} placeholder="VD: Trưa nay ăn gì?" defaultValue={state.question} />
      </label>
      <label>
        Các lựa chọn <span className="hint">mỗi dòng một lựa chọn, 2–6 lựa chọn</span>
        <textarea name="options" required rows={4} placeholder={'Phở\nBún chả\nCơm tấm'} defaultValue={state.options} />
      </label>
      {state.error && (
        <p className="error" role="alert">
          {state.error}
        </p>
      )}
      <button className="btn" disabled={pending}>
        {pending ? 'Đang tạo…' : 'Tạo bình chọn'}
      </button>
    </form>
  )
}

export function JoinForm() {
  const router = useRouter()
  const [code, setCode] = useState('')
  return (
    <form
      className="row"
      onSubmit={(e) => {
        e.preventDefault()
        router.push(`/p/${code.trim().toUpperCase()}`)
      }}
    >
      <label className="sr-only" htmlFor="join-code">
        Mã bình chọn
      </label>
      <input
        id="join-code"
        className="join-input"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/[^a-z0-9]/gi, '').slice(0, 6))}
        placeholder="MÃ 6 KÝ TỰ"
        autoComplete="off"
        autoCapitalize="characters"
        required
        minLength={6}
      />
      <button className="btn">Vào</button>
    </form>
  )
}

export function RecentPolls() {
  const [polls, setPolls] = useState<Recent[]>([])
  useEffect(() => setPolls(readRecent()), [])
  if (!polls.length) return null
  return (
    <div className="recent">
      <h3>Bình chọn bạn đã tạo trên máy này</h3>
      <ul>
        {polls.map((p) => (
          <li key={p.key}>
            <Link href={`/m/${p.key}`}>{p.question}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
