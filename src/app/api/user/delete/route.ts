import { getAuthenticatedUser } from "@/lib/auth-helper";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const authUser = await getAuthenticatedUser(request);
        if (!authUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const deleteTransaction = prisma.$transaction(async () => {
            await prisma.checkIns.deleteMany({
                where: {
                    user_id: authUser.id
                }
            });
            await prisma.user.delete({
                where: {
                    id: authUser.id
                }
            });
        });

        await deleteTransaction;

        return NextResponse.json({ message: "User and their records deleted successfully" });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
