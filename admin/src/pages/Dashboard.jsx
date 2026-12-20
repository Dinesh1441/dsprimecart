export default function Dashboard() {
  const stats = [
    { label: 'Total Products', value: 42 },
    { label: 'Orders', value: 128 },
    { label: 'Revenue', value: '$12,480' },
    { label: 'Low Stock', value: 5 },
  ]

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Dashboard</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border bg-white p-5">
            <p className="text-sm text-gray-500">{s.label}</p>
            <p className="mt-2 text-2xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}