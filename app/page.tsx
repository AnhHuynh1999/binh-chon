import { createDemoAction } from './actions'
import { CreatePollForm, JoinForm, RecentPolls } from './home-client'

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>
          Hỏi cả phòng,
          <br />
          <span className="accent">thấy kết quả ngay.</span>
        </h1>
        <p className="lead">
          Tạo câu hỏi trong vài giây, chiếu mã hoặc QR lên màn hình. Mọi người bình chọn bằng điện thoại và
          kết quả <strong>cập nhật trực tiếp</strong> trên mọi màn hình. Không cần tài khoản.
        </p>
        <form action={createDemoAction}>
          <button className="btn btn-ghost">Xem thử với bình chọn mẫu →</button>
        </form>
      </section>

      <div className="grid-2">
        <section className="card">
          <h2>Tạo bình chọn</h2>
          <CreatePollForm />
          <p className="hint">Bình chọn không có hoạt động trong 90 ngày sẽ tự xóa.</p>
        </section>
        <section className="card">
          <h2>Tham gia bình chọn</h2>
          <p className="muted">Nhập mã người dẫn chương trình đang chiếu.</p>
          <JoinForm />
          <RecentPolls />
        </section>
      </div>
    </>
  )
}
