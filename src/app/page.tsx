import Link from 'next/link'

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Post a Found Item',
    description:
      'Share basic details of what you found while keeping the sensitive information private.',
  },
  {
    step: '02',
    title: 'Verify the Owner',
    description:
      'Claimants answer questions only the real owner would know — no guesswork allowed.',
  },
  {
    step: '03',
    title: 'Reunite Safely',
    description:
      'Once verified, both sides can connect privately and arrange a safe return.',
  },
]

const CATEGORIES = [
  { label: 'Wallet', emoji: '👜' },
  { label: 'Phone', emoji: '📱' },
  { label: 'Keys', emoji: '🔑' },
  { label: 'Bag', emoji: '🎒' },
  { label: 'Documents', emoji: '📄' },
  { label: 'Electronics', emoji: '💻' },
  { label: 'Jewelry', emoji: '💍' },
  { label: 'Pet', emoji: '🐾' },
]

export default function HomePage() {
  return (
    <div className="flex flex-col">

      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="bg-gradient-to-b from-brand-50 to-white px-4 py-20 text-center">
        <div className="mx-auto max-w-2xl">
          <span className="inline-block mb-4 px-3 py-1 rounded-full bg-brand-100 text-brand-700 text-xs font-semibold uppercase tracking-wide">
            Privacy-first lost &amp; found
          </span>
          <h1 className="text-5xl font-bold text-gray-900 mb-4 leading-tight">
            Hope Found Again
          </h1>
          <p className="text-lg text-gray-600 mb-8 max-w-xl mx-auto">
            A privacy-first platform that helps reunite people with their lost belongings
            through trust, verification, and community.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/post-found" className="btn-primary text-base px-6 py-3">
              I Found Something
            </Link>
            <Link href="/found" className="btn-secondary text-base px-6 py-3">
              I Lost Something
            </Link>
          </div>
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────── */}
      <section className="px-4 py-16 bg-white">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="flex flex-col items-start">
                <span className="text-4xl font-black text-brand-200 mb-3">{item.step}</span>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Browse by Category ────────────────────────────── */}
      <section className="px-4 py-16 bg-gray-50">
        <div className="mx-auto max-w-4xl">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
            Browse by Category
          </h2>
          <p className="text-gray-500 text-center mb-8 text-sm">
            Search for your lost item by category
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.label}
                href={`/found?category=${cat.label.toUpperCase()}`}
                className="flex flex-col items-center gap-2 p-4 bg-white rounded-xl border border-gray-200 hover:border-brand-400 hover:shadow-sm transition-all text-sm font-medium text-gray-700"
              >
                <span className="text-2xl">{cat.emoji}</span>
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Safety Note ────────────────────────────────────── */}
      <section className="px-4 py-12 bg-brand-700 text-white text-center">
        <div className="mx-auto max-w-xl">
          <h2 className="text-xl font-bold mb-2">Your Privacy is Our Priority</h2>
          <p className="text-brand-200 text-sm leading-relaxed">
            Exact locations, contact details, and private item information are never shown
            publicly. Messaging is only unlocked after the finder approves a verified claim.
          </p>
        </div>
      </section>

    </div>
  )
}
