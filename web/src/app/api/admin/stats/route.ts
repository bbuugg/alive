import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/auth-helper';

export async function GET(request: NextRequest) {
    const user = await getAuthenticatedUser(request);
    if (!user || user.id !== 1) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }
    try {
        const userCount = await prisma.user.count();
        const checkInCount = await prisma.checkIns.count();

        return NextResponse.json({
            userCount,
            checkInCount
        });
    } catch (error) {
        console.error('Stats fetch error:', error);
        return NextResponse.json({ error: '获取统计数据失败' }, { status: 500 });
    }
}
