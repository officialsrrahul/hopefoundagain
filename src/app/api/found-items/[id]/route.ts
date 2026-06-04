import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { updateFoundItemSchema } from '@/lib/validators';

type Params = { params: { id: string } };

// GET /api/found-items/:id — public (hides private fields)
export async function GET(_req: NextRequest, { params }: Params) {
  const item = await prisma.foundItem.findUnique({
    where: { id: params.id },
    include: {
      images: { select: { id: true, url: true } },
      questions: { select: { id: true, question: true } }, // never include answers here
      finder: { select: { id: true, name: true, image: true } },
      _count: { select: { claims: true } },
    },
  });

  if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Strip private fields before returning
  const { exactLocationHidden, privateDescription, finderId, ...publicItem } = item as typeof item & {
    exactLocationHidden?: string | null;
    privateDescription?: string | null;
    finderId: string;
  };
  void exactLocationHidden;
  void privateDescription;
  void finderId;

  return NextResponse.json(publicItem);
}

// PATCH /api/found-items/:id — finder only
export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const item = await prisma.foundItem.findUnique({ where: { id: params.id } });
  if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (item.finderId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = updateFoundItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const updated = await prisma.foundItem.update({
    where: { id: params.id },
    data: parsed.data,
  });

  return NextResponse.json(updated);
}

// DELETE /api/found-items/:id — finder or admin only
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const item = await prisma.foundItem.findUnique({ where: { id: params.id } });
  if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const isAdmin = (session.user as { role?: string }).role === 'ADMIN';
  if (item.finderId !== session.user.id && !isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  await prisma.foundItem.delete({ where: { id: params.id } });
  return new NextResponse(null, { status: 204 });
}
