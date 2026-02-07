import { signJWT } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: Request) {
    try {
        const { name, email } = await request.json();

        if (!name) {
            return NextResponse.json({ error: "Username is required" }, { status: 400 });
        }

        let user = await prisma.user.findFirst({
            where: {
                name
            }
        });

        if (!user) {
            const uuid = uuidv4();
            const result = await prisma.user.create({
                data: {
                    uuid,
                    name,
                    email
                }
            });
            user = result;
        }

        const token = await signJWT({ id: user.id, name: user.name });
        return NextResponse.json({ message: "Login successful", user, token });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
