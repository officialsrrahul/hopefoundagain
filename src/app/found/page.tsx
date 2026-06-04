export default function FoundItemsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Browse Found Items</h1>
      <p className="text-gray-500 mb-8 text-sm">
        Search through reported found items. If you see a match, submit a claim.
      </p>
      {/* Phase 2: item grid + filters go here */}
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <span className="text-5xl mb-4">🔍</span>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No items posted yet</h3>
        <p className="text-gray-400 text-sm max-w-sm">
          Found items will appear here. Be the first to post something you found!
        </p>
      </div>
    </div>
  )
}
