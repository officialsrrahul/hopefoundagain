'use client'

import Link from 'next/link'
import Image from 'next/image'

const CATEGORY_LABELS: Record<string, string> = {
  WALLET: 'Wallet', PHONE: 'Phone', BAG: 'Bag', KEYS: 'Keys',
  DOCUMENTS: 'Documents', JEWELRY: 'Jewelry', CLOTHING: 'Clothing',
  ELECTRONICS: 'Electronics', PET: 'Pet', OTHER: 'Other',
}

const STATUS_STYLES: Record<string, string> = {
  OPEN: 'badge-open',
  CLAIM_PENDING: 'badge-pending',
  RETURNED: 'badge-returned',
  CLOSED: 'badge-closed',
}

const STATUS_LABELS: Record<string, string> = {
  OPEN: 'Open', CLAIM_PENDING: 'Claim Pending',
  RETURNED: 'Returned', CLOSED: 'Closed',
}

type FoundItemCardProps = {
  id: string
  title: string
  category: string
  publicDescription: string
  generalLocation: string
  dateFound: string
  status: string
  images?: { url: string }[]
}

export default function FoundItemCard({
  id, title, category, publicDescription,
  generalLocation, dateFound, status, images,
}: FoundItemCardProps) {
  const imageUrl = images?.[0]?.url
  const formattedDate = new Date(dateFound).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  })

  return (
    <Link href={`/found/${id}`} className="group block">
      <article className="card hover:shadow-md transition-shadow duration-200 overflow-hidden p-0">
        {/* Image */}
        <div className="relative h-44 bg-gray-100 overflow-hidden">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-300">
              <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M14 8h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
          <div className="absolute top-2 right-2">
            <span className={STATUS_STYLES[status] ?? 'badge'}>{STATUS_LABELS[status] ?? status}</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-semibold text-gray-900 text-sm leading-snug group-hover:text-teal-700 transition-colors line-clamp-1">
              {title}
            </h3>
            <span className="badge bg-teal-50 text-teal-700 shrink-0">{CATEGORY_LABELS[category] ?? category}</span>
          </div>
          <p className="text-gray-500 text-xs line-clamp-2 mb-3">{publicDescription}</p>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {generalLocation}
            </span>
            <span className="flex items-center gap-1">
              <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {formattedDate}
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}
