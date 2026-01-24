import { NextResponse } from "next/server";
import { signJWT } from "@/lib/jwt";
import { getAuthenticatedUser } from "@/lib/auth-helper";

export async function POST(request: Request) {
    try {
        const authUser = await getAuthenticatedUser(request);
        if (!authUser) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const token = await signJWT({ id: authUser.id, name: authUser.name });
        return NextResponse.json({ token });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
