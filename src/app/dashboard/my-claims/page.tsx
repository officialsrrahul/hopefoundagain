export default function MyClaimsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">My Claims</h1>
      <p className="text-gray-500 text-sm mb-8">Claims you have submitted for found items.</p>
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <span className="text-5xl mb-4">📤</span>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No claims yet</h3>
        <p className="text-gray-400 text-sm">Items you claim will appear here.</p>
      </div>
    </div>
  )
}
