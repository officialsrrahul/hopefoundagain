import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'

type Params = { params: { id: string } }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const item = await prisma.foundItem.findUnique({
    where: { id: params.id },
    select: { title: true, generalLocation: true },
  })
  if (!item) return { title: 'Item Not Found' }
  return { title: `${item.title} — Found in ${item.generalLocation}` }
}

export default async function FoundItemDetailPage({ params }: Params) {
  const item = await prisma.foundItem.findUnique({
    where: { id: params.id },
    include: {
      images: true,
      questions: { select: { id: true, question: true } },
      finder: { select: { name: true } },
      _count: { select: { claims: true } },
    },
  })

  if (!item) notFound()

  const formattedDate = new Date(item.dateFound).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  const CATEGORY_LABELS: Record<string, string> = {
    WALLET: 'Wallet', PHONE: 'Phone', BAG: 'Bag', KEYS: 'Keys',
    DOCUMENTS: 'Documents', JEWELRY: 'Jewelry', CLOTHING: 'Clothing',
    ELECTRONICS: 'Electronics', PET: 'Pet', OTHER: 'Other',
  }

  const isOpen = item.status === 'OPEN' || item.status === 'CLAIM_PENDING'

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Back */}
      <Link href="/found" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-teal-600 mb-6 transition-colors">
        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to browse
      </Link>

      <div className="card p-0 overflow-hidden">
        {/* Images */}
        {item.images.length > 0 && (
          <div className="grid grid-cols-1 gap-1 max-h-80 overflow-hidden">
            {item.images.slice(0, 3).map((img, i) => (
              <div key={i} className="relative h-72">
                <Image src={img.url} alt={item.title} fill className="object-cover" sizes="768px" priority={i === 0} />
              </div>
            ))}
          </div>
        )}

        <div className="p-6 space-y-6">
          {/* Title + status */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-gray-900">{item.title}</h1>
              <p className="text-sm text-gray-500 mt-1">Posted by {item.finder.name ?? 'Anonymous'}</p>
            </div>
            <span className={`badge shrink-0 ${
              item.status === 'OPEN' ? 'badge-open'
              : item.status === 'CLAIM_PENDING' ? 'badge-pending'
              : item.status === 'RETURNED' ? 'badge-returned'
              : 'badge-closed'
            }`}>
              {item.status.replace('_', ' ')}
            </span>
          </div>

          {/* Meta */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg text-sm">
            <div>
              <p className="text-xs text-gray-400 mb-0.5">Category</p>
              <p className="font-medium text-gray-800">{CATEGORY_LABELS[item.category] ?? item.category}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-0.5">General Location</p>
              <p className="font-medium text-gray-800">{item.generalLocation}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-0.5">Date Found</p>
              <p className="font-medium text-gray-800">{formattedDate}</p>
            </div>
          </div>

          {/* Description */}
          <div>
            <h2 className="text-sm font-semibold text-gray-700 mb-2">Description</h2>
            <p className="text-gray-600 text-sm leading-relaxed">{item.publicDescription}</p>
          </div>

          {/* Privacy notice */}
          <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-100 rounded-lg">
            <svg className="text-amber-500 shrink-0 mt-0.5" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <p className="text-xs text-amber-700">
              The exact location and full item details are kept private to protect both the finder and claimant.
              To access them, submit a claim and answer the verification questions.
            </p>
          </div>

          {/* Verification questions preview */}
          {item.questions.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-gray-700 mb-2">Verification Questions ({item.questions.length})</h2>
              <p className="text-xs text-gray-400 mb-3">You will need to answer these when submitting a claim.</p>
              <ul className="space-y-2">
                {item.questions.map((q, i) => (
                  <li key={q.id} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="w-5 h-5 rounded-full bg-teal-50 text-teal-700 text-xs font-medium flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                    {q.question}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* CTA */}
          {isOpen ? (
            <Link
              href={`/found/${item.id}/claim`}
              className="btn-primary w-full py-3 text-center block text-base"
            >
              This Is Mine — Submit a Claim
            </Link>
          ) : (
            <div className="text-center py-4 text-gray-400 text-sm">
              This item has been marked as {item.status.toLowerCase().replace('_', ' ')} and is no longer accepting claims.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
