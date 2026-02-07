import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth-helper';

export async function GET(request: Request) {
    try {
        const user = await getAuthenticatedUser(request);

        if (!user || user.id !== 1) {
            return NextResponse.json({ isAdmin: false }, { status: 403 });
        }

        return NextResponse.json({ isAdmin: true });
    } catch (error) {
        return NextResponse.json({ isAdmin: false }, { status: 500 });
    }
}
