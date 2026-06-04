export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'My Found Posts', href: '/dashboard/found-posts', emoji: '📦' },
          { label: 'Claims Received', href: '/dashboard/claims-received', emoji: '📥' },
          { label: 'My Claims', href: '/dashboard/my-claims', emoji: '📤' },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="card flex flex-col items-center gap-3 hover:shadow-md transition-shadow cursor-pointer"
          >
            <span className="text-3xl">{item.emoji}</span>
            <span className="font-medium text-gray-800">{item.label}</span>
          </a>
        ))}
      </div>
    </div>
  )
}
