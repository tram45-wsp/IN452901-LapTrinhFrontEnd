import { useId } from 'react'

type SearchBarProps = {
  value: string
  onChange: (value: string) => void
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  const id = useId()

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        Tìm theo tên
      </label>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Nhập tên sự kiện..."
        className="min-h-11 w-full rounded-md border border-line bg-bg px-3 py-2 text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none"
      />
    </div>
  )
}