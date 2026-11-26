import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="card center">
      <h1>Không tìm thấy cuộc bình chọn</h1>
      <p className="muted">
        Mã có thể bị gõ sai, hoặc cuộc bình chọn đã tự xóa sau 90 ngày không có hoạt động.
      </p>
      <Link href="/" className="btn">
        Về trang chủ
      </Link>
    </section>
  )
}
