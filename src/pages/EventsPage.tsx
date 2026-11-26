import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { ClubFilter } from '../components/ClubFilter'
import { EventList } from '../components/EventList'
import { PageContainer } from '../components/PageContainer'
import { SearchBar } from '../components/SearchBar'
import { events } from '../data'
import { filterEvents } from '../lib/events'

export function EventsPage() {
  const [now] = useState(() => new Date())
  const [searchParams, setSearchParams] = useSearchParams()

  const query = searchParams.get('q') ?? ''
  const clubId = searchParams.get('club') ?? ''
  const includePast = searchParams.get('past') === '1'

  function updateFilter(patch: { query?: string; clubId?: string; includePast?: boolean }) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)

        if (patch.query !== undefined) {
          if (patch.query) next.set('q', patch.query)
          else next.delete('q')
        }

        if (patch.clubId !== undefined) {
          if (patch.clubId) next.set('club', patch.clubId)
          else next.delete('club')
        }

        if (patch.includePast !== undefined) {
          if (patch.includePast) next.set('past', '1')
          else next.delete('past')
        }

        return next
      },
      { replace: true },
    )
  }
  // TODO(ch4-T4):
  //  1. Tạo components/SearchBar.tsx (label "Tìm theo tên") và components/ClubFilter.tsx
  //     (label "Câu lạc bộ", option đầu "Tất cả CLB" có value="") — controlled input:
  //     nhận value + onChange qua props.
  //  2. Ở đây giữ state query, clubId, includePast (checkbox "Hiện cả sự kiện đã diễn ra").
  //  3. visibleEvents là DỮ LIỆU SUY RA từ state: gọi filterEvents ngay lúc render.
  //     Không useEffect, không useState thứ hai chứa danh sách đã lọc.
  //  4. Hiện <p role="status">Tìm thấy N sự kiện</p> phía trên danh sách.
  const visibleEvents = filterEvents(events, { query, clubId, includePast }, now)

  return (
    <PageContainer>
      <h1>Lịch sự kiện</h1>
      <p className="mt-3 mb-8 max-w-[60ch] text-lg text-ink-muted">
        Học kỳ I, năm học 2026–2027. Sự kiện có nhãn <strong>Sắp hết chỗ</strong> chỉ còn dưới 20% số chỗ —
        đăng ký sớm nhé.
      </p>

      <search className="mb-6 grid gap-4 rounded-md border border-line bg-surface p-4 sm:grid-cols-[2fr_1fr]">
        {/* TODO(ch4-T4): <SearchBar … /> <ClubFilter … /> và checkbox */}
        <SearchBar value={query} onChange={(value) => updateFilter({ query: value })} />
        <ClubFilter value={clubId} onChange={(value) => updateFilter({ clubId: value })} />
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink sm:col-span-2">
          <input
            type="checkbox"
            checked={includePast}
            onChange={(e) => updateFilter({ includePast: e.target.checked })}
            className="size-4 accent-primary"
          />
          <span>Hiện cả sự kiện đã diễn ra</span>
        </label>
      </search>

      <p role="status" className="mb-4 text-sm text-ink-muted">
        Tìm thấy {visibleEvents.length} sự kiện
      </p>

      <EventList events={visibleEvents} now={now} />
    </PageContainer>
  )
}
