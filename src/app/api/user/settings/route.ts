import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth-helper";

export async function POST(request: Request) {
    try {
        const authUser = await getAuthenticatedUser(request);
        if (!authUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { name: newName, email: newEmail, enable_notification, emergency_contact_email: newEmergencyContactEmail } = await request.json();

        const updatedUser = await prisma.user.update({
            where: {
                id: authUser.id
            },
            data: {
                name: newName || null,
                email: newEmail || null,
                enable_notification: enable_notification ? true : false,
                emergency_contact_email: newEmergencyContactEmail || null,
            }
        });

        return NextResponse.json({ message: "Profile updated", user: updatedUser });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
