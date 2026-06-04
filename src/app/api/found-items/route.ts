import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { foundItemSchema } from '@/lib/validators'

// GET /api/found-items — public, filterable
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category')
  const city = searchParams.get('city')
  const dateFrom = searchParams.get('dateFrom')
  const dateTo = searchParams.get('dateTo')
  const keyword = searchParams.get('q')
  const page = parseInt(searchParams.get('page') ?? '1', 10)
  const limit = 12

  try {
    const where: Record<string, unknown> = { status: { not: 'CLOSED' } }

    if (category) where.category = category
    if (city) where.generalLocation = { contains: city, mode: 'insensitive' }
    if (dateFrom || dateTo) {
      where.dateFound = {
        ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
        ...(dateTo ? { lte: new Date(dateTo) } : {}),
      }
    }
    if (keyword) {
      where.OR = [
        { title: { contains: keyword, mode: 'insensitive' } },
        { publicDescription: { contains: keyword, mode: 'insensitive' } },
        { generalLocation: { contains: keyword, mode: 'insensitive' } },
      ]
    }

    const [items, total] = await Promise.all([
      prisma.foundItem.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          title: true,
          category: true,
          publicDescription: true,
          generalLocation: true,
          dateFound: true,
          status: true,
          createdAt: true,
          images: { select: { url: true }, take: 1 },
        },
      }),
      prisma.foundItem.count({ where }),
    ])

    return NextResponse.json({
      items,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  } catch (error) {
    console.error('[GET /api/found-items]', error)
    return NextResponse.json({ error: 'Failed to fetch items' }, { status: 500 })
  }
}

// POST /api/found-items — authenticated finders only
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const parsed = foundItemSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { title, category, publicDescription, privateDescription,
      generalLocation, exactLocationHidden, dateFound,
      imageUrls, verificationQuestions } = parsed.data

    const item = await prisma.foundItem.create({
      data: {
        title,
        category,
        publicDescription,
        privateDescription,
        generalLocation,
        exactLocationHidden,
        dateFound: new Date(dateFound),
        finderId: session.user.id,
        images: {
          create: (imageUrls ?? []).map((url: string) => ({ url })),
        },
        questions: {
          create: (verificationQuestions ?? []).map((q: string) => ({ question: q })),
        },
      },
      include: { images: true, questions: true },
    })

    return NextResponse.json(item, { status: 201 })
  } catch (error) {
    console.error('[POST /api/found-items]', error)
    return NextResponse.json({ error: 'Failed to create item' }, { status: 500 })
  }
}
