'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

const CATEGORIES = [
  'WALLET', 'PHONE', 'BAG', 'KEYS', 'DOCUMENTS',
  'JEWELRY', 'CLOTHING', 'ELECTRONICS', 'PET', 'OTHER',
]

export default function FoundItemForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [uploadingImages, setUploadingImages] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [questions, setQuestions] = useState<string[]>([''])

  const [form, setForm] = useState({
    title: '',
    category: 'OTHER',
    publicDescription: '',
    privateDescription: '',
    generalLocation: '',
    exactLocationHidden: '',
    dateFound: new Date().toISOString().split('T')[0],
  })

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return
    if (imageUrls.length + files.length > 5) {
      setError('Maximum 5 images allowed')
      return
    }
    setUploadingImages(true)
    setError(null)
    try {
      const uploaded = await Promise.all(
        files.map(async (file) => {
          const fd = new FormData()
          fd.append('file', file)
          const res = await fetch('/api/upload', { method: 'POST', body: fd })
          if (!res.ok) throw new Error('Upload failed')
          const { url } = await res.json()
          return url as string
        })
      )
      setImageUrls((prev) => [...prev, ...uploaded])
    } catch {
      setError('Image upload failed. Please try again.')
    } finally {
      setUploadingImages(false)
    }
  }

  const addQuestion = () => {
    if (questions.length < 5) setQuestions((prev) => [...prev, ''])
  }

  const removeQuestion = (i: number) => {
    setQuestions((prev) => prev.filter((_, idx) => idx !== i))
  }

  const updateQuestion = (i: number, value: string) => {
    setQuestions((prev) => prev.map((q, idx) => (idx === i ? value : q)))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const validQuestions = questions.filter((q) => q.trim().length > 4)
    if (!validQuestions.length) {
      setError('Add at least one verification question (min 5 characters)')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/found-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, imageUrls, verificationQuestions: validQuestions }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error?.fieldErrors ? 'Please check all fields' : data.error ?? 'Failed to post item')
      }
      const item = await res.json()
      router.push(`/found/${item.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      {/* Public info */}
      <section className="card space-y-5">
        <h2 className="text-base font-semibold text-gray-900 border-b border-gray-100 pb-3">Public Information</h2>
        <p className="text-xs text-gray-500 -mt-2">This is shown to everyone browsing the platform.</p>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Item Title *</label>
          <input className="input" placeholder="e.g. Black backpack with red straps" required
            value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <select className="input" required value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c.charAt(0) + c.slice(1).toLowerCase()}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date Found *</label>
            <input type="date" className="input" required value={form.dateFound}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setForm({ ...form, dateFound: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">General Location *</label>
          <input className="input" placeholder="e.g. Berlin Mitte, near U-Bahn station" required
            value={form.generalLocation} onChange={(e) => setForm({ ...form, generalLocation: e.target.value })} />
          <p className="text-xs text-gray-400 mt-1">City and general area only — no exact address.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Public Description *</label>
          <textarea className="input min-h-[80px] resize-y" placeholder="Describe the item without revealing identifying details…" required
            value={form.publicDescription} onChange={(e) => setForm({ ...form, publicDescription: e.target.value })} />
        </div>
      </section>

      {/* Private info */}
      <section className="card space-y-5">
        <h2 className="text-base font-semibold text-gray-900 border-b border-gray-100 pb-3">Private Information</h2>
        <p className="text-xs text-gray-500 -mt-2">Hidden from the public. Only you can see this.</p>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Exact Location Found</label>
          <input className="input" placeholder="e.g. Seat 14C on S-Bahn S1, or bench outside H&amp;M on Friedrichstr."
            value={form.exactLocationHidden} onChange={(e) => setForm({ ...form, exactLocationHidden: e.target.value })} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Private Notes</label>
          <textarea className="input min-h-[80px] resize-y" placeholder="Any notes you want to keep private (brand, colour, serial number…)"
            value={form.privateDescription} onChange={(e) => setForm({ ...form, privateDescription: e.target.value })} />
        </div>
      </section>

      {/* Images */}
      <section className="card space-y-4">
        <h2 className="text-base font-semibold text-gray-900 border-b border-gray-100 pb-3">Photos</h2>
        <p className="text-xs text-gray-500 -mt-2">Up to 5 images. Avoid showing text, receipts, or identifying info.</p>

        {imageUrls.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {imageUrls.map((url, i) => (
              <div key={i} className="relative w-24 h-24 rounded-lg overflow-hidden border border-gray-200">
                <Image src={url} alt={`Upload ${i + 1}`} fill className="object-cover" sizes="96px" />
                <button type="button" onClick={() => setImageUrls((p) => p.filter((_, idx) => idx !== i))}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-xs hover:bg-red-600">
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {imageUrls.length < 5 && (
          <label className={`flex flex-col items-center gap-2 p-6 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-teal-400 transition-colors ${
            uploadingImages ? 'opacity-60 pointer-events-none' : ''
          }`}>
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} className="text-gray-400">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
            </svg>
            <span className="text-sm text-gray-500">{uploadingImages ? 'Uploading…' : 'Click to upload images'}</span>
            <input type="file" accept="image/*" multiple className="sr-only" onChange={handleImageUpload} disabled={uploadingImages} />
          </label>
        )}
      </section>

      {/* Verification questions */}
      <section className="card space-y-4">
        <h2 className="text-base font-semibold text-gray-900 border-b border-gray-100 pb-3">Verification Questions *</h2>
        <p className="text-xs text-gray-500 -mt-2">Questions only the real owner can answer. Add 1–5 questions.</p>

        <div className="space-y-3">
          {questions.map((q, i) => (
            <div key={i} className="flex gap-2">
              <input
                className="input flex-1"
                placeholder={`Question ${i + 1}, e.g. What brand is the bag?`}
                value={q}
                onChange={(e) => updateQuestion(i, e.target.value)}
              />
              {questions.length > 1 && (
                <button type="button" onClick={() => removeQuestion(i)}
                  className="px-3 py-2 text-red-400 hover:text-red-600 transition-colors" aria-label="Remove question">
                  ×
                </button>
              )}
            </div>
          ))}
        </div>

        {questions.length < 5 && (
          <button type="button" onClick={addQuestion}
            className="text-sm text-teal-600 hover:text-teal-700 font-medium flex items-center gap-1">
            <span>+</span> Add another question
          </button>
        )}
      </section>

      <button type="submit" className="btn-primary w-full py-3 text-base" disabled={loading || uploadingImages}>
        {loading ? 'Posting…' : 'Post Found Item'}
      </button>
    </form>
  )
}
