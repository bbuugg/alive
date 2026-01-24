import { getAuthenticatedUser } from "@/lib/auth-helper";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const authUser = await getAuthenticatedUser(request);
        if (!authUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        try {
            const checkIn = await prisma.checkIns.create({
                data: {
                    user_id: authUser.id
                }
            });
            return NextResponse.json({
                message: "Check-in successful",
                checkInId: checkIn.id
            });
        } catch (err: any) {
            if (err.code === 'P2002') {
                return NextResponse.json({ error: "Already checked in today" }, { status: 400 });
            }
            throw err;
        }
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
