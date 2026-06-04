export default function MessagesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Messages</h1>
      <p className="text-gray-500 text-sm mb-8">
        Messages are unlocked only after a claim is accepted.
      </p>
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <span className="text-5xl mb-4">💬</span>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No messages yet</h3>
        <p className="text-gray-400 text-sm max-w-sm">
          Once a finder accepts your claim, you will be able to message each other here.
        </p>
      </div>
    </div>
  )
}
