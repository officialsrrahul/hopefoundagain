import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

type Params = { params: { id: string } }

// GET /api/found-items/:id — public (strips private fields)
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const item = await prisma.foundItem.findUnique({
      where: { id: params.id },
      include: {
        images: { select: { url: true } },
        questions: { select: { id: true, question: true } },
        finder: { select: { name: true } },
        _count: { select: { claims: true } },
      },
    })

    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    // Strip private fields from public response
    const { privateDescription: _priv, exactLocationHidden: _exact, ...publicItem } = item

    return NextResponse.json(publicItem)
  } catch (error) {
    console.error('[GET /api/found-items/:id]', error)
    return NextResponse.json({ error: 'Failed to fetch item' }, { status: 500 })
  }
}

// PATCH /api/found-items/:id — finder only
export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const item = await prisma.foundItem.findUnique({ where: { id: params.id } })
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    if (item.finderId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()
    const updated = await prisma.foundItem.update({
      where: { id: params.id },
      data: body,
    })
    return NextResponse.json(updated)
  } catch (error) {
    console.error('[PATCH /api/found-items/:id]', error)
    return NextResponse.json({ error: 'Failed to update item' }, { status: 500 })
  }
}

// DELETE /api/found-items/:id — finder only
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const item = await prisma.foundItem.findUnique({ where: { id: params.id } })
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    if (item.finderId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    await prisma.foundItem.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[DELETE /api/found-items/:id]', error)
    return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 })
  }
}
