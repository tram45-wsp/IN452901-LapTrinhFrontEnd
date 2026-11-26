import { type ReactNode, useEffect, useState } from 'react'
import { type Theme, ThemeContext } from './theme-context'

// TODO(ch4-T6): ThemeProvider giữ state theme ('light' | 'dark'):
//  - giá trị đầu: localStorage['eduhub-theme'] nếu có, không thì theo
//    window.matchMedia('(prefers-color-scheme: dark)')
//  - useEffect đồng bộ ra ngoài React: document.documentElement.dataset.theme = theme
//    và lưu localStorage (index.css đã đổi màu theo [data-theme="dark"])
//  - bọc children bằng <ThemeContext value={{ theme, toggleTheme }}>
const STORAGE_KEY = 'eduhub-theme'

function getInitialTheme(): Theme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') {
      return saved
    }
  } catch {
    // Bỏ qua nếu môi trường chặn localStorage
  }

  if (typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' 
      && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark'
  }

  return 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Bỏ qua nếu không ghi được vào localStorage
    }
  }, [theme])

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>
}