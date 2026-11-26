import { useId } from 'react'
import { clubs } from '../data'

type ClubFilterProps = {
  value: string
  onChange: (value: string) => void
}

export function ClubFilter({ value, onChange }: ClubFilterProps) {
  const id = useId()

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        Câu lạc bộ
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-11 w-full rounded-md border border-line bg-bg px-3 py-2 text-ink focus:border-primary focus:outline-none"
      >
        <option value="">Tất cả CLB</option>
        {clubs.map((club) => (
          <option key={club.id} value={club.id}>
            {club.name}
          </option>
        ))}
      </select>
    </div>
  )
}