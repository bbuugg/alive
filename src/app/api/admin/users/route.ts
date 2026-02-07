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
        const [users, total] = await Promise.all([
            prisma.user.findMany({
                skip,
                take: pageSize,
                orderBy: { created_at: 'desc' },
                include: {
                    _count: {
                        select: { check_ins: true }
                    }
                }
            }),
            prisma.user.count(),
        ]);

        return NextResponse.json({
            users,
            total,
            page,
            pageSize,
            totalPages: Math.ceil(total / pageSize)
        });
    } catch (error) {
        console.error('Users fetch error:', error);
        return NextResponse.json({ error: '获取用户列表失败' }, { status: 500 });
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
        return NextResponse.json({ error: '缺少用户ID' }, { status: 400 });
    }

    try {
        // Manually delete related check-ins first if cascade is not set in DB
        await prisma.checkIns.deleteMany({
            where: { user_id: parseInt(id) }
        });

        await prisma.user.delete({
            where: { id: parseInt(id) }
        });
        return NextResponse.json({ message: '用户已删除' });
    } catch (error) {
        console.error('User delete error:', error);
        return NextResponse.json({ error: '删除用户失败' }, { status: 500 });
    }
}
