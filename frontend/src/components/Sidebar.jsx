import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/', label: 'Dashboard', icon: '⊞' },
  { to: '/repositories', label: 'Repositories', icon: '📁' },
  { to: '/contributors', label: 'Contributors', icon: '👥' },
  { to: '/activity', label: 'Activity', icon: '📈' },
  { to: '/health', label: 'Health Score', icon: '❤️' },
  { to: '/compare', label: 'Compare Users', icon: '⚖️' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
]

export default function Sidebar({ darkMode, setDarkMode }) {
  return (
    <aside className="fixed left-0 top-0 h-full w-56 bg-dark-800 border-r border-dark-600 flex flex-col z-20">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-5 border-b border-dark-600">
        <div className="w-8 h-8 rounded-lg bg-accent-primary flex items-center justify-center text-dark-900 font-bold text-sm">
          G
        </div>
        <div>
          <p className="text-white font-semibold text-sm leading-tight">GitHub</p>
          <p className="text-gray-500 text-xs">Analytics</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            <span className="text-base w-5 text-center">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Theme Toggle */}
      <div className="px-4 py-4 border-t border-dark-600">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg hover:bg-dark-700 transition-colors text-gray-400 hover:text-white group"
        >
          <span className="text-lg">{darkMode ? '☀️' : '🌙'}</span>
          <span className="text-sm font-medium">{darkMode ? 'Light' : 'Dark'} Mode</span>
        </button>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-dark-600">
        <p className="text-xs text-gray-600">GitHub Analytics v1.0</p>
      </div>
    </aside>
  )
}
