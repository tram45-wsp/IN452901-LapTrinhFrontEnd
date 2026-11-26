import { Link } from 'react-router'
import { findClub, getClubImage } from '../data'
import { isAlmostFull, seatsLeft } from '../lib/events'
import { formatEventTime } from '../lib/format'
import type { EventItem } from '../types'

type EventCardProps = {
  event: EventItem
  past?: boolean // sự kiện đã diễn ra → làm mờ, không hiện số chỗ
}

// TODO(ch4-T1): Dựng card sự kiện giống .event-card của Ch02 bằng class Tailwind:
//  - Ảnh CLB: getClubImage(event.clubId), alt "Biểu tượng <tên CLB>" (findClub trong ../data)
//  - Nhãn tên CLB; nhãn "Sắp hết chỗ" (isAlmostFull), "Hết chỗ" (seatsLeft = 0), "Đã diễn ra" (past)
//  - Tên sự kiện là <Link to={`/events/${event.id}`}> phủ cả card (after:absolute after:inset-0)
//  - <time dateTime=…>{formatEventTime(event.startTime)}</time> · địa điểm; mô tả
//  - Chưa diễn ra thì có dòng "Còn x/y chỗ" ở đáy card
//  Chạy `npm run test:watch` để xem src/components/EventCard.test.tsx chuyển xanh.
export function EventCard({ event, past = false }: EventCardProps) {
  const club = findClub(event.clubId)
  const clubName = club?.name ?? 'CLB'
  const left = seatsLeft(event)
  const full = left === 0
  const almostFull = !past && !full && isAlmostFull(event)

  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-lg border bg-surface shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg ${
        almostFull ? 'border-warning' : 'border-line'
      } ${past ? 'opacity-65' : ''}`}
    >
      <img
        src={getClubImage(event.clubId)}
        alt={`Biểu tượng ${clubName}`}
        width={640}
        height={360}
        loading="lazy"
        className="aspect-video w-full object-cover"
      />

      <div className="flex flex-1 flex-col gap-2 p-6">
        <p className="flex flex-wrap items-center gap-2 text-xs font-semibold">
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

        <h3 className="text-lg font-bold text-ink">
          <Link
            to={`/events/${event.id}`}
            className="after:absolute after:inset-0 focus:outline-none"
          >
            {event.name}
          </Link>
        </h3>

        <p className="mt-auto text-sm text-ink-muted">
          <time dateTime={event.startTime}>{formatEventTime(event.startTime)}</time>
          {' · '}
          {event.location}
        </p>

        <p className="text-sm text-ink-muted">{event.description}</p>

        {!past && (
          <p className="mt-auto pt-3 text-sm font-semibold text-warning">
            Còn {left}/{event.capacity} chỗ
          </p>
        )}
      </div>
    </article>
  )
}
