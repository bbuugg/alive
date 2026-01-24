import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-helper";

export async function POST(request: Request) {
    try {
        const authUser = await getAuthenticatedUser(request);
        if (!authUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const lastCheckIn = await prisma.checkIns.findFirst({
            where: {
                user_id: authUser.id
            },
            orderBy: {
                created_at: "desc"
            }
        });

        const checkedInToday = await prisma.checkIns.findFirst({
            where: {
                user_id: authUser.id,
                check_in_date: {
                    gte: new Date(new Date().setHours(0, 0, 0, 0)),
                    lt: new Date(new Date().setHours(23, 59, 59, 999))
                }
            }
        });

        return NextResponse.json({
            isCheckedInToday: !!checkedInToday,
            lastCheckIn: lastCheckIn?.created_at || null
        });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
