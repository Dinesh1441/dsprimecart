import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'


export default function AdminLayout() {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6 ">
            <div className="mx-auto max-w-7xl bg-white shadow rounded-lg p-6">
                <Outlet />
            </div>
        </main>
      </div>
    </div>
  )
}