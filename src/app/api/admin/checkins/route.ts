import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/auth-helper';

export async function GET(request: NextRequest) {
    const user = await getAuthenticatedUser(request);
    if (!user || user.id !== 1) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');

    try {
        const skip = (page - 1) * pageSize;
        const [checkins, total] = await Promise.all([
            prisma.checkIns.findMany({
                skip,
                take: pageSize,
                orderBy: { created_at: 'desc' },
                include: {
                    user: {
                        select: {
                            name: true,
                            email: true
                        }
                    }
                }
            }),
            prisma.checkIns.count(),
        ]);

        return NextResponse.json({
            checkins,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize)
        });
    } catch (error) {
        console.error('Checkins fetch error:', error);
        return NextResponse.json({ error: '获取签到记录失败' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest) {
    const user = await getAuthenticatedUser(request);
    if (!user || user.id !== 1) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
        return NextResponse.json({ error: '缺少记录ID' }, { status: 400 });
    }

    try {
        await prisma.checkIns.delete({
            where: { id: parseInt(id) }
        });
        return NextResponse.json({ message: '签到记录已删除' });
    } catch (error) {
        console.error('Checkin delete error:', error);
        return NextResponse.json({ error: '删除签到记录失败' }, { status: 500 });
    }
}
