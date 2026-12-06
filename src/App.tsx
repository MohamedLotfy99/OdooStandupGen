import { useEffect, useState, type ReactElement } from 'react'
import { authApi } from './features/auth/authApi'
import { useAuthStore } from './features/auth/useAuthStore'
import { useSettingsQuery } from './features/settings/useSettingsQuery'
import { LoginPage } from './pages/LoginPage'
import { StandupPage } from './pages/StandupPage'
import { SettingsPage } from './pages/SettingsPage'
import { HistoryPage } from './pages/HistoryPage'

type Tab = 'standup' | 'settings' | 'history'

const NAV_ITEMS: { tab: Tab; label: string; icon: string }[] = [
  { tab: 'standup', label: 'Standup', icon: '📝' },
  { tab: 'history', label: 'History', icon: '🕓' },
  { tab: 'settings', label: 'Settings', icon: '⚙️' }
]

const PAGE_TITLES: Record<Tab, string> = {
  standup: 'Standup',
  history: 'History',
  settings: 'Settings'
}

export default function App(): ReactElement {
  const session = useAuthStore((s) => s.session)
  const setSession = useAuthStore((s) => s.setSession)
  const [tab, setTab] = useState<Tab>('standup')
  const settingsQuery = useSettingsQuery()

  useEffect(() => {
    const theme = settingsQuery.data?.theme
    if (theme && theme !== 'system') {
      document.documentElement.dataset.theme = theme
    } else {
      delete document.documentElement.dataset.theme
    }
  }, [settingsQuery.data?.theme])

  if (!session) {
    return <LoginPage />
  }

  async function handleLogout(): Promise<void> {
    await authApi.logout()
    setSession(null)
  }

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="app-brand">
          <span className="app-brand-mark">🗓️</span>
          <span className="app-brand-name">Standup</span>
        </div>
        <nav className="app-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.tab}
              className="app-nav-item"
              onClick={() => setTab(item.tab)}
              aria-current={tab === item.tab}
            >
              <span className="app-nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="app-sidebar-footer">
          <div className="app-user">
            <span className="app-user-avatar">{session.username.slice(0, 1).toUpperCase()}</span>
            <span className="app-user-name">{session.username}</span>
          </div>
          <button className="btn-ghost" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </aside>
      <div className="app-main">
        <header className="app-header">
          <h1>{PAGE_TITLES[tab]}</h1>
        </header>
        <main className="app-content">
          {tab === 'standup' && <StandupPage />}
          {tab === 'history' && <HistoryPage />}
          {tab === 'settings' && <SettingsPage />}
        </main>
      </div>
    </div>
  )
}
