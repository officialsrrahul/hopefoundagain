export default function FoundPostsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">My Found Posts</h1>
      <p className="text-gray-500 text-sm mb-8">Items you have posted as found.</p>
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <span className="text-5xl mb-4">📦</span>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No posts yet</h3>
        <p className="text-gray-400 text-sm">Items you post will appear here.</p>
      </div>
    </div>
  )
}
