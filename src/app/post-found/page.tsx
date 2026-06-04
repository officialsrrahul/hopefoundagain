import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import FoundItemForm from '@/components/FoundItemForm'

export const metadata: Metadata = { title: 'Post a Found Item' }

export default async function PostFoundPage() {
  const session = await auth()
  if (!session?.user) {
    redirect('/auth/signin?callbackUrl=/post-found')
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Post a Found Item</h1>
        <p className="text-gray-500 text-sm">
          Help reunite someone with their belonging. Fill in the public details,
          then add private information and verification questions only you and the real owner will see.
        </p>
      </div>
      <FoundItemForm />
    </div>
  )
}
