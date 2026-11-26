// Usage: node scripts/load-test.mjs <baseUrl> <CODE> [voters=50]
// Sends N votes in parallel, each from a distinct browser (vid cookie), then checks none were lost.
const [base, code, n = '50'] = process.argv.slice(2)
if (!base || !code) throw new Error('Usage: node scripts/load-test.mjs <baseUrl> <CODE> [voters]')
const url = `${base.replace(/\/$/, '')}/api/polls/${code}`
const count = Number(n)

const before = await (await fetch(url)).json()
const options = before.counts.length
const run = `lt${Date.now().toString(36)}`

const t0 = Date.now()
const res = await Promise.all(
  Array.from({ length: count }, (_, i) =>
    fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', cookie: `vid=${run}-${i}` },
      body: JSON.stringify({ option: i % options })
    })
  )
)
const failed = res.filter((r) => !r.ok).length
const after = await (await fetch(url)).json()
const added = after.total - before.total

console.log({ sent: count, failed, added, ms: Date.now() - t0 })
if (failed || added !== count) {
  console.error(`FAIL: expected +${count}, got +${added}`)
  process.exit(1)
}
console.log('OK: every vote counted exactly once')
