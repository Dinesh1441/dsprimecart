import { Bell, User } from 'lucide-react'

export default function Topbar() {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b bg-white px-6">
      <h2 className="text-sm text-gray-600">Welcome back</h2>
      <div className="flex items-center gap-2">
        <button type="button" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
          <Bell className="h-5 w-5" />
        </button>
        <button type="button" className="flex items-center gap-2 rounded-lg p-2 hover:bg-gray-100">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-900 text-white">
            <User className="h-4 w-4" />
          </div>
          <span className="text-sm font-medium text-gray-700">Admin</span>
        </button>
      </div>
    </header>
  )
}