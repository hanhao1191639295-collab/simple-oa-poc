import { DashboardIcon, DocumentIcon } from './Icons.jsx'

const navigation = [
  { id: 'dashboard', label: '工作台', Icon: DashboardIcon },
  { id: 'requests', label: '请假管理', Icon: DocumentIcon },
]

export default function AppShell({ activePage, onNavigate, children }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">简易 OA</div>
        <nav className="navigation" aria-label="主导航">
          {navigation.map(({ id, label, Icon }) => (
            <button
              className={`nav-item ${activePage === id ? 'is-active' : ''}`}
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={activePage === id ? 'page' : undefined}
            >
              <Icon />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  )
}
