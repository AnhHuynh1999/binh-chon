'use client'

import { useEffect, useState } from 'react'
import { rememberPoll } from '../../recent'

export function PresenterTools({ joinUrl, pollKey, question }: { joinUrl: string; pollKey: string; question: string }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => rememberPoll({ key: pollKey, question }), [pollKey, question])
  return (
    <div className="tools">
      <button
        type="button"
        className="btn btn-ghost"
        onClick={async () => {
          await navigator.clipboard.writeText(joinUrl)
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        }}
      >
        {copied ? 'Đã sao chép ✓' : 'Sao chép link bình chọn'}
      </button>
      <a className="btn btn-ghost" href={joinUrl} target="_blank" rel="noreferrer">
        Mở trang bình chọn ↗
      </a>
    </div>
  )
}
