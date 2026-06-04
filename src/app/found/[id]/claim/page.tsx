import { notFound, redirect } from 'next/navigation';
import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import ClaimForm from '@/components/ClaimForm';
import { ItemStatus } from '@prisma/client';

type Props = { params: { id: string } };

export const metadata: Metadata = {
  title: 'Submit a Claim | HopeFoundAgain',
};

export default async function SubmitClaimPage({ params }: Props) {
  const session = await getServerSession(authOptions);
  if (!session) redirect(`/auth/signin?callbackUrl=/found/${params.id}/claim`);

  const item = await prisma.foundItem.findUnique({
    where: { id: params.id },
    include: {
      questions: { select: { id: true, question: true } },
    },
  });

  if (!item || item.status === ItemStatus.CLOSED || item.status === ItemStatus.RETURNED) {
    notFound();
  }

  // Prevent finder from claiming their own item
  if (item.finderId === session.user.id) {
    redirect(`/found/${params.id}`);
  }

  return (
    <main className="min-h-screen bg-[var(--color-bg)] py-10">
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-[var(--color-text)] mb-2">Submit a Claim</h1>
        <p className="text-[var(--color-text-muted)] mb-8">
          Claiming: <strong>{item.title}</strong> — found in {item.generalLocation}
        </p>
        <ClaimForm foundItemId={item.id} questions={item.questions} />
      </div>
    </main>
  );
}
