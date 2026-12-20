import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Package, Settings, ArrowLeft, Users, Video, User } from 'lucide-react'

const nav = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Products', to: '/products', icon: Package },
  { label: 'Product Videos', to: '/product-videos', icon: Video },
  { label: 'Categroy', to: '/categories', icon: Package },
  { label: 'Sub Categroy', to: '/subcategories', icon: Package },
  { label: 'Orders', to: '/orders', icon: Package },
  { label: 'Creators', to: '/creators', icon: User },
  { label: 'Users', to: '/users', icon: Users },
  { label: 'Settings', to: '/settings', icon: Settings },
  
]

export default function Sidebar() {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r bg-white">
      <div className="flex h-16 items-center border-b px-6">
        <h1 className="text-lg font-bold tracking-tight">Admin Panel</h1>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {nav.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-gray-100 text-gray-900'
                  : 'text-gray-700 hover:bg-gray-100'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t p-3">
        <a
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Store
        </a>
      </div>
    </aside>
  )
}