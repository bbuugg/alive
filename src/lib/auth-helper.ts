import { verifyJWT } from "@/lib/jwt";
import { auth } from "@/auth";

export async function getAuthenticatedUser(request: Request) {
    // 1. Try Bearer token
    const authHeader = request.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
        const token = authHeader.substring(7);
        const payload = await verifyJWT(token);
        if (payload && payload.id) {
            return { id: Number(payload.id), name: String(payload.name) };
        }
    }

    // 2. Fallback to Next-Auth session (for social login)
    const session = await auth();
    if (session?.user?.id) {
        return { id: Number(session.user.id), name: session.user.name || "" };
    }

    return null;
}
