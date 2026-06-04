import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createFoundItemSchema } from '@/lib/validators';
import { Category, ItemStatus } from '@prisma/client';

// GET /api/found-items — public, paginated, filterable
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category') as Category | null;
  const city = searchParams.get('city');
  const keyword = searchParams.get('keyword');
  const dateFrom = searchParams.get('dateFrom');
  const dateTo = searchParams.get('dateTo');
  const page = parseInt(searchParams.get('page') ?? '1', 10);
  const limit = Math.min(parseInt(searchParams.get('limit') ?? '12', 10), 50);
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = {
    status: { not: ItemStatus.CLOSED },
  };

  if (category) where.category = category;
  if (city) where.generalLocation = { contains: city, mode: 'insensitive' };
  if (keyword) {
    where.OR = [
      { title: { contains: keyword, mode: 'insensitive' } },
      { publicDescription: { contains: keyword, mode: 'insensitive' } },
    ];
  }
  if (dateFrom || dateTo) {
    where.dateFound = {};
    if (dateFrom) (where.dateFound as Record<string, Date>).gte = new Date(dateFrom);
    if (dateTo) (where.dateFound as Record<string, Date>).lte = new Date(dateTo);
  }

  const [items, total] = await Promise.all([
    prisma.foundItem.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        category: true,
        generalLocation: true,
        dateFound: true,
        status: true,
        publicDescription: true,
        createdAt: true,
        images: { take: 1, select: { url: true } },
        finder: { select: { name: true } },
      },
    }),
    prisma.foundItem.count({ where }),
  ]);

  return NextResponse.json({
    items,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}

// POST /api/found-items — requires auth
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createFoundItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const {
    title,
    category,
    generalLocation,
    exactLocationHidden,
    dateFound,
    publicDescription,
    privateDescription,
    imageUrls,
    verificationQuestions,
  } = parsed.data;

  const item = await prisma.foundItem.create({
    data: {
      title,
      category,
      generalLocation,
      exactLocationHidden,
      dateFound: new Date(dateFound),
      publicDescription,
      privateDescription,
      finderId: session.user.id,
      images: {
        create: imageUrls.map((url: string) => ({ url })),
      },
      questions: {
        create: verificationQuestions.map((q: string) => ({ question: q })),
      },
    },
    include: {
      images: true,
      questions: true,
    },
  });

  return NextResponse.json(item, { status: 201 });
}
