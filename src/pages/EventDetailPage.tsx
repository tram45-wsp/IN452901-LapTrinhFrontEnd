import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { PageContainer } from '../components/PageContainer'
import { findClub, findEvent, getClubImage } from '../data'
import { isAlmostFull, isPast, seatsLeft } from '../lib/events'
import { formatEventTime } from '../lib/format'
import {NotFoundPage} from './NotFoundPage'

// TODO(ch4-T3): Trang chi tiết cho route "events/:eventId".
//  - Đọc eventId bằng useParams(), tìm bằng findEvent(eventId) trong ../data
//  - Không thấy → return <NotFoundPage message="Không tìm thấy sự kiện này…" />
//  - Bố cục 2 cột ở lg giống event-detail.html của Ch02: tiêu đề + "Do <CLB> tổ chức",
//    ảnh CLB, mục "Nội dung", hộp "Thông tin chung" (<dl>: Thời gian, Địa điểm, Số chỗ)
//    dính bên phải (lg:sticky), nút "Đăng ký thành viên để giữ chỗ" → /register
export function EventDetailPage() {
  const { eventId } = useParams()
  const [now] = useState(() => new Date())
  const event = eventId ? findEvent(eventId) : undefined

  if (!event) {
    return <NotFoundPage message="Không tìm thấy sự kiện này." />
  }

  const club = findClub(event.clubId)
  const clubName = club?.name ?? 'CLB'
  const past = isPast(event, now)
  const left = seatsLeft(event)
  const full = left === 0
  const almostFull = !past && !full && isAlmostFull(event)

  return (
    <PageContainer>
      <article className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)] lg:gap-x-8">
        <header className="lg:col-span-2">
          <Link to="/events" className="text-primary underline underline-offset-4">
            ← Quay lại lịch sự kiện
          </Link>

          <p className="mt-4 mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-primary">
              {clubName}
            </span>
            {past ? (
              <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-ink-muted">
                Đã diễn ra
              </span>
            ) : full ? (
              <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-danger">
                Hết chỗ
              </span>
            ) : almostFull ? (
              <span className="rounded-full bg-warning-soft px-2.5 py-0.5 text-warning">
                Sắp hết chỗ
              </span>
            ) : null}
          </p>

          <h1>{event.name}</h1>

          <p className="mt-2 text-ink-muted">
            Do <strong>{clubName}</strong> tổ chức
          </p>
        </header>

        <div className="space-y-6">
          <img
            src={getClubImage(event.clubId)}
            alt={`Biểu tượng ${clubName}`}
            width={640}
            height={360}
            className="aspect-video w-full rounded-lg border border-line bg-surface object-cover"
          />

          <section aria-labelledby="noi-dung-su-kien" className="space-y-3">
            <h2 id="noi-dung-su-kien">Nội dung</h2>
            <p className="text-ink-muted">{event.description}</p>
          </section>
        </div>

        <section
          aria-labelledby="thong-tin"
          className="self-start rounded-lg border border-line bg-surface p-6 shadow-sm lg:sticky lg:top-24"
        >
          <h2 id="thong-tin" className="mb-4 text-lg font-bold">
            Thông tin chung
          </h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="font-semibold text-ink">Thời gian</dt>
              <dd className="text-ink-muted">
                <time dateTime={event.startTime}>{formatEventTime(event.startTime)}</time>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">Địa điểm</dt>
              <dd className="text-ink-muted">{event.location}</dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">Số chỗ</dt>
              <dd className="text-ink-muted">
                {event.capacity} (còn {left} chỗ)
              </dd>
            </div>
          </dl>

          {!past && !full && (
            <Link
              to="/register"
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-primary px-6 py-2 text-center font-semibold text-white transition-opacity hover:opacity-90"
            >
              Đăng ký thành viên để giữ chỗ
            </Link>
          )}
        </section>
      </article>
    </PageContainer>
  )
}
