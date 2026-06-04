import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Submit a Claim' }

type Params = { params: { id: string } }

export default async function ClaimPage({ params }: Params) {
  const item = await prisma.foundItem.findUnique({
    where: { id: params.id },
    include: { questions: { select: { id: true, question: true } } },
  })

  if (!item || (item.status !== 'OPEN' && item.status !== 'CLAIM_PENDING')) notFound()

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <Link href={`/found/${params.id}`} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-teal-600 mb-6 transition-colors">
        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to item
      </Link>

      <div className="card">
        <h1 className="text-xl font-bold text-gray-900 mb-1">Submit a Claim</h1>
        <p className="text-sm text-gray-500 mb-6">Claiming: <span className="font-medium text-gray-700">{item.title}</span></p>

        {/* Claim form will be built in Phase 3 */}
        <div className="p-6 bg-gray-50 rounded-lg text-center">
          <p className="text-sm text-gray-500">The claim form will be available in Phase 3.</p>
          <p className="text-xs text-gray-400 mt-1">You will need to answer {item.questions.length} verification question{item.questions.length !== 1 ? 's' : ''}.</p>
        </div>
      </div>
    </div>
  )
}
