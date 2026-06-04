'use client'

import { useRouter, useSearchParams } from 'next/navigation'

const CATEGORIES = [
  { value: '', label: 'All' },
  { value: 'WALLET', label: 'Wallet' },
  { value: 'PHONE', label: 'Phone' },
  { value: 'BAG', label: 'Bag' },
  { value: 'KEYS', label: 'Keys' },
  { value: 'DOCUMENTS', label: 'Documents' },
  { value: 'JEWELRY', label: 'Jewelry' },
  { value: 'CLOTHING', label: 'Clothing' },
  { value: 'ELECTRONICS', label: 'Electronics' },
  { value: 'PET', label: 'Pet' },
  { value: 'OTHER', label: 'Other' },
]

export default function CategoryFilter() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const current = searchParams.get('category') ?? ''

  const handleChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set('category', value)
    else params.delete('category')
    params.delete('page')
    router.push(`/found?${params.toString()}`)
  }

  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.value}
          onClick={() => handleChange(cat.value)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors duration-150 ${
            current === cat.value
              ? 'bg-teal-600 text-white border-teal-600'
              : 'bg-white text-gray-600 border-gray-300 hover:border-teal-400 hover:text-teal-600'
          }`}
        >
          {cat.label}
        </button>
      ))}
    </div>
  )
}
