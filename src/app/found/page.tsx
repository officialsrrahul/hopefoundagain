import { Suspense } from 'react'
import { prisma } from '@/lib/prisma'
import FoundItemCard from '@/components/FoundItemCard'
import SearchBar from '@/components/SearchBar'
import CategoryFilter from '@/components/CategoryFilter'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Browse Found Items' }
export const dynamic = 'force-dynamic'

type PageProps = {
  searchParams: {
    q?: string
    category?: string
    city?: string
    dateFrom?: string
    dateTo?: string
    page?: string
  }
}

const LIMIT = 12

async function getItems(searchParams: PageProps['searchParams']) {
  const page = parseInt(searchParams.page ?? '1', 10)
  const where: Record<string, unknown> = { status: { not: 'CLOSED' } }

  if (searchParams.category) where.category = searchParams.category
  if (searchParams.city) where.generalLocation = { contains: searchParams.city, mode: 'insensitive' }
  if (searchParams.q) {
    where.OR = [
      { title: { contains: searchParams.q, mode: 'insensitive' } },
      { publicDescription: { contains: searchParams.q, mode: 'insensitive' } },
      { generalLocation: { contains: searchParams.q, mode: 'insensitive' } },
    ]
  }

  const [items, total] = await Promise.all([
    prisma.foundItem.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * LIMIT,
      take: LIMIT,
      select: {
        id: true, title: true, category: true, publicDescription: true,
        generalLocation: true, dateFound: true, status: true,
        images: { select: { url: true }, take: 1 },
      },
    }),
    prisma.foundItem.count({ where }),
  ])

  return { items, total, page, pages: Math.ceil(total / LIMIT) }
}

export default async function FoundPage({ searchParams }: PageProps) {
  const { items, total, page, pages } = await getItems(searchParams)

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Browse Found Items</h1>
        <p className="text-gray-500 text-sm">{total} item{total !== 1 ? 's' : ''} found on the platform</p>
      </div>

      {/* Filters */}
      <div className="space-y-4 mb-8">
        <Suspense>
          <SearchBar />
        </Suspense>
        <Suspense>
          <CategoryFilter />
        </Suspense>
      </div>

      {/* Grid */}
      {items.length === 0 ? (
        <div className="text-center py-20">
          <svg className="mx-auto mb-4 text-gray-200" width="48" height="48" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <h3 className="text-gray-400 font-medium mb-1">No items found</h3>
          <p className="text-gray-400 text-sm">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {items.map((item) => (
            <FoundItemCard
              key={item.id}
              {...item}
              dateFound={item.dateFound.toISOString()}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-10">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <a
              key={p}
              href={`/found?${new URLSearchParams({ ...searchParams, page: String(p) }).toString()}`}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                p === page
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-teal-400'
              }`}
            >
              {p}
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
