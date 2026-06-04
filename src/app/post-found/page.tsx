import { redirect } from 'next/navigation';
import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import FoundItemForm from '@/components/FoundItemForm';

export const metadata: Metadata = {
  title: 'Post a Found Item | HopeFoundAgain',
  description: 'Found something? Post it here and help reunite it with its owner.',
};

export default async function PostFoundPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/auth/signin?callbackUrl=/post-found');

  return (
    <main className="min-h-screen bg-[var(--color-bg)] py-10">
      <div className="max-w-2xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[var(--color-text)] mb-2">Post a Found Item</h1>
          <p className="text-[var(--color-text-muted)]">
            Help someone find what they've lost. Add public details and set verification questions — private details stay hidden.
          </p>
        </div>
        <FoundItemForm />
      </div>
    </main>
  );
}
