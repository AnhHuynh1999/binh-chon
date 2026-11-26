import type { Metadata } from 'next'
import Link from 'next/link'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Bình Chọn — bình chọn trực tiếp', template: '%s · Bình Chọn' },
  description:
    'Tạo cuộc bình chọn trong vài giây, chia sẻ mã hoặc QR, khán giả bình chọn bằng điện thoại và kết quả cập nhật trực tiếp.'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <header className="topbar">
          <Link href="/" className="brand">
            <span className="brand-mark" aria-hidden>
              ✓
            </span>
            Bình Chọn
          </Link>
        </header>
        <main className="container">{children}</main>
        <footer className="footer">
          Dự án portfolio của Bảo Anh · <a href="https://github.com/AnhHuynh1999/binh-chon">Mã nguồn</a>
        </footer>
      </body>
    </html>
  )
}
